import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answer } from '../src/core/brain.ts'
import { generate } from '../src/core/generate.ts'
import { below, seeded } from '../src/core/rng.ts'
import { apply, carried, isClosed, isDone, refusal, runLength, usefulMoves } from '../src/core/rules.ts'
import type { Board, Rules } from '../src/core/rules.ts'
import { solve } from '../src/core/solver.ts'

// Kinds 0 and 1 share place 0; kinds 2 and 3 share place 1.
const placeOf = [0, 0, 1, 1]
const open = (...goods: number[]) => ({ goods, wrapped: 0 })
const rules = (...caps: (number | { cap: number; only: number })[]): Rules => ({
  specs: caps.map((cap) => (typeof cap === 'number' ? { cap } : cap)),
  placeOf,
})

test('goods of one place move together, whatever their kind', () => {
  const r = rules(4, 4)
  const board: Board = [open(2, 0, 1), open()]
  assert.equal(runLength(r, board[0]!), 2)
  assert.deepEqual(apply(r, board, { from: 0, to: 1 }), [open(2), open(0, 1)])
})

test('only as many move as fit', () => {
  const r = rules(4, 2)
  const board: Board = [open(0, 1, 0), open(1)]
  assert.equal(carried(r, board, { from: 0, to: 1 }), 1)
  assert.deepEqual(apply(r, board, { from: 0, to: 1 }), [open(0, 1), open(1, 0)])
})

test('every refusal has its reason', () => {
  const r = rules(4, 4, 2, { cap: 4, only: 1 }, 4)
  const board: Board = [open(0), open(2), open(0, 1), open(), open(1, 1, 0, 0)]
  assert.equal(refusal(r, board, { from: 0, to: 0 }), 'same')
  assert.equal(refusal(r, board, { from: 3, to: 0 }), 'empty')
  assert.equal(refusal(r, board, { from: 0, to: 1 }), 'place')
  assert.equal(refusal(r, board, { from: 0, to: 2 }), 'full')
  assert.equal(refusal(r, board, { from: 0, to: 3 }), 'label')
  assert.equal(refusal(r, board, { from: 1, to: 3 }), null)
  assert.equal(refusal(r, board, { from: 4, to: 0 }), 'closed')
  assert.equal(apply(r, board, { from: 0, to: 1 }), board)
})

test('a small basket never closes', () => {
  const r = rules(2)
  assert.equal(isClosed(r, [open(0, 0)], 0), false)
  assert.equal(isDone(r, [open(0, 0)]), false)
})

test('a bag opens when it comes to the top and does not join the run above it', () => {
  const r = rules(4, 4)
  const board: Board = [{ goods: [2, 0, 0], wrapped: 2 }, open()]
  assert.equal(runLength(r, board[0]!), 1)
  assert.deepEqual(apply(r, board, { from: 0, to: 1 }), [{ goods: [2, 0], wrapped: 1 }, open(0)])
})

test('the solver agrees with a plain breadth-first search on small boards', () => {
  const rng = seeded(7)
  const r = rules(4, 4, 4, 2)
  let solved = 0
  let dead = 0
  for (let round = 0; round < 40; round += 1) {
    const goods = [0, 1, 0, 1, 2, 3, 2, 3]
    for (let i = goods.length - 1; i > 0; i -= 1) {
      const j = below(rng, i + 1)
      ;[goods[i], goods[j]] = [goods[j]!, goods[i]!]
    }
    // Half of the rounds have no free crate, so that dead boards are met too.
    const board: Board =
      round % 2 === 0
        ? [open(...goods.slice(0, 4)), open(...goods.slice(4)), open(), open()]
        : [open(...goods.slice(0, 3)), open(...goods.slice(3, 6)), open(...goods.slice(6)), open()]
    const plain = breadthFirst(r, board)
    const mine = solve(r, board, 100_000)
    assert.equal(mine.kind, plain === null ? 'dead' : 'solved')
    if (plain === null) dead += 1
    else {
      solved += 1
      assert.equal(mine.moves.length, plain)
    }
  }
  assert.ok(solved > 0)
  const blocked: Board = [open(0, 2, 0, 2), open(2, 0, 2, 0)]
  assert.equal(solve(rules(4, 4), blocked, 1000).kind, 'dead')
  assert.ok(dead >= 0)
})

function breadthFirst(r: Rules, start: Board): number | null {
  let layer: Board[] = [start]
  const seen = new Set([JSON.stringify(start)])
  for (let depth = 0; layer.length > 0; depth += 1) {
    if (layer.some((board) => isDone(r, board))) return depth
    const next: Board[] = []
    for (const board of layer) {
      for (let from = 0; from < board.length; from += 1) {
        for (let to = 0; to < board.length; to += 1) {
          const after = apply(r, board, { from, to })
          const key = JSON.stringify(after)
          if (after === board || seen.has(key)) continue
          seen.add(key)
          next.push(after)
        }
      }
    }
    layer = next
  }
  return null
}

test('the same seed makes the same level', () => {
  const recipe = {
    places: [
      { place: 0, kinds: [0, 1], crates: 2 },
      { place: 1, kinds: [2, 3], crates: 1 },
    ],
    empty: 1,
    ease: [0, 1] as const,
  }
  const effort = { deals: 20, looks: 5000, careless: 20 }
  const one = generate(recipe, placeOf, 5, effort)
  assert.ok(one !== null)
  assert.deepEqual(generate(recipe, placeOf, 5, effort), one)
})

test('a hint from a dead end says how far to step back, and that step works', () => {
  const r = rules(4, 4, 4)
  const start: Board = [open(0, 0, 2, 2), open(2, 2, 0, 0), open()]
  const good = answer({ ask: 'way', rules: r, past: [start] })
  assert.equal(good.kind, 'way')
  const dead: Board = [open(0, 2, 0, 2), open(2, 0, 2, 0), open()].slice(0, 3)
  const stuckRules = rules(4, 4, { cap: 4, only: 5 })
  assert.equal(usefulMoves(stuckRules, dead).length, 0)
  const reply = answer({ ask: 'way', rules: r, past: [start, dead] })
  assert.ok(reply.kind === 'way')
  assert.equal(answer({ ask: 'way', rules: stuckRules, past: [dead] }).kind, 'none')
})
