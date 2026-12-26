import { useEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { partnersRu as T } from '../i18n/partners.ru'
import {
  PARTNER_PRICING,
  PLAN_IDS,
  calcPromo,
  calcResale,
  clampClients,
  clampPricePct,
  clampPromoDiscount,
  formatTenge,
  publicPrice,
  tpl,
  totalClients,
  type ClientCounts,
} from '../lib/partnerPricing'
import { makeThrottledTracker } from '../lib/analytics'
import type { PartnerMode } from '../components/partners/usePartnerMode'

function ResultRow({ label, value, strong, total }: { label: string; value: string; strong?: boolean; total?: boolean }) {
  return (
    <div className={total ? 'is-total' : strong ? 'is-strong' : undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function Range({ id, label, value, min, max, step, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <div className="v2-calc__range">
      <label htmlFor={id}>
        {/* Процент уже стоит у значения справа. */}
        <span>{label.replace(/, %$/, '')}</span>
        <b>{value}%</b>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

/** Калькулятор партнёра: слева клиенты и цена, справа итог. Формулы в lib/partnerPricing.ts. */
export function PartnerCalculator({ mode }: { mode: PartnerMode }) {
  const [counts, setCounts] = useState<ClientCounts>({ ...PARTNER_PRICING.defaultClients })
  const [pricePct, setPricePct] = useState<number>(PARTNER_PRICING.priceDefaultPct)
  const [promoDiscount, setPromoDiscount] = useState<number>(PARTNER_PRICING.PROMO_DISCOUNT_DEFAULT)
  const tracker = useRef(makeThrottledTracker())
  const firstRender = useRef(true)

  // Событие калькулятора: не чаще раза в секунду, после согласия на cookies (см. lib/analytics.ts).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    tracker.current.send('partners_calc_change', {
      mode,
      ...counts,
      price_pct: mode === 'resale' ? pricePct : undefined,
      promo_discount: mode === 'referral' ? promoDiscount : undefined,
    })
  }, [counts, pricePct, promoDiscount, mode])
  useEffect(() => {
    const t = tracker.current
    return () => t.cancel()
  }, [])

  const empty = totalClients(counts) === 0
  const promo = useMemo(() => calcPromo(counts, promoDiscount), [counts, promoDiscount])
  const promoFullCost = useMemo(
    () => PLAN_IDS.reduce((sum, id) => sum + counts[id] * publicPrice(PARTNER_PRICING.retail[id]), 0),
    [counts],
  )
  const promoDiscountSum = Math.max(0, promoFullCost - promo.clientPrice)
  const resale = useMemo(() => calcResale(counts, pricePct), [counts, pricePct])

  const setCount = (id: keyof ClientCounts, value: number) =>
    setCounts((prev) => ({ ...prev, [id]: clampClients(value) }))

  return (
    <div className="v2-calc" data-testid="partner-calculator">
      <div>
        {PLAN_IDS.map((id) => (
          <div key={id} className="v2-calc__row">
            <span>{T.calc.plans[id]}</span>
            <div role="group" aria-label={`${T.calc.clientsAria}: ${T.calc.plans[id]}`}>
              <button type="button" aria-label={T.calc.minus} disabled={counts[id] <= PARTNER_PRICING.clientsMin} onClick={() => setCount(id, counts[id] - 1)}>
                <Minus size={16} strokeWidth={1.75} aria-hidden />
              </button>
              <input
                inputMode="numeric"
                aria-label={T.calc.plans[id]}
                value={counts[id]}
                onChange={(e) => setCount(id, Number(e.target.value.replace(/\D/g, '')))}
              />
              <button type="button" aria-label={T.calc.plus} disabled={counts[id] >= PARTNER_PRICING.clientsMax} onClick={() => setCount(id, counts[id] + 1)}>
                <Plus size={16} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          </div>
        ))}
        {mode === 'referral' ? (
          <Range
            id="partner-promo-discount"
            label={T.calc.promoDiscountLabel}
            value={promoDiscount}
            min={PARTNER_PRICING.PROMO_DISCOUNT_MIN}
            max={PARTNER_PRICING.PROMO_DISCOUNT_MAX}
            step={PARTNER_PRICING.PROMO_DISCOUNT_STEP}
            onChange={(v) => setPromoDiscount(clampPromoDiscount(v))}
          />
        ) : (
          <Range
            id="partner-price-pct"
            label={T.calc.priceLabel}
            value={pricePct}
            min={PARTNER_PRICING.priceMinPct}
            max={PARTNER_PRICING.priceMaxPct}
            step={PARTNER_PRICING.priceStepPct}
            onChange={(v) => setPricePct(clampPricePct(v))}
          />
        )}
        {T.calc.hint[mode] ? (
          <p className="v2-note" data-testid="calc-hint">
            {tpl(T.calc.hint[mode])}
          </p>
        ) : null}
      </div>

      <div className="v2-calc__result" aria-live="polite" data-testid="calc-result">
        <p className="v2-calc__head" aria-hidden>
          <b>mimora</b>
          <span>расчёт партнёра</span>
        </p>
        <dl>
          {empty ? (
            <ResultRow label={mode === 'resale' ? T.calc.resale.leftMonth : tpl(T.calc.promo.earnFirst)} value="—" total />
          ) : mode === 'referral' ? (
            <>
              <ResultRow label={T.calc.promo.tariffCost} value={formatTenge(promoFullCost)} />
              <ResultRow
                label={`${T.calc.promo.clientDiscount} (${promoDiscount}%)`}
                value={promoDiscountSum > 0 ? `−${formatTenge(promoDiscountSum)}` : formatTenge(0)}
              />
              <ResultRow label={T.calc.promo.otherFees} value={`−${formatTenge(promo.deductions)}`} />
              <ResultRow label={tpl(T.calc.promo.earnFirst)} value={formatTenge(promo.earnFirst)} strong />
              <ResultRow label={tpl(T.calc.promo.earnMid)} value={formatTenge(promo.earnMid)} />
              <ResultRow label={tpl(T.calc.promo.earnAfter)} value={formatTenge(promo.earnAfter)} />
              <ResultRow label={T.calc.promo.earnYear} value={formatTenge(promo.earnFirstYear)} total />
            </>
          ) : (
            <>
              <ResultRow label={T.calc.resale.youPay} value={formatTenge(resale.youPayPerMonth)} />
              <ResultRow label={T.calc.resale.youReceive} value={formatTenge(resale.youReceivePerMonth)} />
              <ResultRow label={T.calc.resale.leftMonth} value={formatTenge(resale.leftPerMonth)} strong />
              <ResultRow label={T.calc.resale.leftYear} value={formatTenge(resale.leftPerYear)} total />
            </>
          )}
        </dl>
        {empty ? <p className="v2-calc__empty">{T.calc.empty}</p> : null}
        <i className="v2-calc__barcode" aria-hidden />
      </div>
    </div>
  )
}
