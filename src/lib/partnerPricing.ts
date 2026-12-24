/**
 * Единственное место, где живут цифры партнёрской программы.
 * Верстка и тексты берут значения отсюда (см. src/i18n/partners.ru.ts: плейсхолдеры подставляются из этого объекта).
 *
 * Две модели: промокод (скидка 1…DISCOUNT от цены на сайте; заработок — процент от чистой оплаты, как в кабинете)
 * и перепродажа для ТОО (закупка retail × (1 − RESELLER_DISCOUNT)). Ссылка /r с фиксированными % — снята.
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
  /** CRM и команда бренда входят в тариф: сколько в ней людей вместе с владельцем (как DEFAULT_MEMBER_LIMITS в Labs). */
  teamSeats?: number | 'contract'
}

export const PARTNER_PRICING = {
  /** Розничные цены в месяц, ₸. */
  retail: { solo: 14900, pro: 27900, team: 44900, agency: 79900 } as Record<PartnerPlanId, number>,
  /** Наценка публичных цен на главной (у партнёров клиенты покупают дешевле): × (1 + наценка), округление до 100 ₸. */
  PUBLIC_MARKUP: 0.3,
  /** Скидка при оплате за год. */
  ANNUAL_DISCOUNT: 0.2,
  /**
   * Скидка закупки при перепродаже: партнёр платит retail × (1 − скидка).
   * Считается от розничной сетки (retail), не от публичной цены на сайте (retail × (1 + PUBLIC_MARKUP)).
   * Верхняя граница скидки промокода клиенту — та же доля (из заработка партнёра).
   */
  RESELLER_DISCOUNT: 0.3,
  /** Скидка промокода клиенту, %: минимум / максимум (= RESELLER_DISCOUNT×100) / шаг / по умолчанию в калькуляторе. */
  PROMO_DISCOUNT_MIN: 1,
  PROMO_DISCOUNT_MAX: 30,
  PROMO_DISCOUNT_STEP: 1,
  PROMO_DISCOUNT_DEFAULT: 10,
  /** Вычеты из оплаты клиента до начисления — как в кабинете: НДС входит в цену, эквайринг берётся от суммы. */
  deductions: { vatPct: 16, acquiringPct: 3 },
  /**
   * Ставки базового тира, % от чистой оплаты: первый платёж; далее до midMonths месяцев; после.
   * Ставки тиров настраиваются в кабинете, сайт их не читает: меняете базовый тир — поправьте здесь.
   */
  commission: { firstPct: 50, midPct: 30, afterPct: 10, midMonths: 12 },
  /** Докупка кредитов вне тарифа, ₸ за кредит: розница и для партнёров. По подписке кредит дешевле (см. subscriptionCreditRange). */
  creditPrice: { retail: 5, reseller: 3 },
  creditMinPack: 5000,
  /** Демо-кредиты партнёру в месяц. */
  DEMO_CREDITS_PER_MONTH: 3000,
  /** Индивидуальный тариф: от скольки кредитов и от какой цены, ₸/мес. */
  custom: { minCredits: 600000, minPrice: 500000 },
  /** Что влезает в кредиты (для таблицы «Тарифы» и примеров). null = «нельзя», 'contract' = по договору. */
  plans: [
    { id: 'free', audience: 'people', credits: 1000, retail: 0, maxPeople: 5, rounds5: 200, rounds10: null, ads100: 1 },
    { id: 'solo', audience: 'people', credits: 15000, retail: 14900, maxPeople: 15, rounds5: 3000, rounds10: 1500, ads100: 15 },
    { id: 'pro', audience: 'people', credits: 30000, retail: 27900, maxPeople: 20, rounds5: 6000, rounds10: 3000, ads100: 30 },
    { id: 'team', audience: 'business', credits: 50000, retail: 44900, maxPeople: 30, rounds5: 10000, rounds10: 5000, ads100: 50, teamSeats: 25 },
    { id: 'agency', audience: 'business', credits: 100000, retail: 79900, maxPeople: 50, rounds5: 20000, rounds10: 10000, ads100: 100, teamSeats: 50 },
    { id: 'custom', audience: 'business', credits: 'custom', retail: 'custom', maxPeople: 'contract', rounds5: 'contract', rounds10: 'contract', ads100: 'contract', teamSeats: 'contract' },
  ] as ReadonlyArray<PartnerPlanRow>,
  /** Ориентиры стоимости запусков, кредиты. */
  examples: { offerCheck5: 15, autopilot: 262, autopilotReasoning: 512, adTest100: 1000, adTestMinPeople: 100, adCostPerPerson: 10, reasoningCreditsPerAnswer: 2 },
  /** Ступени «соберите N клиентов» (клиенты на Pro). Центральная (50) выделена. */
  ladder: [15, 50, 100] as const,
  /** Лимит мест на пилот партнёрской программы (занято / всего). */
  pilotSlots: { taken: 4, total: 30 },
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

/** Публичная цена плана на главной: { price, compareAt: null }. */
export function planPublicDisplay(
  _planId: PartnerPlanRow['id'],
  retail: number,
  billing: 'month' | 'year' = 'month',
): { price: number; compareAt: number | null } {
  const calc = billing === 'year' ? annualMonthlyPrice : publicPrice
  return { price: calc(retail), compareAt: null }
}

/**
 * Цена клиента у партнёра: розница; зачёркнута — публичная цена с главной
 * (чтобы было видно выгоду покупки у партнёра).
 */
export function planPartnerClientDisplay(retail: number): { price: number; compareAt: number | null } {
  if (retail <= 0) return { price: retail, compareAt: null }
  return { price: retail, compareAt: publicPrice(retail) }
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

export type PromoResult = {
  /** Цена клиента: publicPrice(R) × (1 − скидка/100), округление до 1 ₸. */
  clientPrice: number
  /** НДС и эквайринг с этой оплаты. */
  deductions: number
  /** Вознаграждение с первой оплаты. */
  earnFirst: number
  /** Вознаграждение в месяц со 2-го по commission.midMonths-й. */
  earnMid: number
  /** Вознаграждение в месяц после commission.midMonths. */
  earnAfter: number
  /** Сумма за первые 12 месяцев, если клиент платит каждый месяц. */
  earnFirstYear: number
}

/** Чистая оплата: сумма минус НДС (внутри суммы) и эквайринг, оба вычета округляются вниз. */
export function netAmount(gross: number): number {
  const { vatPct, acquiringPct } = PARTNER_PRICING.deductions
  return gross - Math.floor((gross * vatPct) / (100 + vatPct)) - Math.floor((gross * acquiringPct) / 100)
}

/** Один клиент на тарифе: начисления считаются с каждой оплаты отдельно, с округлением вниз. */
function promoForPlan(retail: number, discountPct: number): PromoResult {
  const { firstPct, midPct, afterPct, midMonths } = PARTNER_PRICING.commission
  const clientPrice = Math.round((publicPrice(retail) * (100 - discountPct)) / 100)
  const net = netAmount(clientPrice)
  const share = (pct: number) => Math.floor((net * pct) / 100)
  const earnFirst = share(firstPct)
  const earnMid = share(midPct)
  const earnAfter = share(afterPct)
  const midPayments = Math.max(0, Math.min(midMonths, 12) - 1)
  return {
    clientPrice,
    deductions: clientPrice - net,
    earnFirst,
    earnMid,
    earnAfter,
    earnFirstYear: earnFirst + earnMid * midPayments + earnAfter * (11 - midPayments),
  }
}

function promoSum(counts: ClientCounts, discountPct: number): PromoResult {
  const total: PromoResult = { clientPrice: 0, deductions: 0, earnFirst: 0, earnMid: 0, earnAfter: 0, earnFirstYear: 0 }
  for (const id of PLAN_IDS) {
    const one = promoForPlan(PARTNER_PRICING.retail[id], discountPct)
    for (const key of Object.keys(total) as (keyof PromoResult)[]) total[key] += one[key] * counts[id]
  }
  return total
}

/** Промокод: скидка % от цены на сайте (не от розничной сетки R), заработок — по ставкам тира. */
export function calcPromo(counts: ClientCounts, discountPct: number): PromoResult {
  return promoSum(counts, clampPromoDiscount(discountPct))
}

/** Ориентир по одному клиенту тарифа при скидке 0%. */
export function promoEarnAtZeroDiscount(retail: number): PromoResult {
  return promoForPlan(retail, 0)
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

export function clampPromoDiscount(value: number): number {
  const { PROMO_DISCOUNT_MIN: min, PROMO_DISCOUNT_MAX: max, PROMO_DISCOUNT_STEP: step } = PARTNER_PRICING
  if (!Number.isFinite(value)) return PARTNER_PRICING.PROMO_DISCOUNT_DEFAULT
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
  const resaleExample = calcResale({ solo: 0, pro: 5, team: 0, agency: 0 }, 100)
  const comma = (n: number) => n.toString().replace('.', ',')
  return {
    DISCOUNT_PCT: pct(P.RESELLER_DISCOUNT),
    PROMO_MIN_PCT: String(P.PROMO_DISCOUNT_MIN),
    PROMO_MAX_PCT: String(P.PROMO_DISCOUNT_MAX),
    RATE_FIRST: `${P.commission.firstPct}%`,
    RATE_MID: `${P.commission.midPct}%`,
    RATE_AFTER: `${P.commission.afterPct}%`,
    MID_MONTHS: String(P.commission.midMonths),
    AFTER_FROM_MONTH: String(P.commission.midMonths + 1),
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
    LADDER_FIRST: String(P.ladder[0]),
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
