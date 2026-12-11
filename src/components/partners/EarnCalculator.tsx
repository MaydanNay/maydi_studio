import { useEffect, useRef, useState } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import {
  PARTNER_PRICING,
  calcReferral,
  calcResale,
  formatTenge,
  tpl,
  type PartnerPlanId,
} from '../../lib/partnerPricing'
import { makeThrottledTracker } from '../../lib/analytics'
import type { PartnerMode } from './usePartnerMode'

/*
 * «Сколько вы заработаете»: модель, тариф клиента и один ползунок числа клиентов — огромная цифра дохода в месяц,
 * под ней год. Заменяет таблицу тарифов, лесенку «соберите N клиентов» и старый калькулятор.
 */

const PLANS: PartnerPlanId[] = ['solo', 'pro', 'team', 'agency']
const CLIENTS_MIN = 1
const CLIENTS_MAX = 100
const CLIENTS_DEFAULT = 15

function plural(n: number, forms: readonly string[]): string {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return forms[0]
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1]
  return forms[2]
}

export function EarnCalculator({
  mode,
  onModeChange,
}: {
  mode: PartnerMode
  onModeChange: (m: PartnerMode) => void
}) {
  const E = T.earn
  const [plan, setPlan] = useState<PartnerPlanId>('pro')
  const [clients, setClients] = useState(CLIENTS_DEFAULT)
  const tracker = useRef(makeThrottledTracker())
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    tracker.current.send('partners_calc_change', { mode, plan, clients })
  }, [mode, plan, clients])
  useEffect(() => {
    const t = tracker.current
    return () => t.cancel()
  }, [])

  const counts = { solo: 0, pro: 0, team: 0, agency: 0, [plan]: clients } as Record<PartnerPlanId, number>
  const ref = calcReferral(counts)
  const res = calcResale(counts, 100)
  const monthly = mode === 'referral' ? ref.perMonth : res.leftPerMonth
  const year = mode === 'referral' ? ref.perYear : res.leftPerYear
  const extra =
    mode === 'referral'
      ? { label: E.first, value: formatTenge(ref.firstMonth), suffix: '' }
      : { label: E.youPay, value: formatTenge(res.youPayPerMonth), suffix: E.perMonth }
  const model = T.models[mode]
  const retail = PARTNER_PRICING.plans.find((p) => p.id === plan)?.retail
  const pct = ((clients - CLIENTS_MIN) / (CLIENTS_MAX - CLIENTS_MIN)) * 100

  return (
    <div data-testid="partner-calculator" className="relative">
      {/* Модель. */}
      <div className="flex justify-center">
        <div className="partners-switch !mx-0" role="tablist" aria-label={T.models.switchLabel}>
          {(['referral', 'resale'] as const).map((id) => (
            <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => onModeChange(id)}>
              {T.models[id].tab}
            </button>
          ))}
        </div>
      </div>

      {/* Главная цифра — одна на экране, вокруг пусто. */}
      <div aria-live="polite" data-testid="calc-result" className="p-earn relative mt-16 text-center md:mt-24">
        <span aria-hidden className="p-earn__glow" />
        <p className="p-earn__value">{formatTenge(monthly)}</p>
        <p className="mt-4 text-[15px] text-[var(--text-3)]">{E.perMonth}</p>
      </div>

      {/* Ползунок. */}
      <div className="mx-auto mt-16 max-w-[760px] md:mt-20">
        <label htmlFor="partner-clients" className="mb-5 flex items-baseline justify-between gap-4">
          <span className="text-[14px] text-[var(--text-3)]">{E.clientsLabel}</span>
          <span className="text-[15px] tabular-nums text-[var(--text-1)]">
            {clients} <span className="text-[var(--text-3)]">{plural(clients, E.clientForms)}</span>
          </span>
        </label>
        <input
          id="partner-clients"
          type="range"
          min={CLIENTS_MIN}
          max={CLIENTS_MAX}
          step={1}
          value={clients}
          onChange={(e) => setClients(Number(e.target.value))}
          className="p-slider"
          style={{ ['--p' as string]: `${pct}%` }}
        />
        <div className="mt-2 flex justify-between text-[12px] tabular-nums text-[var(--text-3)]">
          <span>{CLIENTS_MIN}</span>
          <span>{CLIENTS_MAX}</span>
        </div>

        {/* Тариф — тихими текстовыми вкладками. */}
        <div className="mt-10 flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <span className="text-[14px] text-[var(--text-3)]">{E.planLabel}</span>
          <div className="-ml-2.5 flex items-center gap-4 md:ml-0 md:gap-6">
            <div className="p-texttabs" role="radiogroup" aria-label={E.planLabel}>
              {PLANS.map((id) => (
                <button key={id} type="button" role="radio" aria-checked={plan === id} onClick={() => setPlan(id)}>
                  {T.tariffs.planNames[id]}
                </button>
              ))}
            </div>
            <span className="text-[13px] tabular-nums text-[var(--text-3)]">
              {typeof retail === 'number' ? formatTenge(retail) : '—'}/{T.tariffs.cells.perMonth.replace('₸/', '')}
            </span>
          </div>
        </div>
      </div>

      {/* Год и второй показатель — две спокойные колонки. */}
      <dl className="mx-auto mt-14 grid max-w-[760px] grid-cols-2 border-t border-[var(--border-subtle)]">
        <div className="pt-6 pr-6">
          <dt className="text-[13px] text-[var(--text-3)]">{E.year}</dt>
          <dd className="mt-2 text-[1.375rem] font-medium tabular-nums tracking-[-0.02em] text-[var(--text-1)]">{formatTenge(year)}</dd>
        </div>
        <div className="border-l border-[var(--border-subtle)] pt-6 pl-6">
          <dt className="text-[13px] text-[var(--text-3)]">{extra.label}</dt>
          <dd className="mt-2 text-[1.375rem] font-medium tabular-nums tracking-[-0.02em] text-[var(--text-2)]">
            {extra.value}
            {extra.suffix ? <span className="ml-2 text-[13px] font-normal tracking-normal text-[var(--text-3)]">{extra.suffix}</span> : null}
          </dd>
        </div>
      </dl>
      <p className="mx-auto mt-6 max-w-[760px] text-[13px] text-[var(--text-3)]">{mode === 'referral' ? E.referralNote : E.resaleNote}</p>

      {/* Как работает выбранная модель. */}
      <ol key={mode} className="p-fade-in mx-auto mt-24 grid max-w-[1080px] gap-8 md:grid-cols-3 md:gap-12">
        {model.steps.map((s, i) => (
          <li key={s}>
            <span className="text-[12px] tabular-nums text-[var(--text-3)]">{String(i + 1).padStart(2, '0')}</span>
            <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-[var(--text-2)]">{tpl(s)}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
