import { useState } from 'react'
import { pricingRu as T } from '../i18n/pricing.ru'
import { partnersRu } from '../i18n/partners.ru'
import {
  PARTNER_PRICING,
  adTestsFor,
  formatNumber,
  formatTenge,
  partnerTokens,
  publicPrice,
  subscriptionCreditRange,
  tpl,
  type PartnerPlanRow,
} from '../lib/partnerPricing'
import { appHref, navigate } from '../lib/nav'
import './partners/partners.css'

export const PARTNERS_LIST_PATH = '/partners/list'

type Audience = 'people' | 'business'

function planText(value: number | 'contract' | 'custom'): string {
  if (value === 'contract') return T.card.contract
  if (value === 'custom') return `${T.card.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  return formatNumber(value)
}

function priceText(row: PartnerPlanRow): string {
  if (row.retail === 'custom') return `${T.card.from} ${formatTenge(publicPrice(PARTNER_PRICING.custom.minPrice))}`
  return formatTenge(publicPrice(row.retail))
}

function PlanCard({ row }: { row: PartnerPlanRow }) {
  const custom = row.id === 'custom'
  return (
    <article className="flex min-h-[300px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6" data-testid={`plan-${row.id}`}>
      <div>
        <div className="mb-6 flex items-start justify-between gap-3">
          <h3 className="font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
            {partnersRu.tariffs.planNames[row.id]}
          </h3>
          {(row.id === 'agency' || row.id === 'pro') && (
            <span
              className={`text-right font-[family-name:var(--font-jetbrains)] text-[10px] uppercase leading-snug tracking-[0.12em] ${
                row.id === 'pro' ? 'bg-[#111111] px-2 py-1 text-[#f2f2f2]' : 'max-w-[11rem] text-[#6b6b6b]'
              }`}
            >
              {row.id === 'pro' ? T.card.popularBadge : T.card.agencyBadge}
            </span>
          )}
        </div>
        <p className="font-[family-name:var(--font-brand)] text-[clamp(1.6rem,3vw,2.25rem)] leading-none tracking-[-0.03em] text-[#111111]">
          {priceText(row)}
          {!custom && <span className="ml-2 font-sans text-[12px] tracking-normal text-[#6b6b6b]">{T.card.perMonth}</span>}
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
    </article>
  )
}

const PUBLIC_RANGE = subscriptionCreditRange(true)
const topupTokens = {
  ...partnerTokens(),
  SUB_CREDIT_RANGE: `${PUBLIC_RANGE.min.toString().replace('.', ',')}–${PUBLIC_RANGE.max.toString().replace('.', ',')}\u00A0₸`,
}

export function PricingSection() {
  const [audience, setAudience] = useState<Audience>('people')
  const rows = PARTNER_PRICING.plans.filter((p) => p.audience === audience)

  return (
    <section id="pricing" className="section-shell partners-page relative">
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <h2 className="partners-title mx-auto mb-3 text-center">{T.title}</h2>
        <p className="partners-body mx-auto mb-10 max-w-[64ch] text-center">{T.lead}</p>

        <div className="partners-switch mb-8" role="tablist" aria-label={T.switchLabel}>
          {(['people', 'business'] as const).map((id) => (
            <button key={id} type="button" role="tab" aria-selected={audience === id} onClick={() => setAudience(id)}>
              {T.audience[id]}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {rows.map((row) => (
            <PlanCard key={row.id} row={row} />
          ))}
        </div>

        <p className="partners-body mx-auto mt-6 max-w-[1040px] text-center text-[13px]">{tpl(T.topup, topupTokens)}</p>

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
