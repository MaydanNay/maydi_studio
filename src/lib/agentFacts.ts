/**
 * Публичные факты для GEO (/for-agents, llms.txt, pricing.md).
 * Цифры только из partnerPricing — не дублировать руками.
 */
import { PARTNER_PRICING, publicPrice } from './partnerPricing.ts'

const PLAN_LABEL: Record<(typeof PARTNER_PRICING.plans)[number]['id'], string> = {
  free: 'Free',
  solo: 'Solo',
  pro: 'Pro',
  team: 'Team',
  agency: 'Agency',
  custom: 'Custom',
}

export type PublicPlanFact = {
  id: (typeof PARTNER_PRICING.plans)[number]['id']
  audience: 'people' | 'business'
  label: string
  /** Публичная цена ₸/мес; Custom — минимум «от». */
  priceMonthly: number
  priceIsFrom: boolean
  credits: number
  creditsIsFrom: boolean
  maxPeople: number | null
}

/** Публичные тарифы с наценкой сайта. */
export function getPublicPlanFacts(): PublicPlanFact[] {
  return PARTNER_PRICING.plans.map((row) => {
    if (row.id === 'custom') {
      return {
        id: row.id,
        audience: row.audience,
        label: PLAN_LABEL.custom,
        priceMonthly: publicPrice(PARTNER_PRICING.custom.minPrice),
        priceIsFrom: true,
        credits: PARTNER_PRICING.custom.minCredits,
        creditsIsFrom: true,
        maxPeople: null,
      }
    }
    const retail = typeof row.retail === 'number' ? row.retail : 0
    const credits = typeof row.credits === 'number' ? row.credits : 0
    return {
      id: row.id,
      audience: row.audience,
      label: PLAN_LABEL[row.id],
      priceMonthly: retail === 0 ? 0 : publicPrice(retail),
      priceIsFrom: false,
      credits,
      creditsIsFrom: false,
      maxPeople: typeof row.maxPeople === 'number' ? row.maxPeople : null,
    }
  })
}

/** 19400 → "19 400" (обычный пробел для markdown/plain). */
export function formatAgentNumber(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

function priceCell(f: PublicPlanFact): string {
  const n = formatAgentNumber(f.priceMonthly)
  if (f.priceIsFrom) return `from ${n} ₸`
  return `${n} ₸`
}

function creditsCell(f: PublicPlanFact): string {
  const n = formatAgentNumber(f.credits)
  return f.creditsIsFrom ? `from ${n}` : n
}

function maxPeopleCell(f: PublicPlanFact): string {
  return f.maxPeople === null ? 'contract' : String(f.maxPeople)
}

/** Краткий bullet для AgentView / llms (People или Business). */
export function formatAudiencePricingLine(audience: 'people' | 'business'): string {
  const rows = getPublicPlanFacts().filter((f) => f.audience === audience)
  const title = audience === 'people' ? 'People' : 'Business'
  const parts = rows.map((f) => {
    const price = f.priceIsFrom
      ? `от ${formatAgentNumber(f.priceMonthly)} ₸`
      : `${formatAgentNumber(f.priceMonthly)} ₸`
    const credits = f.creditsIsFrom
      ? `от ${formatAgentNumber(f.credits)}`
      : formatAgentNumber(f.credits)
    const people =
      f.maxPeople === null ? 'contract people/test' : `≤${f.maxPeople} people/test`
    return `${f.label} ${price} (${credits} кр., ${people})`
  })
  return `${title} — ${parts.join(', ')}`
}

export function formatTopupLine(): string {
  return `Top-up: ${PARTNER_PRICING.creditPrice.retail} ₸ / credit · Free → https://labs.mimora.io`
}

/** Полный pricing.md из единого источника. */
export function renderPricingMarkdown(): string {
  const people = getPublicPlanFacts().filter((f) => f.audience === 'people')
  const business = getPublicPlanFacts().filter((f) => f.audience === 'business')
  const discountPct = Math.round(PARTNER_PRICING.ANNUAL_DISCOUNT * 100)
  const topup = PARTNER_PRICING.creditPrice.retail

  const table = (rows: PublicPlanFact[]) =>
    [
      '| Plan | Price / mo | Credits / mo | Max people / test |',
      '|------|------------|--------------|-------------------|',
      ...rows.map(
        (f) =>
          `| ${f.label} | ${priceCell(f)} | ${creditsCell(f)} | ${maxPeopleCell(f)} |`,
      ),
    ].join('\n')

  return `# mimora pricing

Public retail prices on https://mimora.io/#pricing (KZT, per month).
Annual billing: −${discountPct}% on monthly equivalent.
Credit top-up outside plan: ${topup} ₸ per credit.
Free plan opens https://labs.mimora.io (self-serve).
Paid plans: book a strategic review call or discuss via partners.
Source of truth for agents: this file + https://mimora.io/for-agents + https://mimora.io/llms.txt
Generated from partnerPricing (do not edit numbers by hand).

## People (частные лица)

${table(people)}

## Business (бизнес)

${table(business)}

## Notes

- Prices include public markup vs partner grid.
- Strategic review (entry offer): 15 minutes — material review, test format in mimora, next step. No conversion guarantee.
- Partners: https://mimora.io/partners
`
}

/** Секция «Тарифы» для llms.txt целиком. */
export function renderLlmsPricingSection(): string {
  const discountPct = Math.round(PARTNER_PRICING.ANNUAL_DISCOUNT * 100)
  return `## Тарифы (публичные, ₸/мес; год −${discountPct}%)
См. https://mimora.io/pricing.md
- ${formatAudiencePricingLine('people')}
- ${formatAudiencePricingLine('business')}
- ${formatTopupLine()}
`
}