import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { START } from '../src/core/adapt.ts'
import type { Level } from '../src/core/generate.ts'
import { apply, isClosed, isDone } from '../src/core/rules.ts'
import type { Board, Rules } from '../src/core/rules.ts'
import { answer } from '../src/core/brain.ts'
import { solve } from '../src/core/solver.ts'
import { GOODS, LANGS, PLACES, PLACE_OF, SOURCES } from '../src/data/goods.ts'
import { daily, dateKey } from '../src/data/daily.ts'
import { CHAPTERS, CHAPTER_SIZE, RECIPES } from '../src/data/recipes.ts'
import { GOOD_ART, PLACE_ART } from '../src/ui/art.ts'
import { moves, TEXT } from '../src/ui/i18n.ts'
import { menuHref } from '../src/ui/menu.ts'
import { fresh, givenLang, parse, write } from '../src/ui/store.ts'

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

test('every good has a picture, a fact and a source', () => {
  for (const good of GOODS) {
    assert.ok(GOOD_ART[good.id], good.id)
    assert.ok(good.sources.length > 0 && good.sources.every((id) => id in SOURCES), good.id)
  }
  for (const place of PLACES) assert.ok(PLACE_ART[place.id] && place.sources.length > 0)
})

/** Letters that only one of the languages has: they give away a text that was copied and not translated. */
const FOREIGN = { uk: /[ыэъёa-z]/i, ru: /[іїєґ’]/i, en: /[а-яіїєґё]/i }
/** Keyboard keys are Latin in every language. */
const plain = (text: string) => text.replace(/\{\w+\}|\bEnter\b|\b[UHLR]\b|°C/g, '')

test('every text is there in every language, in its own letters', () => {
  const texts: [string, Readonly<Record<string, string>>][] = [
    ...GOODS.flatMap((good): [string, Record<string, string>][] => [[`${good.id} name`, good.name], [`${good.id} fact`, good.fact]]),
    ...PLACES.flatMap((place): [string, Record<string, string>][] => [[`${place.id} name`, place.name], [`${place.id} to`, place.to], [`${place.id} why`, place.why]]),
    ...CHAPTERS.map((name, i): [string, Record<string, string>] => [`chapter ${i + 1}`, name]),
    ...Object.keys(TEXT.uk).map((key): [string, Record<string, string>] => [key, Object.fromEntries(LANGS.map((lang) => [lang, TEXT[lang][key as keyof typeof TEXT.uk]]))]),
  ]
  assert.ok(texts.length > 150)
  for (const [what, text] of texts) {
    const blanks = (lang: string) => (text[lang]?.match(/\{\w+\}/g) ?? []).sort()
    for (const lang of LANGS) {
      assert.ok((text[lang] ?? '').trim().length > 0, `${what}: no ${lang}`)
      assert.doesNotMatch(plain(text[lang] ?? ''), FOREIGN[lang], `${what}: ${lang}`)
      assert.deepEqual(blanks(lang), blanks('uk'), `${what}: ${lang}`)
    }
  }
})

test('numbers of moves have the right form', () => {
  const forms = (lang: (typeof LANGS)[number]) => [1, 2, 5, 11, 12, 21, 22, 25, 111].map((n) => moves(lang, n)).join(', ')
  assert.equal(forms('uk'), '1 хід, 2 ходи, 5 ходів, 11 ходів, 12 ходів, 21 хід, 22 ходи, 25 ходів, 111 ходів')
  assert.equal(forms('ru'), '1 ход, 2 хода, 5 ходов, 11 ходов, 12 ходов, 21 ход, 22 хода, 25 ходов, 111 ходов')
  assert.equal(forms('en'), '1 move, 2 moves, 5 moves, 11 moves, 12 moves, 21 moves, 22 moves, 25 moves, 111 moves')
})

test('language: the choice of the player, then the link, then the browser', () => {
  assert.equal(givenLang('?lang=ru', 'en-GB'), 'ru')
  assert.equal(givenLang('?lang=xx', 'uk-UA'), 'uk')
  assert.equal(givenLang('', 'de-DE'), 'en')
  assert.ok(!('lang' in JSON.parse(write(fresh()))))
  const picked = parse(write({ ...fresh(), lang: 'ru', langPicked: true }))
  assert.ok(picked?.lang === 'ru' && picked.langPicked)
})

test('both lists of dark colours are equal', () => {
  const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8')
  const colours = (start: string) => css.slice(css.indexOf(start)).split('}')[0]?.match(/--[\w-]+: [^;]+/g)
  assert.ok((colours(":root:not([data-theme='light'])")?.length ?? 0) > 10)
  assert.deepEqual(colours(":root[data-theme='dark']"), colours(":root:not([data-theme='light'])"))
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
  // A crate without its count of bags would turn into NaN at the first move.
  const unbagged = { ...game(0), level: { specs: [{ cap: 4 }], board: [{ goods: [0] }] } }
  assert.equal(parse(JSON.stringify({ v: 1, done: {}, known: {}, game: unbagged }))?.game, null)
  // The number of the level goes into the page: a file from a stranger must not put markup there.
  for (const index of ['<img src=x>', -1, 1.5, {}]) {
    assert.equal(parse(JSON.stringify({ v: 1, done: {}, known: {}, game: { ...game(0), index } }))?.game, null)
  }
  // A save from before the skill number starts in the middle; a broken number does too.
  assert.deepEqual(parse(text)?.skill, START)
  assert.deepEqual(parse(JSON.stringify({ v: 1, done: {}, known: {}, skill: { at: 'x', rated: 1 } }))?.skill, START)
  assert.equal(parse(JSON.stringify({ v: 1, lang: 'ru', done: {}, known: {} }))?.lang, 'ru')
})

test('the way back to all games is there only where the menu serves the game', () => {
  const at = (hostname: string, pathname: string) => menuHref({ hostname, pathname })
  assert.equal(at('games.example', '/komirka/'), '../')
  assert.equal(at('games.example', '/komirka/index.html'), '../')
  for (const alone of ['/', '/index.html', '/komirka', '/play-komirka/', '/a/komirka/', 'srcdoc']) assert.equal(at('games.example', alone), null)
  assert.equal(at('someone.github.io', '/komirka/'), null)
})
