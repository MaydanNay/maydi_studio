import { pricingRu as T } from '../i18n/pricing.ru'
import { PARTNER_PRICING, annualMonthlyPrice, formatNumber, formatTenge, publicPrice, type PartnerPlanRow } from './partnerPricing'

export type Billing = 'month' | 'year'

export function planText(value: number | 'contract' | 'custom'): string {
  if (value === 'contract') return T.card.contract
  if (value === 'custom') return `${T.card.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  return formatNumber(value)
}

export function priceText(row: PartnerPlanRow, billing: Billing): string {
  const calc = billing === 'year' ? annualMonthlyPrice : publicPrice
  if (row.retail === 'custom') return `${T.card.from} ${formatTenge(calc(PARTNER_PRICING.custom.minPrice))}`
  return formatTenge(calc(row.retail))
}

export function ads100Label(value: number | 'contract' | 'custom'): string {
  if (typeof value === 'number') {
    const mod10 = value % 10
    const mod100 = value % 100
    if (mod10 === 1 && mod100 !== 11) return 'тест на 100 людей'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'теста на 100 людей'
  }
  return T.card.ads100
}
