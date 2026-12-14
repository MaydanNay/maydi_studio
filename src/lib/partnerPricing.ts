/**
 * Единственное место, где живут цифры партнёрской программы.
 * Верстка и тексты берут значения отсюда (см. src/i18n/partners.ru.ts: плейсхолдеры подставляются из этого объекта).
 */
export type PartnerPlanId = 'solo' | 'pro' | 'team' | 'agency'

export type PartnerPlanRow = {
  id: 'free' | PartnerPlanId | 'custom'
  audience: 'people' | 'business'
  credits: number | 'contract' | 'custom'
  retail: number | 'custom'
  maxPeople: number | 'contract'
  rounds5: number | 'contract'
  rounds10: number | 'contract' | null
  ads100: number | 'contract'
}

export const PARTNER_PRICING = {
  /** Розничные цены в месяц, ₸. */
  retail: { solo: 14900, pro: 27900, team: 44900, agency: 79900 } as Record<PartnerPlanId, number>,
  /** Наценка публичных цен на главной (у партнёров клиенты покупают дешевле): × (1 + наценка), округление до 100 ₸. */
  PUBLIC_MARKUP: 0.3,
  /**
   * Временная публичная скидка на /pricing: показываем `price`, старую публичную цену — `compareAt` (перечёркнуто).
   * Розница партнёров (`retail`) не меняется. Solo: было publicPrice(14900)=19400 → акция 14900.
   */
  PUBLIC_PROMO: {
    solo: { price: 14900, compareAt: 19400 },
  } as Partial<Record<PartnerPlanId, { price: number; compareAt: number }>>,
  /** Скидка при оплате за год. */
  ANNUAL_DISCOUNT: 0.2,
  /** Доля реферала (модель «Реферал»). */
  REFERRAL_SHARE: 0.3,
  /** Доля реферала с первого платежа клиента. */
  REFERRAL_FIRST_SHARE: 0.5,
  /** Срок выплат по рефералу, месяцев. */
  REFERRAL_MONTHS: 12,
  /** Скидка при перепродаже (модель «Перепродажа»): партнёрская цена = розница × (1 − скидка). */
  RESELLER_DISCOUNT: 0.3,
  /** Ориентир комиссии платёжной системы. */
  PAYMENT_FEE: 0.03,
  /** Докупка кредитов вне тарифа, ₸ за кредит: розница и для партнёров. По подписке кредит дешевле (см. subscriptionCreditRange). */
  creditPrice: { retail: 5, reseller: 3 },
  creditMinPack: 5000,
  /** Демо-кредиты партнёру в месяц на пилоте. */
  DEMO_CREDITS_PER_MONTH: 2000,
  /** Индивидуальный тариф: от скольки кредитов и от какой цены, ₸/мес. */
  custom: { minCredits: 600000, minPrice: 500000 },
  /** Что влезает в кредиты (для таблицы «Тарифы» и примеров). null = «нельзя», 'contract' = по договору. */
  plans: [
    { id: 'free', audience: 'people', credits: 1000, retail: 0, maxPeople: 5, rounds5: 200, rounds10: null, ads100: 1 },
    { id: 'solo', audience: 'people', credits: 15000, retail: 14900, maxPeople: 15, rounds5: 3000, rounds10: 1500, ads100: 15 },
    { id: 'pro', audience: 'people', credits: 30000, retail: 27900, maxPeople: 20, rounds5: 6000, rounds10: 3000, ads100: 30 },
    { id: 'team', audience: 'business', credits: 50000, retail: 44900, maxPeople: 30, rounds5: 10000, rounds10: 5000, ads100: 50 },
    { id: 'agency', audience: 'business', credits: 100000, retail: 79900, maxPeople: 50, rounds5: 20000, rounds10: 10000, ads100: 100 },
    { id: 'custom', audience: 'business', credits: 'custom', retail: 'custom', maxPeople: 'contract', rounds5: 'contract', rounds10: 'contract', ads100: 'contract' },
  ] as ReadonlyArray<PartnerPlanRow>,
  /** Ориентиры стоимости запусков, кредиты. */
  examples: { offerCheck5: 15, autopilot: 262, autopilotReasoning: 512, adTest100: 1000, adTestMinPeople: 100, adCostPerPerson: 10, reasoningCreditsPerAnswer: 2 },
  /** Ступени «соберите N клиентов» (клиенты на Pro). Главная (в заголовке и выделенная) — последняя. */
  ladder: [15, 30, 50] as const,
  /** Калькулятор. */
  clientsMin: 0,
  clientsMax: 99,
  defaultClients: { solo: 2, pro: 1, team: 0, agency: 0 } as Record<PartnerPlanId, number>,
  priceMinPct: 80,
  priceMaxPct: 150,
  priceStepPct: 5,
  priceDefaultPct: 100,
} as const

export const PLAN_IDS: PartnerPlanId[] = ['solo', 'pro', 'team', 'agency']

export type ClientCounts = Record<PartnerPlanId, number>

/** Округление до 10 ₸. */
export function roundTo10(value: number): number {
  return Math.round(value / 10) * 10
}

/** Округление до 100 ₸. */
export function roundTo100(value: number): number {
  return Math.round(value / 100) * 100
}

/** Публичная цена на главной сайта: цена из сетки + наценка, до сотен. Нули остаются нулями. */
export function publicPrice(value: number): number {
  return roundTo100(value * (1 + PARTNER_PRICING.PUBLIC_MARKUP))
}

/** Публичная цена в месяц при оплате за год (−20%, округление до сотен). */
export function annualMonthlyPrice(value: number): number {
  return roundTo100(publicPrice(value) * (1 - PARTNER_PRICING.ANNUAL_DISCOUNT))
}

/** Публичная цена плана с учётом акции: { price, compareAt|null }. */
export function planPublicDisplay(
  planId: PartnerPlanRow['id'],
  retail: number,
  billing: 'month' | 'year' = 'month',
): { price: number; compareAt: number | null } {
  const promo = planId === 'free' || planId === 'custom' ? undefined : PARTNER_PRICING.PUBLIC_PROMO[planId]
  if (promo) {
    if (billing === 'year') {
      return {
        price: roundTo100(promo.price * (1 - PARTNER_PRICING.ANNUAL_DISCOUNT)),
        compareAt: roundTo100(promo.compareAt * (1 - PARTNER_PRICING.ANNUAL_DISCOUNT)),
      }
    }
    return { price: promo.price, compareAt: promo.compareAt }
  }
  const calc = billing === 'year' ? annualMonthlyPrice : publicPrice
  return { price: calc(retail), compareAt: null }
}


/** Сколько рекламных тестов на `people` людей влезает в кредиты тарифа (adCostPerPerson кредитов за человека). */
export function adTestsFor(credits: number, people: number): number {
  return Math.floor(credits / (PARTNER_PRICING.examples.adCostPerPerson * people))
}

/** Партнёрская цена плана для агентства: розница × (1 − скидка), округление до 10 ₸. */
export function resellerPrice(plan: PartnerPlanId): number {
  return roundTo10(PARTNER_PRICING.retail[plan] * (1 - PARTNER_PRICING.RESELLER_DISCOUNT))
}

function sumRetail(counts: ClientCounts): number {
  return PLAN_IDS.reduce((acc, id) => acc + counts[id] * PARTNER_PRICING.retail[id], 0)
}

export function totalClients(counts: ClientCounts): number {
  return PLAN_IDS.reduce((acc, id) => acc + counts[id], 0)
}

export type ReferralResult = {
  /** Первый платёж клиентов (доля REFERRAL_FIRST_SHARE). */
  firstMonth: number
  /** Со второго месяца (доля REFERRAL_SHARE). */
  perMonth: number
  perYear: number
  afterFeePerMonth: number
}

/** Реферал: первый платёж Σ n × розница × REFERRAL_FIRST_SHARE; далее в месяц × REFERRAL_SHARE; за год = первый + 11 месяцев; после комиссии × (1 − PAYMENT_FEE). */
export function calcReferral(counts: ClientCounts): ReferralResult {
  const retail = sumRetail(counts)
  const monthly = retail * PARTNER_PRICING.REFERRAL_SHARE
  const first = retail * PARTNER_PRICING.REFERRAL_FIRST_SHARE
  return {
    firstMonth: roundTo10(first),
    perMonth: roundTo10(monthly),
    perYear: roundTo10(first + monthly * (PARTNER_PRICING.REFERRAL_MONTHS - 1)),
    afterFeePerMonth: roundTo10(monthly * (1 - PARTNER_PRICING.PAYMENT_FEE)),
  }
}

export type ResaleResult = {
  youPayPerMonth: number
  youReceivePerMonth: number
  leftPerMonth: number
  leftPerYear: number
}

/**
 * Перепродажа: платите нам Σ n × розница × (1 − скидка); получаете Σ n × розница × (цена %);
 * остаётся разница, за год × 12. Суммы по тарифам считаются без промежуточного округления.
 */
export function calcResale(counts: ClientCounts, pricePct: number): ResaleResult {
  const retail = sumRetail(counts)
  const pay = retail * (1 - PARTNER_PRICING.RESELLER_DISCOUNT)
  const receive = retail * (pricePct / 100)
  const left = receive - pay
  return {
    youPayPerMonth: roundTo10(pay),
    youReceivePerMonth: roundTo10(receive),
    leftPerMonth: roundTo10(left),
    leftPerYear: roundTo10(left * 12),
  }
}

/** «25 110 ₸»: пробел (неразрывный) между тысячами и знак ₸. */
export function formatTenge(value: number): string {
  const digits = Math.round(value).toString()
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped} ₸`
}

export function clampClients(value: number): number {
  if (!Number.isFinite(value)) return PARTNER_PRICING.clientsMin
  return Math.min(PARTNER_PRICING.clientsMax, Math.max(PARTNER_PRICING.clientsMin, Math.trunc(value)))
}

export function clampPricePct(value: number): number {
  const { priceMinPct: min, priceMaxPct: max, priceStepPct: step } = PARTNER_PRICING
  if (!Number.isFinite(value)) return PARTNER_PRICING.priceDefaultPct
  const stepped = Math.round(value / step) * step
  return Math.min(max, Math.max(min, stepped))
}

const NBSP = '\u00A0'

/** Число с пробелами между тысячами (неразрывными). */
export function formatNumber(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
}

function pct(share: number): string {
  return `${Math.round(share * 100)}%`
}

/** Цена кредита по подписке, ₸: от самой низкой до самой высокой среди платных тарифов (розница ÷ кредиты). */
export function subscriptionCreditRange(publicPrices = false): { min: number; max: number } {
  const prices = PARTNER_PRICING.plans
    .filter((p) => typeof p.credits === 'number' && typeof p.retail === 'number' && p.retail > 0)
    .map((p) => (publicPrices ? publicPrice(p.retail as number) : (p.retail as number)) / (p.credits as number))
  const round2 = (n: number) => Math.round(n * 100) / 100
  return { min: round2(Math.min(...prices)), max: round2(Math.max(...prices)) }
}

/** Числа для подстановки в тексты: `{PRICE_PRO}` и т.п. Тексты не содержат цифр тарифов, только токены. */
export function partnerTokens(): Record<string, string> {
  const P = PARTNER_PRICING
  const referralExample = calcReferral({ solo: 0, pro: 3, team: 0, agency: 0 })
  const resaleExample = calcResale({ solo: 0, pro: 5, team: 0, agency: 0 }, 100)
  const comma = (n: number) => n.toString().replace('.', ',')
  return {
    REFERRAL_PCT: pct(P.REFERRAL_SHARE),
    REFERRAL_FIRST_PCT: pct(P.REFERRAL_FIRST_SHARE),
    DISCOUNT_PCT: pct(P.RESELLER_DISCOUNT),
    REFERRAL_MONTHS: String(P.REFERRAL_MONTHS),
    DEMO_CREDITS: formatNumber(P.DEMO_CREDITS_PER_MONTH),
    PRICE_SOLO: formatTenge(P.retail.solo),
    PRICE_PRO: formatTenge(P.retail.pro),
    PRICE_TEAM: formatTenge(P.retail.team),
    PRICE_AGENCY: formatTenge(P.retail.agency),
    RESELLER_SOLO: formatTenge(resellerPrice('solo')),
    RESELLER_PRO: formatTenge(resellerPrice('pro')),
    RESELLER_TEAM: formatTenge(resellerPrice('team')),
    RESELLER_AGENCY: formatTenge(resellerPrice('agency')),
    CREDIT_RETAIL: `${comma(P.creditPrice.retail)}${NBSP}₸`,
    CREDIT_RESELLER: `${comma(P.creditPrice.reseller)}${NBSP}₸`,
    SUB_CREDIT_RANGE: `${comma(subscriptionCreditRange().min)}–${comma(subscriptionCreditRange().max)}${NBSP}₸`,
    CREDIT_MIN: formatNumber(P.creditMinPack),
    PRO_FIRST_SHARE: formatTenge(roundTo10(P.retail.pro * P.REFERRAL_FIRST_SHARE)),
    PRO_SHARE_MONTH: formatTenge(roundTo10(P.retail.pro * P.REFERRAL_SHARE)),
    ADS_PRO: String(P.plans.find((x) => x.id === 'pro')?.ads100 ?? ''),
    ADS_AGENCY: String(P.plans.find((x) => x.id === 'agency')?.ads100 ?? ''),
    OFFER_CHECK_5: String(P.examples.offerCheck5),
    AUTOPILOT: String(P.examples.autopilot),
    AUTOPILOT_REASONING: String(P.examples.autopilotReasoning),
    AD_TEST_100: formatNumber(P.examples.adTest100),
    AD_TEST_MIN: String(P.examples.adTestMinPeople),
    AD_COST: String(P.examples.adCostPerPerson),
    REASONING_CREDITS: String(P.examples.reasoningCreditsPerAnswer),
    LADDER_CLIENTS: String(P.ladder[P.ladder.length - 1]),
    LADDER_AMOUNT: formatTenge(calcReferral({ solo: 0, pro: P.ladder[P.ladder.length - 1], team: 0, agency: 0 }).perMonth),
    EX_REF_MONTH: formatTenge(referralExample.perMonth),
    EX_REF_YEAR: formatTenge(referralExample.perYear),
    EX_RES_PAY: formatTenge(resaleExample.youPayPerMonth),
    EX_RES_RECEIVE: formatTenge(resaleExample.youReceivePerMonth),
    EX_RES_LEFT: formatTenge(resaleExample.leftPerMonth),
    EX_RES_YEAR: formatTenge(resaleExample.leftPerYear),
  }
}

/** Подставляет `{TOKEN}` в строку из словаря. Неизвестный токен остаётся как есть (видно в тесте). */
export function tpl(text: string, tokens: Record<string, string> = partnerTokens()): string {
  return text.replace(/\{([A-Z0-9_]+)\}/g, (m, key: string) => tokens[key] ?? m)
}
