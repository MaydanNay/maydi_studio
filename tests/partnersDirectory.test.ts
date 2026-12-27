// node --experimental-strip-types --test tests/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { DIRECTORY_PARTNERS } from '../src/data/partnersDirectory.ts'

test('партнёры: уникальные id, у каждого есть имя, файлы аватарок существуют', () => {
  const ids = new Set<string>()
  for (const p of DIRECTORY_PARTNERS) {
    assert.ok(p.name.trim().length > 0)
    assert.ok(!ids.has(p.id), `повтор id ${p.id}`)
    ids.add(p.id)
    if (p.avatar) assert.ok(existsSync(join(import.meta.dirname, '..', 'public', p.avatar)), `нет файла ${p.avatar}`)
  }
  assert.deepEqual(
    DIRECTORY_PARTNERS.map((p) => p.name),
    ['Cool Traffic', 'Origanima Studio', 'ShuStudio'],
  )
})
