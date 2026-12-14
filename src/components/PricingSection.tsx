import { useState } from 'react'
import { pricingRu as T } from '../i18n/pricing.ru'
import { partnersRu } from '../i18n/partners.ru'
import {
  PARTNER_PRICING,
  adTestsFor,
  formatNumber,
  formatTenge,
  planPublicDisplay,
  tpl,
  type PartnerPlanRow,
} from '../lib/partnerPricing'
import { appHref, navigate } from '../lib/nav'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import './partners/partners.css'

export const PARTNERS_LIST_PATH = '/partners/list'

type Audience = 'people' | 'business'
type Billing = 'month' | 'year'

function planText(value: number | 'contract' | 'custom'): string {
  if (value === 'contract') return T.card.contract
  if (value === 'custom') return `${T.card.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  return formatNumber(value)
}

function priceText(row: PartnerPlanRow, billing: Billing): string {
  if (row.retail === 'custom') {
    const d = planPublicDisplay('custom', PARTNER_PRICING.custom.minPrice, billing)
    return `${T.card.from} ${formatTenge(d.price)}`
  }
  return formatTenge(planPublicDisplay(row.id, row.retail, billing).price)
}

function ads100Label(value: number | 'contract' | 'custom'): string {
  if (typeof value === 'number') {
    const mod10 = value % 10
    const mod100 = value % 100
    if (mod10 === 1 && mod100 !== 11) return 'тест на 100 людей'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'теста на 100 людей'
  }
  return T.card.ads100
}

function PlanCard({
  row,
  billing,
  onSelect,
}: {
  row: PartnerPlanRow
  billing: Billing
  onSelect: (row: PartnerPlanRow) => void
}) {
  const custom = row.id === 'custom'
  const isPaid = row.retail === 'custom' || row.retail > 0
  const isFree = row.id === 'free'
  const isSolo = row.id === 'solo'
  const isDark = row.id === 'pro' || row.id === 'team'
  const ctaLabel = isFree ? T.card.cta.free : custom ? T.card.cta.custom : T.card.cta.select

  const cardClass = isDark
    ? 'border border-[#0A0A0A] bg-[#0A0A0A] text-[#EEEEEA]'
    : isSolo
      ? 'border border-transparent bg-[#E9E9E9] text-[#111111]'
      : isFree
        ? 'border border-[#111111]/30 bg-transparent text-[#111111]'
        : 'border border-[#111111] bg-[#f3f3f3] text-[#111111]'

  const titleClass = isDark ? 'text-[#EEEEEA]' : 'text-[#111111]'
  const mutedClass = isDark ? 'text-[#A3A39E]' : 'text-[#6b6b6b]'
  const labelClass = isDark ? 'text-[#A3A39E]' : 'text-[#111111]/65'
  const dividerClass = isDark ? 'border-[#2A2A2A]' : 'border-[#d6d6d6]'

  return (
    <article className={`flex min-h-[300px] flex-col justify-between p-5 md:p-6 ${cardClass}`} data-testid={`plan-${row.id}`}>
      <div>
        <div className="mb-6 flex items-start justify-between gap-3">
          <h3 className={`font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] ${titleClass}`}>
            {partnersRu.tariffs.planNames[row.id]}
          </h3>
          {(row.id === 'agency' || row.id === 'pro' || row.id === 'team') && (
            <span
              className={`text-right font-[family-name:var(--font-jetbrains)] text-[10px] uppercase leading-snug tracking-[0.12em] ${
                row.id === 'pro' || row.id === 'team'
                  ? 'bg-[#B70408] px-2 py-1 text-white'
                  : 'max-w-[11rem] text-[#6b6b6b]'
              }`}
            >
              {row.id === 'pro'
                ? T.card.popularBadge
                : row.id === 'team'
                  ? T.card.recommendedBadge
                  : T.card.agencyBadge}
            </span>
          )}
        </div>
        <p className={`font-[family-name:var(--font-brand)] text-[clamp(1.6rem,3vw,2.25rem)] leading-none tracking-[-0.03em] ${titleClass}`}>
          {(() => {
            if (custom) return priceText(row, billing)
            const d = planPublicDisplay(row.id, row.retail as number, billing)
            return (
              <>
                {d.compareAt != null && (
                  <span className={`mr-2 font-sans text-[clamp(0.95rem,1.6vw,1.15rem)] line-through opacity-55 ${mutedClass}`}>
                    {formatTenge(d.compareAt)}
                  </span>
                )}
                {formatTenge(d.price)}
              </>
            )
          })()}
          {!custom && (
            <span className={`ml-2 font-sans text-[12px] tracking-normal ${mutedClass}`}>
              {billing === 'year' && isPaid ? T.card.perMonthYearly : T.card.perMonth}
            </span>
          )}
        </p>
      </div>
      <dl className={`mt-8 space-y-3 font-sans text-[13px] font-medium ${titleClass}`}>
        {[
          { key: 'credits', value: planText(row.credits), label: T.card.credits },
          {
            key: 'ads10',
            value: typeof row.credits === 'number' ? formatNumber(adTestsFor(row.credits, 10)) : T.card.contract,
            label: T.card.ads10,
          },
          { key: 'ads100', value: planText(row.ads100), label: ads100Label(row.ads100) },
          { key: 'maxPeople', value: planText(row.maxPeople), label: T.card.maxPeople },
        ].map(({ key, value, label }) => (
          <div key={key} className={`border-t pt-3 ${dividerClass}`}>
            <div className="flex items-baseline justify-between gap-4">
              <dd className="shrink-0">{value}</dd>
              <dt className={`text-right ${labelClass}`}>{label}</dt>
            </div>
            {isFree && key === 'ads100' && (
              <p className="mt-1 text-right font-sans text-[11px] font-normal text-[#6b6b6b]">
                Тест рекламы идёт отдельно, на 100 людей
              </p>
            )}
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => onSelect(row)}
        className={`mt-6 w-full border px-4 py-3 font-sans text-[12px] font-medium uppercase tracking-[0.08em] transition-colors ${
          isDark
            ? 'border-[#FBFBFB] bg-[#FBFBFB] text-[#0A0A0A] hover:opacity-85'
            : 'border-[#111111] bg-transparent text-[#111111] hover:bg-[#111111] hover:text-[#f2f2f2]'
        }`}
      >
        {ctaLabel}
      </button>
    </article>
  )
}

export function PricingSection({ onBookCall }: { onBookCall?: (ctx?: LeadContext) => void }) {
  const [audience, setAudience] = useState<Audience>('people')
  const [billing, setBilling] = useState<Billing>('month')
  const rows = PARTNER_PRICING.plans.filter((p) => p.audience === audience)

  const handleSelectPlan = (row: PartnerPlanRow) => {
    track('pricing_plan_clicked', { plan_id: row.id, audience, billing })
    if (row.id === 'free') {
      window.open('https://labs.mimora.io', '_blank', 'noopener,noreferrer')
      return
    }
    const billingLabel = billing === 'year' ? `${T.billing.year} ${T.billing.yearDiscount}` : T.billing.month
    const planLabel = `${partnersRu.tariffs.planNames[row.id]} (${T.audience[audience]} · ${billingLabel})`
    onBookCall?.({ source: 'booking', plan: planLabel })
  }

  return (
    <section id="pricing" className="section-shell partners-page relative">
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <h2 className="partners-title mx-auto mb-10 text-center">{T.title}</h2>

        <div className="mb-8 flex flex-wrap items-center justify-center gap-3 pt-3">
          <div className="partners-switch" role="tablist" aria-label={T.switchLabel}>
            {(['people', 'business'] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={audience === id}
                onClick={() => {
                  setAudience(id)
                  track('pricing_audience_switched', { audience: id })
                }}
              >
                {T.audience[id]}
              </button>
            ))}
          </div>

          <div className="partners-switch" role="tablist" aria-label={T.billingLabel}>
            {(['month', 'year'] as const).map((id) => {
              const on = billing === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={id === 'year' ? 'relative' : undefined}
                  onClick={() => {
                    setBilling(id)
                    track('pricing_billing_switched', { billing: id })
                  }}
                >
                  {T.billing[id]}
                  {id === 'year' ? (
                    <span className="absolute right-0 top-0 z-10 -translate-y-[55%] translate-x-[35%] bg-[#f2f2f2] px-1.5 py-px font-[family-name:var(--font-jetbrains)] text-[8px] font-semibold tracking-[0.1em] text-[#A33C1A]">
                      {T.billing.yearDiscount}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {rows.map((row) => (
            <PlanCard key={row.id} row={row} billing={billing} onSelect={handleSelectPlan} />
          ))}
        </div>

        <p className="partners-body mx-auto mt-6 max-w-[1040px] text-center text-[13px]">{tpl(T.topup)}</p>
        <p className="partners-body mx-auto mt-2 max-w-[1040px] text-center text-[13px] text-[#6b6b6b]">
          {T.billingNote}
        </p>

        <div className="mt-12 flex flex-col items-center gap-5 border border-[#111111] p-5 text-center md:p-8">
          <div>
            <p className="font-[family-name:var(--font-brand)] text-[1.125rem] tracking-[-0.02em] text-[#111111]">{T.viaPartners.title}</p>
            <p className="partners-body mt-1 text-[14px]">{T.viaPartners.body}</p>
          </div>
          <a
            href={appHref(PARTNERS_LIST_PATH)}
            onClick={(e) => {
              e.preventDefault()
              navigate(PARTNERS_LIST_PATH)
            }}
            className="partners-cta partners-cta--solid"
          >
            {T.viaPartners.button}
          </a>
        </div>
      </div>
    </section>
  )
}
