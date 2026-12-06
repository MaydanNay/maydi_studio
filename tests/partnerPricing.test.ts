// node --experimental-strip-types --test tests/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PARTNER_PRICING,
  calcAgency,
  calcFreelancer,
  clampClients,
  clampPricePct,
  formatTenge,
  resellerPrice,
  roundTo10,
  totalClients,
} from '../src/lib/partnerPricing.ts'

const counts = (solo: number, pro: number, agency: number) => ({ solo, pro, agency })

test('партнёрские цены: розница × 0,70', () => {
  assert.equal(resellerPrice('solo'), 10430)
  assert.equal(resellerPrice('pro'), 19530)
  assert.equal(resellerPrice('agency'), 41930)
})

test('фрилансер: 3 клиента Pro → 25 110 ₸ в месяц, 301 320 ₸ за год', () => {
  const r = calcFreelancer(counts(0, 3, 0))
  assert.equal(r.perMonth, 25110)
  assert.equal(r.perYear, 301320)
})

test('фрилансер: после комиссии платёжной системы ≈ доход × 0,97', () => {
  assert.equal(calcFreelancer(counts(0, 3, 0)).afterFeePerMonth, roundTo10(25110 * (1 - PARTNER_PRICING.PAYMENT_FEE)))
})

test('агентство: 5 клиентов Pro по 100%', () => {
  const r = calcAgency(counts(0, 5, 0), 100)
  assert.equal(r.youPayPerMonth, 97650)
  assert.equal(r.youReceivePerMonth, 139500)
  assert.equal(r.leftPerMonth, 41850)
  assert.equal(r.leftPerYear, 502200)
})

test('агентство: цена клиенту ниже или выше розницы меняет остаток', () => {
  assert.equal(calcAgency(counts(0, 5, 0), 80).leftPerMonth, roundTo10(139500 * 0.8 - 97650))
  assert.equal(calcAgency(counts(0, 5, 0), 150).youReceivePerMonth, 209250)
})

test('значения по умолчанию: Solo 2, Pro 1, Agency 0', () => {
  const d = PARTNER_PRICING.defaultClients
  assert.deepEqual({ ...d }, counts(2, 1, 0))
  // 2 × 14 900 + 27 900 = 57 700; 30% = 17 310
  assert.equal(calcFreelancer(d).perMonth, 17310)
})

test('все поля нулевые: сумма клиентов 0 (UI показывает «—»)', () => {
  assert.equal(totalClients(counts(0, 0, 0)), 0)
  assert.equal(calcFreelancer(counts(0, 0, 0)).perMonth, 0)
})

test('формат: пробел между тысячами и знак ₸', () => {
  assert.equal(formatTenge(25110), '25 110 ₸')
  assert.equal(formatTenge(1200000), '1 200 000 ₸')
  assert.equal(formatTenge(0), '0 ₸')
})

test('границы: клиентов 0…99, цена 80…150 шаг 5', () => {
  assert.equal(clampClients(-5), 0)
  assert.equal(clampClients(120), 99)
  assert.equal(clampClients(3.9), 3)
  assert.equal(clampPricePct(70), 80)
  assert.equal(clampPricePct(200), 150)
  assert.equal(clampPricePct(103), 105)
})

test('округление до 10 ₸', () => {
  assert.equal(roundTo10(25114), 25110)
  assert.equal(roundTo10(25115), 25120)
})
