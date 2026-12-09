import { useState } from 'react'
import { pricingRu as T } from '../i18n/pricing.ru'
import { partnersRu } from '../i18n/partners.ru'
import {
  PARTNER_PRICING,
  adTestsFor,
  annualMonthlyPrice,
  formatNumber,
  formatTenge,
  publicPrice,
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
  const calc = billing === 'year' ? annualMonthlyPrice : publicPrice
  if (row.retail === 'custom') return `${T.card.from} ${formatTenge(calc(PARTNER_PRICING.custom.minPrice))}`
  return formatTenge(calc(row.retail))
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
  const ctaLabel = row.id === 'free' ? T.card.cta.free : custom ? T.card.cta.custom : T.card.cta.select
  return (
    <article className="flex min-h-[300px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6" data-testid={`plan-${row.id}`}>
      <div>
        <div className="mb-6 flex items-start justify-between gap-3">
          <h3 className="font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
            {partnersRu.tariffs.planNames[row.id]}
          </h3>
          {(row.id === 'agency' || row.id === 'pro' || row.id === 'team') && (
            <span
              className={`text-right font-[family-name:var(--font-jetbrains)] text-[10px] uppercase leading-snug tracking-[0.12em] ${
                row.id === 'pro' || row.id === 'team'
                  ? 'bg-[#111111] px-2 py-1 text-[#f2f2f2]'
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
        <p className="font-[family-name:var(--font-brand)] text-[clamp(1.6rem,3vw,2.25rem)] leading-none tracking-[-0.03em] text-[#111111]">
          {priceText(row, billing)}
          {!custom && (
            <span className="ml-2 font-sans text-[12px] tracking-normal text-[#6b6b6b]">
              {billing === 'year' && isPaid ? T.card.perMonthYearly : T.card.perMonth}
            </span>
          )}
        </p>
      </div>
      <dl className="mt-8 space-y-3 font-sans text-[13px] font-medium text-[#111111]">
        {[
          [planText(row.credits), T.card.credits],
          [typeof row.credits === 'number' ? formatNumber(adTestsFor(row.credits, 10)) : T.card.contract, T.card.ads10],
          [planText(row.ads100), T.card.ads100],
          [planText(row.maxPeople), T.card.maxPeople],
        ].map(([value, label]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-t border-[#d6d6d6] pt-3">
            <dd className="shrink-0">{value}</dd>
            <dt className="text-right text-[#111111]/65">{label}</dt>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => onSelect(row)}
        className={`mt-6 w-full border border-[#111111] px-4 py-3 font-sans text-[12px] font-medium uppercase tracking-[0.08em] transition-colors ${
          row.id === 'pro' || row.id === 'team'
            ? 'bg-[#111111] text-[#f2f2f2] hover:opacity-85'
            : 'bg-transparent text-[#111111] hover:bg-[#111111] hover:text-[#f2f2f2]'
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
                    <span
                      className={`absolute right-0 top-0 z-10 -translate-y-[55%] translate-x-[35%] px-1.5 py-px font-[family-name:var(--font-jetbrains)] text-[8px] tracking-[0.1em] ${
                        on ? 'bg-[#f2f2f2] text-[#111111]' : 'bg-[#111111] text-[#f2f2f2]'
                      }`}
                    >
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
