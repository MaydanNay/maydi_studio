import assert from 'node:assert/strict'
import { test } from 'node:test'
import { plural } from '../src/lib/plural.ts'

test('возраст склоняется по числу', () => {
  const years = (n: number) => `${n} ${plural(n, 'год', 'года', 'лет')}`
  assert.deepEqual([11, 14, 21, 29, 31, 32, 34, 35, 40, 111].map(years), [
    '11 лет', '14 лет', '21 год', '29 лет', '31 год', '32 года', '34 года', '35 лет', '40 лет', '111 лет',
  ])
})
