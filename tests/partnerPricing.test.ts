// node --experimental-strip-types --test tests/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PARTNER_PRICING,
  PLAN_IDS,
  adTestsFor,
  publicPrice,
  planPartnerClientDisplay,
  planPublicDisplay,
  calcResale,
  calcPromo,
  clampClients,
  clampPricePct,
  clampPromoDiscount,
  formatTenge,
  promoEarnAtZeroDiscount,
  netAmount,
  resellerPrice,
  roundTo10,
  totalClients,
} from '../src/lib/partnerPricing.ts'

const counts = (solo: number, pro: number, agency: number, team = 0) => ({ solo, pro, team, agency })

test('партнёрские цены: розница × 0,70', () => {
  assert.equal(resellerPrice('solo'), 10430)
  assert.equal(resellerPrice('pro'), 19530)
  assert.equal(resellerPrice('team'), 31430)
  assert.equal(resellerPrice('agency'), 55930)
})

// Эталон — начисления кабинета партнёра (core_hub): НДС 0 (ТОО не плательщик) и эквайринг 3%, ставки 50/30/30.
test('якорный: Solo без скидки → 9 409 / 5 645 / 5 645, за первый год 71 504', () => {
  assert.equal(publicPrice(PARTNER_PRICING.retail.solo), 19400)
  assert.equal(netAmount(19400), 18818)
  const r = promoEarnAtZeroDiscount(PARTNER_PRICING.retail.solo)
  assert.equal(r.earnFirst, 9409)
  assert.equal(r.earnMid, 5645)
  assert.equal(r.earnAfter, 5645)
  assert.equal(r.earnFirstYear, 71504)
  assert.equal(r.deductions, 19400 - 18818)
})

test('Solo со скидкой 10% → 8 468 / 5 081 / 5 081', () => {
  const r = calcPromo(counts(1, 0, 0), 10)
  assert.equal(r.clientPrice, 17460)
  assert.equal(r.earnFirst, 8468)
  assert.equal(r.earnMid, 5081)
  assert.equal(r.earnAfter, 5081)
})

test('несколько клиентов: начисления считаются по каждой оплате и складываются', () => {
  const solo = calcPromo(counts(1, 0, 0), 10)
  const pro = calcPromo(counts(0, 1, 0), 10)
  const sum = calcPromo(counts(2, 3, 0), 10)
  for (const key of ['clientPrice', 'deductions', 'earnFirst', 'earnMid', 'earnAfter', 'earnFirstYear'] as const) {
    assert.equal(sum[key], solo[key] * 2 + pro[key] * 3, key)
  }
})

test('большая скидка уменьшает заработок, но не обнуляет его', () => {
  for (const id of PLAN_IDS) {
    const one = { solo: 0, pro: 0, team: 0, agency: 0, [id]: 1 }
    assert.ok(calcPromo(one, 30).earnMid < calcPromo(one, 1).earnMid, id)
    assert.ok(calcPromo(one, 30).earnAfter > 0, id)
  }
})

test('перепродажа: 1 Team и 1 Agency по 100%', () => {
  const r = calcResale(counts(0, 0, 1, 1), 100)
  assert.equal(r.youPayPerMonth, 31430 + 55930)
  assert.equal(r.youReceivePerMonth, 44900 + 79900)
})

test('сетка: кредиты и ₸ за кредит убывают с ростом тарифа', () => {
  const rows = PARTNER_PRICING.plans.filter((p) => typeof p.credits === 'number' && typeof p.retail === 'number' && p.retail > 0)
  let prev = Infinity
  for (const p of rows) {
    const perCredit = (p.retail as number) / (p.credits as number)
    assert.ok(perCredit < prev, p.id)
    prev = perCredit
  }
})

test('перепродажа: 5 клиентов Pro по 100%', () => {
  const r = calcResale(counts(0, 5, 0), 100)
  assert.equal(r.youPayPerMonth, 97650)
  assert.equal(r.youReceivePerMonth, 139500)
  assert.equal(r.leftPerMonth, 41850)
  assert.equal(r.leftPerYear, 502200)
})

test('перепродажа: цена клиенту ниже или выше розницы меняет остаток', () => {
  assert.equal(calcResale(counts(0, 5, 0), 80).leftPerMonth, roundTo10(139500 * 0.8 - 97650))
  assert.equal(calcResale(counts(0, 5, 0), 150).youReceivePerMonth, 209250)
})

test('значения по умолчанию: Solo 2, Pro 1, Agency 0', () => {
  const d = PARTNER_PRICING.defaultClients
  assert.deepEqual({ ...d }, counts(2, 1, 0))
  assert.equal(d.team, 0)
})

test('все поля нулевые: сумма клиентов 0 (UI показывает «—»)', () => {
  assert.equal(totalClients(counts(0, 0, 0)), 0)
  assert.equal(calcPromo(counts(0, 0, 0), 10).earnFirst, 0)
})

test('формат: пробел между тысячами и знак ₸', () => {
  assert.equal(formatTenge(25110), '25 110 ₸')
  assert.equal(formatTenge(1200000), '1 200 000 ₸')
  assert.equal(formatTenge(0), '0 ₸')
})

test('границы: клиентов 0…99, цена 80…150 шаг 5, скидка промо 1…30', () => {
  assert.equal(clampClients(-5), 0)
  assert.equal(clampClients(120), 99)
  assert.equal(clampClients(3.9), 3)
  assert.equal(clampPricePct(70), 80)
  assert.equal(clampPricePct(200), 150)
  assert.equal(clampPricePct(103), 105)
  assert.equal(clampPromoDiscount(0), 1)
  assert.equal(clampPromoDiscount(50), 30)
  assert.equal(clampPromoDiscount(10.4), 10)
})

test('округление до 10 ₸', () => {
  assert.equal(roundTo10(25114), 25110)
  assert.equal(roundTo10(25115), 25120)
})

test('режим из адреса: по умолчанию промокод (id=referral), #resale и старый #agency — перепродажа', async () => {
  const { readModeFromHash } = await import('../src/components/partners/usePartnerMode.ts')
  assert.equal(readModeFromHash(''), 'referral')
  assert.equal(readModeFromHash('#resale'), 'resale')
  assert.equal(readModeFromHash('#agency'), 'resale')
  assert.equal(readModeFromHash('#partner-apply'), 'referral')
})

test('публичные цены на главной: +30% и округление до сотен; у партнёров розница прежняя', () => {
  assert.equal(publicPrice(PARTNER_PRICING.retail.solo), 19400)
  assert.equal(publicPrice(PARTNER_PRICING.retail.pro), 36300)
  assert.equal(publicPrice(PARTNER_PRICING.retail.team), 58400)
  assert.equal(publicPrice(PARTNER_PRICING.retail.agency), 103900)
  assert.equal(publicPrice(0), 0)
  assert.equal(resellerPrice('pro'), 19530)
})

test('тесты рекламы на 10 и 100 людей по кредитам тарифа', () => {
  const byId = Object.fromEntries(PARTNER_PRICING.plans.map((p) => [p.id, p]))
  assert.equal(adTestsFor(byId.solo.credits as number, 10), 150)
  assert.equal(adTestsFor(byId.solo.credits as number, 100), 15)
  assert.equal(adTestsFor(byId.agency.credits as number, 10), 1000)
  for (const p of PARTNER_PRICING.plans) {
    if (typeof p.credits === 'number' && typeof p.ads100 === 'number') {
      assert.equal(adTestsFor(p.credits, 100), p.ads100, p.id)
    }
  }
})

test('доля при розничной цене = розница минус партнёрская цена = RESELLER_DISCOUNT', () => {
  for (const id of ['solo', 'pro', 'team', 'agency'] as const) {
    const share = PARTNER_PRICING.retail[id] - resellerPrice(id)
    assert.equal(share, roundTo10(PARTNER_PRICING.retail[id] * PARTNER_PRICING.RESELLER_DISCOUNT), id)
  }
})

test('публичная цена Solo на главной: 19 400 без акции', () => {
  const d = planPublicDisplay('solo', PARTNER_PRICING.retail.solo)
  assert.equal(d.price, 19400)
  assert.equal(d.compareAt, null)
  const y = planPublicDisplay('solo', PARTNER_PRICING.retail.solo, 'year')
  assert.equal(y.price, 15500)
  assert.equal(y.compareAt, null)
})

test('у партнёра цена клиента = розница, зачёркнута публичная с главной', () => {
  const solo = planPartnerClientDisplay(PARTNER_PRICING.retail.solo)
  assert.equal(solo.price, 14900)
  assert.equal(solo.compareAt, 19400)
  const pro = planPartnerClientDisplay(PARTNER_PRICING.retail.pro)
  assert.equal(pro.price, 27900)
  assert.equal(pro.compareAt, 36300)
  assert.equal(planPartnerClientDisplay(0).compareAt, null)
})

test('CRM и команда: с Team, на тарифах для частных лиц не обещаем', async () => {
  const seats = Object.fromEntries(PARTNER_PRICING.plans.map((p) => [p.id, p.teamSeats]))
  assert.deepEqual(seats, { free: undefined, solo: undefined, pro: undefined, team: 25, agency: 50, custom: 'contract' })
  const { renderPricingMarkdown, renderLlmsPricingSection } = await import('../src/lib/agentFacts.ts')
  for (const text of [renderPricingMarkdown(), renderLlmsPricingSection()]) {
    assert.match(text, /Team до 25 человек, Agency до 50 человек/)
  }
})
