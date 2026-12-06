import { useEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { partnersRu as T } from '../../i18n/partners.ru'
import {
  PARTNER_PRICING,
  PLAN_IDS,
  calcResale,
  calcReferral,
  clampClients,
  clampPricePct,
  formatTenge,
  tpl,
  totalClients,
  type ClientCounts,
} from '../../lib/partnerPricing'
import { makeThrottledTracker } from '../../lib/analytics'
import type { PartnerMode } from './usePartnerMode'

function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#d6d6d6] py-3">
      <span className="font-sans text-[13px] font-medium leading-snug text-[#111111]/70 md:text-[14px]">{label}</span>
      <span
        className={`shrink-0 text-right font-[family-name:var(--font-brand)] tracking-[-0.03em] text-[#111111] ${
          strong ? 'text-[clamp(1.5rem,4vw,2.25rem)]' : 'text-[1.125rem] md:text-[1.25rem]'
        }`}
      >
        {value}
      </span>
    </div>
  )
}

export function PartnerCalculator({ mode }: { mode: PartnerMode }) {
  const [counts, setCounts] = useState<ClientCounts>({ ...PARTNER_PRICING.defaultClients })
  const [pricePct, setPricePct] = useState<number>(PARTNER_PRICING.priceDefaultPct)
  const tracker = useRef(makeThrottledTracker())
  const firstRender = useRef(true)

  // Событие калькулятора: не чаще раза в секунду, после согласия на cookies (см. lib/analytics.ts).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    tracker.current.send('partners_calc_change', { mode, ...counts, price_pct: mode === 'resale' ? pricePct : undefined })
  }, [counts, pricePct, mode])
  useEffect(() => {
    const t = tracker.current
    return () => t.cancel()
  }, [])

  const empty = totalClients(counts) === 0
  const referral = useMemo(() => calcReferral(counts), [counts])
  const resale = useMemo(() => calcResale(counts, pricePct), [counts, pricePct])

  const setCount = (id: keyof ClientCounts, value: number) =>
    setCounts((prev) => ({ ...prev, [id]: clampClients(value) }))

  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-14" data-testid="partner-calculator">
      <div>
        <p className="mb-6 max-w-[44ch] font-sans text-[13px] font-medium leading-[1.7] text-[#111111]/60" data-testid="calc-hint">
          {tpl(T.calc.hint[mode])}
        </p>

        {PLAN_IDS.map((id) => (
          <div key={id} className="flex items-center justify-between gap-4 border-b border-[#d6d6d6] py-3.5">
            <span className="font-sans text-[14px] font-medium text-[#111111]">{T.calc.plans[id]}</span>
            <div className="flex items-center gap-2" role="group" aria-label={`${T.calc.clientsAria}: ${T.calc.plans[id]}`}>
              <button
                type="button"
                aria-label={T.calc.minus}
                disabled={counts[id] <= PARTNER_PRICING.clientsMin}
                onClick={() => setCount(id, counts[id] - 1)}
                className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] text-[#111111] transition-opacity hover:opacity-60 disabled:opacity-25"
              >
                <Minus size={15} strokeWidth={1.5} />
              </button>
              <input
                inputMode="numeric"
                aria-label={T.calc.plans[id]}
                value={counts[id]}
                onChange={(e) => setCount(id, Number(e.target.value.replace(/\D/g, '')))}
                className="h-9 w-12 bg-transparent text-center font-[family-name:var(--font-jetbrains)] text-[14px] text-[#111111] focus:outline-none"
              />
              <button
                type="button"
                aria-label={T.calc.plus}
                disabled={counts[id] >= PARTNER_PRICING.clientsMax}
                onClick={() => setCount(id, counts[id] + 1)}
                className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] text-[#111111] transition-opacity hover:opacity-60 disabled:opacity-25"
              >
                <Plus size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ))}

        {mode === 'resale' && (
          <div className="py-5">
            <label
              htmlFor="partner-price-pct"
              className="mb-3 flex items-baseline justify-between gap-4 font-sans text-[14px] font-medium text-[#111111]"
            >
              <span>{T.calc.priceLabel}</span>
              <span className="font-[family-name:var(--font-jetbrains)] text-[14px]">{pricePct}%</span>
            </label>
            <input
              id="partner-price-pct"
              type="range"
              min={PARTNER_PRICING.priceMinPct}
              max={PARTNER_PRICING.priceMaxPct}
              step={PARTNER_PRICING.priceStepPct}
              value={pricePct}
              onChange={(e) => setPricePct(clampPricePct(Number(e.target.value)))}
              className="w-full accent-[#111111]"
            />
          </div>
        )}
      </div>

      <div aria-live="polite" data-testid="calc-result">
        {empty ? (
          <>
            <ResultRow label={mode === 'resale' ? T.calc.resale.leftMonth : T.calc.referral.perMonth} value="—" strong />
            <p className="pt-4 font-sans text-[13px] font-medium leading-[1.7] text-[#111111]/60">{T.calc.empty}</p>
          </>
        ) : mode === 'referral' ? (
          <>
            <ResultRow label={T.calc.referral.firstMonth} value={formatTenge(referral.firstMonth)} />
            <ResultRow label={T.calc.referral.perMonth} value={formatTenge(referral.perMonth)} strong />
            <ResultRow label={T.calc.referral.perYear} value={formatTenge(referral.perYear)} />
            <p className="pt-3 font-[family-name:var(--font-jetbrains)] text-[11px] leading-relaxed text-[#6b6b6b]">
              {T.calc.referral.afterFee.replace('{VALUE}', formatTenge(referral.afterFeePerMonth))}
            </p>
          </>
        ) : (
          <>
            <ResultRow label={T.calc.resale.youPay} value={formatTenge(resale.youPayPerMonth)} />
            <ResultRow label={T.calc.resale.youReceive} value={formatTenge(resale.youReceivePerMonth)} />
            <ResultRow label={T.calc.resale.leftMonth} value={formatTenge(resale.leftPerMonth)} strong />
            <ResultRow label={T.calc.resale.leftYear} value={formatTenge(resale.leftPerYear)} />
          </>
        )}
      </div>
    </div>
  )
}
