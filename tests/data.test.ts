import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Level } from '../src/core/generate.ts'
import { apply, isClosed, isDone } from '../src/core/rules.ts'
import type { Board, Rules } from '../src/core/rules.ts'
import { answer } from '../src/core/brain.ts'
import { solve } from '../src/core/solver.ts'
import { GOODS, PLACES, PLACE_OF, SOURCES } from '../src/data/goods.ts'
import { daily, dateKey } from '../src/data/daily.ts'
import { CHAPTERS, CHAPTER_SIZE, ENDLESS, RECIPES } from '../src/data/recipes.ts'
import { GOOD_ART, PLACE_ART } from '../src/ui/art.ts'
import { parse } from '../src/ui/store.ts'

const levels = JSON.parse(readFileSync(new URL('../src/data/levels.json', import.meta.url), 'utf8')) as Level[]
const rulesOf = (level: Level): Rules => ({ specs: level.specs, placeOf: PLACE_OF })

test('there is a level for every recipe', () => {
  assert.equal(levels.length, RECIPES.length)
  assert.equal(levels.length, CHAPTERS.length * CHAPTER_SIZE)
})

for (const [index, level] of levels.entries()) {
  test(`level ${index + 1} can be put away, in the moves it promises`, () => {
    const rules = rulesOf(level)
    const way = solve(rules, level.board, 200_000, level.shortest ? 1 : 3)
    assert.equal(way.kind, 'solved')
    assert.equal(way.moves.length, level.par)
    let board: Board = level.board
    for (const move of way.moves) {
      const next = apply(rules, board, move)
      assert.notEqual(next, board)
      board = next
    }
    assert.ok(isDone(rules, board))
    assert.ok(!level.board.some((_, crate) => isClosed(rules, level.board, crate)))
  })
}

/** How many careless games one win takes, in doublings: 0 is a walk, 4 is one win in sixteen. */
const knots = (level: Level) => Math.log2(1 / level.ease)

test('difficulty climbs without a jump, and a rest follows every peak', () => {
  for (const [index, level] of levels.entries()) {
    const before = levels[index - 1]
    if (before !== undefined) assert.ok(knots(level) - knots(before) <= 2.1, `level ${index + 1} jumps`)
    const at = index % CHAPTER_SIZE
    const chapter = levels.slice(index - at, index - at + CHAPTER_SIZE)
    if (at === CHAPTER_SIZE - 2) assert.equal(knots(level), Math.max(...chapter.map(knots)), `level ${index + 1} is the peak`)
    if (at === CHAPTER_SIZE - 1) assert.ok(level.ease >= 0.7, `level ${index + 1} is a rest`)
  }
})

test('the hint leads from the start of a hard level to its end', () => {
  const level = levels[40]
  assert.ok(level)
  const rules = rulesOf(level)
  const past: Board[] = [level.board]
  for (let step = 0; step < 60 && !isDone(rules, past.at(-1)!); step += 1) {
    const reply = answer({ ask: 'way', rules, past })
    assert.ok(reply.kind === 'way' && reply.back === 0)
    past.push(apply(rules, past.at(-1)!, reply.move))
  }
  assert.ok(isDone(rules, past.at(-1)!))
})

test('endless levels of every ease are made and solvable', () => {
  for (const { recipes } of ENDLESS) {
    for (const [i, recipe] of recipes.entries()) {
      const reply = answer({ ask: 'level', recipe, placeOf: PLACE_OF, seed: 900 + i })
      assert.ok(reply.kind === 'level')
      assert.equal(solve(rulesOf(reply.level), reply.level.board, 100_000, 3).kind, 'solved')
    }
  }
})

test('400 days of shopping: solvable, repeatable, with the good of the day in it', () => {
  const facts = new Set<number>()
  let slowest = 0
  for (let i = 0; i < 400; i += 1) {
    const date = new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10)
    const { recipe, seed, good } = daily(date)
    const began = performance.now()
    const reply = answer({ ask: 'level', recipe, placeOf: PLACE_OF, seed })
    slowest = Math.max(slowest, performance.now() - began)
    assert.ok(reply.kind === 'level', date)
    const rules = rulesOf(reply.level)
    let board = reply.level.board
    for (const move of solve(rules, board, 100_000, 3).moves) board = apply(rules, board, move)
    assert.ok(isDone(rules, board), date)
    assert.ok(reply.level.board.some((crate) => crate.goods.includes(good)), date)
    if (i % 40 === 0) assert.deepEqual(answer({ ask: 'level', recipe, placeOf: PLACE_OF, seed }), reply)
    if (i < GOODS.length) facts.add(good)
  }
  assert.equal(facts.size, GOODS.length)
  console.log(`slowest day: ${Math.round(slowest)} ms`)
  assert.equal(dateKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05')
})

test('every good has a picture, two languages, a fact and a source', () => {
  for (const good of GOODS) {
    assert.ok(GOOD_ART[good.id], good.id)
    assert.ok(good.sources.length > 0 && good.sources.every((id) => id in SOURCES), good.id)
    for (const text of [good.name, good.fact, PLACES[PLACE_OF[GOODS.indexOf(good)]!]!.to]) assert.ok(text.uk.length > 0 && text.en.length > 0)
    assert.match(good.fact.uk, /[іїєґа-я]/)
  }
  for (const place of PLACES) assert.ok(PLACE_ART[place.id] && place.sources.length > 0)
})

test('the facts page is up to date', async () => {
  const { page } = await import('../scripts/facts.ts')
  assert.equal(readFileSync(new URL('../docs/FACTS.md', import.meta.url), 'utf8'), page())
})

test('a damaged save is refused, a good one is kept', () => {
  assert.equal(parse('no'), null)
  assert.equal(parse('{"v":1,"done":[],"known":{}}'), null)
  const text = JSON.stringify({ v: 1, lang: 'uk', done: { 0: 6 }, known: {}, game: { log: 'x' } })
  assert.equal(parse(text)?.done['0'], 6)
  assert.equal(parse(text)?.game, null)
  const game = (kind: number) => ({ index: 0, endless: null, level: { specs: [{ cap: 4 }], board: [{ goods: [kind], wrapped: 0 }] }, log: [], unlabelled: [] })
  const withGame = (kind: number) => parse(JSON.stringify({ v: 1, done: {}, known: {}, game: game(kind) }))
  assert.ok(withGame(0)?.game)
  assert.equal(withGame(999)?.game, null)
})
