// node --experimental-strip-types --test tests/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { partnersRu } from '../src/i18n/partners.ru.ts'
import { pricingRu } from '../src/i18n/pricing.ru.ts'
import { PARTNER_PRICING, partnerTokens, resellerPrice, tpl } from '../src/lib/partnerPricing.ts'

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out))
  return out
}

test('все токены {X} в словаре известны (после tpl не остаётся фигурных скобок)', () => {
  const tokens = partnerTokens()
  for (const s of [...strings(partnersRu), ...strings(pricingRu)]) {
    const resolved = tpl(s, tokens).replace('{VALUE}', '') // {VALUE} подставляет калькулятор
    assert.ok(!/\{[A-Z0-9_]+\}/.test(resolved), `неразрешённый токен в: ${s}`)
  }
})

test('тексты из ТЗ получаются из PARTNER_PRICING', () => {
  const t = partnerTokens()
  assert.equal(PARTNER_PRICING.DEMO_CREDITS_PER_MONTH, 3000)
  assert.equal(t.DEMO_CREDITS, '3 000')
  assert.equal(t.DISCOUNT_PCT, '30%')
  assert.equal(t.PROMO_MIN_PCT, '1')
  assert.equal(t.RATE_FIRST, '50%')
  assert.equal(t.RATE_MID, '30%')
  assert.equal(t.RATE_AFTER, '30%')
  assert.equal(t.MID_MONTHS, '12')
  assert.equal(t.AFTER_FROM_MONTH, '13')
  assert.equal(t.PRICE_PRO, '27 900 ₸')
  assert.equal(t.RESELLER_PRO, '19 530 ₸')
  assert.equal(t.EX_RES_LEFT, '41 850 ₸')
  assert.equal(t.CREDIT_RESELLER, '3 ₸')
  assert.equal(t.SUB_CREDIT_RANGE, '0,8–0,99 ₸')
  assert.equal(t.CREDIT_RETAIL, '5 ₸')
  assert.match(tpl(partnersRu.faq.items[1].a), /10 430 ₸/)
  assert.equal(PARTNER_PRICING.PROMO_DISCOUNT_MAX, Math.round(PARTNER_PRICING.RESELLER_DISCOUNT * 100))
})

test('мелкий шрифт внизу страницы и вопрос для главной — как в ТЗ', () => {
  assert.equal(
    partnersRu.fine,
    'Условия пилота, не оферта. Выплаты считаются от чистой оплаты клиента. mimora даёт ориентир по синтетической аудитории, а не прогноз продаж.',
  )
  assert.equal(partnersRu.home.faqQ, 'Есть ли партнёрская программа?')
  assert.match(tpl(partnersRu.home.faqA), /mimora\.io\/partners\.$/)
})

test('в вёрстке и тексте нет зашитых цифр тарифов: только PARTNER_PRICING', () => {
  const root = join(import.meta.dirname, '..', 'src')
  const files = [
    join(root, 'i18n', 'partners.ru.ts'),
    join(root, 'i18n', 'pricing.ru.ts'),
    join(root, 'components', 'PricingSection.tsx'),
    join(root, 'v2', 'V2Partners.tsx'),
    join(root, 'v2', 'PartnerCalculator.tsx'),
    ...readdirSync(join(root, 'components', 'partners'))
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => join(root, 'components', 'partners', f)),
  ]
  const forbidden: string[] = []
  const P = PARTNER_PRICING
  for (const price of Object.values(P.retail)) forbidden.push(String(price), String(price).replace(/(\d)(\d{3})$/, '$1 $2'))
  for (const id of ['solo', 'pro', 'agency'] as const) {
    const r = resellerPrice(id)
    forbidden.push(String(r), String(r).replace(/(\d)(\d{3})$/, '$1 $2'))
  }
  for (const plan of P.plans) {
    for (const v of [plan.credits, plan.maxPeople, plan.rounds5, plan.rounds10, plan.ads100]) {
      if (typeof v === 'number' && v >= 1000) forbidden.push(String(v), String(v).replace(/(\d+)(\d{3})$/, '$1 $2'))
    }
  }
  // Демо-кредиты только через {DEMO_CREDITS}; старое 2000 тоже не должно торчать в тексте.
  for (const n of [P.DEMO_CREDITS_PER_MONTH, 2000]) {
    forbidden.push(String(n), String(n).replace(/(\d+)(\d{3})$/, '$1 $2'), String(n).replace(/(\d+)(\d{3})$/, `$1\u00a0$2`))
  }
  for (const f of files) {
    // maxLength поля формы (лимит символов) к тарифам не относится.
    const text = readFileSync(f, 'utf8').replace(/maxLength=\{\d+\}/g, '')
    for (const bad of forbidden) {
      assert.ok(!text.includes(bad), `${f}: зашитое значение «${bad}»`)
    }
    assert.ok(!/30%|(?<![\d,])[35]\s₸/.test(text), `${f}: зашитая ставка или цена кредита`)
  }
})

test('возражения: 61 пункт (52 бизнес + 9 партнёры), без запрещённых фраз и без «Что предложить дальше» в 43,44,48–51', () => {
  const items = partnersRu.objections.items
  assert.equal(items.length, 61)
  assert.equal(items.filter((x) => x.section === 'business').length, 52)
  assert.equal(items.filter((x) => x.section === 'partners').length, 9)

  const expectedNumbers = ['01', '01а', ...Array.from({ length: 59 }, (_, i) => String(i + 2).padStart(2, '0'))]
  assert.deepEqual(
    items.map((x) => x.n),
    expectedNumbers,
  )

  const legalNoStep = new Set(['43', '44', '48', '49', '50', '51'])
  const forbiddenPatterns = [/гарантируем/i, /точно\s+прогнозируем/i, /\[/, /Признать:|Уточнить:/i]

  for (const item of items) {
    if (legalNoStep.has(item.n)) {
      assert.equal(item.step, undefined, `Пункт ${item.n} не должен содержать «Что предложить дальше»`)
      assert.equal(item.plain, true, `Пункт ${item.n} должен отображаться обычным текстом (plain: true)`)
      assert.ok(item.tag && /(юридический|платёжный)/.test(item.tag), `Пункт ${item.n} должен иметь пометку`)
    } else {
      assert.ok(typeof item.step === 'string' && item.step.trim().length > 0, `Пункт ${item.n} должен содержать «Шаг»`)
      assert.ok(!item.plain, `Пункт ${item.n} не должен быть plain`)
    }
    const combined = `${item.q} ${item.tag ?? ''} ${tpl(item.a)} ${item.step ? tpl(item.step) : ''}`
    for (const re of forbiddenPatterns) {
      assert.ok(!re.test(combined), `Пункт ${item.n} содержит запрещённый фрагмент ${re}: ${combined}`)
    }
  }
})
