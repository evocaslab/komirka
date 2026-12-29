import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aim, due, knots, learn, onOwn, START } from '../src/core/adapt.ts'
import { answer } from '../src/core/brain.ts'
import { seeded } from '../src/core/rng.ts'
import { solve } from '../src/core/solver.ts'
import { endless } from '../src/data/endless.ts'
import { GOODS, PLACE_OF } from '../src/data/goods.ts'
import { mean, PLAYERS, run, share } from './players.ts'

test('help lowers the number, a level on one\'s own raises it, a walk says little', () => {
  assert.ok(learn(START, 2, true).at > START.at && learn(START, 2, false).at < START.at)
  assert.ok(learn({ at: 5, rated: 30 }, 0, true).at - 5 < 0.05)
  assert.ok(onOwn({ undos: 3, hints: 0, restarts: 0 }) && !onOwn({ undos: 4, hints: 0, restarts: 0 }))
  assert.ok(!onOwn({ undos: 0, hints: 1, restarts: 0 }) && !onOwn({ undos: 0, hints: 0, restarts: 1 }))
  let skill = START
  for (let i = 0; i < 200; i += 1) skill = learn(skill, 5, true)
  assert.ok(skill.at <= 9)
})

test('calm is easier than adaptive, hard is harder, and a level after trouble is gentler', () => {
  const skill = { at: 4, rated: 10 }
  assert.ok(aim(skill, 'calm', false) < aim(skill, 'adaptive', false) && aim(skill, 'adaptive', false) < aim(skill, 'hard', false))
  for (const pace of ['calm', 'adaptive', 'hard'] as const) assert.ok(aim(skill, pace, true) < aim(skill, pace, false))
})

test('endless levels can be made and put away over the whole range', () => {
  for (let target = 0; target <= 5.5; target += 0.5) {
    const reply = answer({ ask: 'level', recipe: endless(target, () => ({ right: 0, ago: 1 }), seeded(target * 10)), placeOf: PLACE_OF, seed: 900 + target * 1000 })
    assert.ok(reply.kind === 'level')
    assert.equal(solve({ specs: reply.level.specs, placeOf: PLACE_OF }, reply.level.board, 100_000, 3).kind, 'solved')
    assert.ok(Math.abs(knots(reply.level.ease) - target) < 1.6, `${target}: ${knots(reply.level.ease)}`)
  }
})

test('a food that is mixed up comes back sooner than one that is known', () => {
  assert.ok(due({ right: 0, ago: 1 }) >= 1 && due({ right: 5, ago: 31 }) < 1)
  const rng = seeded(5)
  // Every third food is always mixed up, the others are always put right.
  const weak = (kind: number) => kind % 3 === 0
  const right = GOODS.map(() => 0)
  const seen = new Map<number, number>()
  const times = GOODS.map(() => 0)
  for (let level = 0; level < 150; level += 1) {
    const recipe = endless(2, (kind) => ({ right: right[kind] ?? 0, ago: seen.has(kind) ? level - (seen.get(kind) ?? 0) : null }), rng)
    for (const kind of recipe.places.flatMap((place) => place.kinds)) {
      if (level >= 50) times[kind] = (times[kind] ?? 0) + 1
      right[kind] = weak(kind) ? 0 : (right[kind] ?? 0) + 1
      seen.set(kind, level)
    }
  }
  const often = (wanted: boolean) => mean(times.filter((_, kind) => weak(kind) === wanted))
  assert.ok(Math.min(...times) > 0, 'a known food still comes now and then')
  assert.ok(often(true) > 1.5 * often(false), `${often(true)} against ${often(false)}`)
})

test('weak, middle and strong players all settle at 65 to 88 % on their own in the adaptive pace', () => {
  const tangles = Object.entries(PLAYERS).map(([name, plan]) => {
    const late = [1, 2].flatMap((seed) => run(plan, 'adaptive', 40, seed * 977).levels.slice(10))
    const own = share(late)
    assert.ok(own >= 0.65 && own <= 0.88, `${name}: ${own}`)
    return mean(late.map((level) => level.tangle))
  })
  assert.deepEqual([...tangles].sort((a, b) => a - b), tangles, 'a stronger player gets more tangled levels')
})
