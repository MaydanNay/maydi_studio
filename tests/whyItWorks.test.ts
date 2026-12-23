// node --experimental-strip-types --test tests/whyItWorks.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { whyItWorksRu } from '../src/i18n/whyItWorks.ru.ts'

const EXPECTED_LINES = [
  'Почему это работает',
  'Сверили с живым трафиком',
  'Не теория и не «магическая» цифра. Прогнали реальные креативы, опросы и сайты — и сравнили с тем, что было в рекламе и метрике. Три формата — три отдельные проверки.',
  'Реклама и креативы',
  '1 000+',
  'реальных бизнес-креативов от агентств (пакетами по 10)',
  'Совпадение по кликам с живым трафиком: 75–83% (разброс 17–25% к реальности).',
  'Опросы',
  '100 000+',
  'прогонов на реальных опросах (включая Psycho101)',
  'Общее совпадение 70–80%. По выбору действия — 74%.',
  'Лендинги (бета)',
  '50+',
  'сайтов: блоки отвала и сложные места в тексте',
  'Совпадение с Яндекс Метрикой ~60%. Ещё тестируем и калибруем.',
  'Честно: mimora не обещает точный прогноз продаж. Это пре-тест — отсеять откровенно слабое и найти дыры в воронке до покупки трафика.',
]

test('страница /why-it-works: текст совпадает с источником на 100% дословно и по порядку', () => {
  const actualLines = [
    whyItWorksRu.eyebrow,
    whyItWorksRu.title,
    whyItWorksRu.lead,
    ...whyItWorksRu.cards.flatMap((c) => [c.kicker, c.stat, c.note, c.body]),
    whyItWorksRu.honest,
  ]

  assert.deepEqual(actualLines, EXPECTED_LINES)
})

test('страница /why-it-works: нет запрещённых обещаний и лишнего раздела «Как мы проверяли»', () => {
  const allText = [
    whyItWorksRu.meta.title,
    whyItWorksRu.meta.description,
    whyItWorksRu.eyebrow,
    whyItWorksRu.title,
    whyItWorksRu.lead,
    ...whyItWorksRu.cards.flatMap((c) => [c.kicker, c.stat, c.note, c.body]),
    whyItWorksRu.honest,
  ].join('\n')

  assert.doesNotMatch(allText, /гарантируем/i)
  assert.doesNotMatch(allText, /точно\s+прогнозируем/i)
  assert.doesNotMatch(allText, /Как мы проверяли/i)
})

test('маршрут /why-it-works добавлен в sitemap.xml', () => {
  const sitemap = readFileSync(join(import.meta.dirname, '..', 'public', 'sitemap.xml'), 'utf8')
  assert.match(sitemap, /<loc>https:\/\/mimora\.io\/why-it-works<\/loc>/)
})
