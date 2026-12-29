import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LANGS } from '../src/data/goods.ts'
import { say } from '../src/ui/i18n.ts'
import { arrowTo } from '../src/ui/keys.ts'

test('an arrow enters the board when no crate has the focus yet', () => {
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) assert.equal(arrowTo(key, null, 4, 8), 0)
})

test('arrows move between the crates and stop at the edge', () => {
  assert.equal(arrowTo('ArrowRight', 0, 4, 8), 1)
  assert.equal(arrowTo('ArrowDown', 1, 4, 8), 5)
  assert.equal(arrowTo('ArrowUp', 5, 4, 8), 1)
  assert.equal(arrowTo('ArrowLeft', 0, 4, 8), 0)
  assert.equal(arrowTo('ArrowRight', 7, 4, 8), 7)
  assert.equal(arrowTo('Enter', 0, 4, 8), null)
})

test('what was put down is said with its crate, in every language', () => {
  for (const lang of LANGS) {
    const words = say(lang, 'put', { crate: 'X 3', goods: 'Y' })
    assert.ok(words.startsWith('X 3') && words.includes('Y'))
    assert.notEqual(words, say(lang, 'picked', { goods: 'Y' }))
  }
})
