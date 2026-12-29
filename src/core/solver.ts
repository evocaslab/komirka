import { apply, isDone, placeAt, runLength, usefulMoves } from './rules.ts'
import type { Board, Move, Rules } from './rules.ts'
import { below } from './rng.ts'
import type { Rng } from './rng.ts'

export interface Answer {
  /** `solved`: a way was found. `dead`: every way was tried, there is none. `unknown`: the search limit came first. */
  readonly kind: 'solved' | 'dead' | 'unknown'
  readonly moves: readonly Move[]
  /** No shorter way exists. */
  readonly shortest: boolean
  readonly looked: number
}

/** Crates of the same make are interchangeable, so a position is the same whatever their order. */
export function keyOf(rules: Rules, board: Board): string {
  return board
    .map((crate, index) => {
      const spec = rules.specs[index]
      let text = `${spec?.cap}${spec?.only ?? '-'}:${crate.wrapped}:`
      for (let i = 0; i < crate.goods.length; i += 1) text += String.fromCharCode(97 + placeAt(rules, crate, i))
      return text
    })
    .sort()
    .join('|')
}

/** Neighbouring goods of one place form a block; a move removes at most one block, so this never overestimates. */
function blocksLeft(rules: Rules, board: Board, finalCrates: number): number {
  let blocks = 0
  for (const crate of board) {
    for (let i = 0; i < crate.goods.length; i += 1) {
      if (i === 0 || placeAt(rules, crate, i) !== placeAt(rules, crate, i - 1)) blocks += 1
    }
  }
  return Math.max(0, blocks - finalCrates)
}

interface Node {
  readonly board: Board
  readonly parent: Node | null
  readonly move: Move | null
  readonly depth: number
}

/**
 * Best-first search with a bucket queue. `weight` 1 finds a shortest way; a larger weight finds some way much sooner.
 */
export function solve(rules: Rules, start: Board, limit: number, weight = 1): Answer {
  const goods = start.reduce((sum, crate) => sum + crate.goods.length, 0)
  const cap = Math.max(...rules.specs.map((spec) => spec.cap))
  const finalCrates = Math.ceil(goods / cap)
  const buckets: Node[][] = []
  const best = new Map<string, number>()
  const push = (node: Node) => {
    const score = Math.round(node.depth + weight * blocksLeft(rules, node.board, finalCrates))
    ;(buckets[score] ??= []).push(node)
    if (score < cursor) cursor = score
  }
  let cursor = 0
  let looked = 0
  best.set(keyOf(rules, start), 0)
  push({ board: start, parent: null, move: null, depth: 0 })
  while (cursor < buckets.length) {
    const node = buckets[cursor]?.pop()
    if (node === undefined) {
      cursor += 1
      continue
    }
    if (isDone(rules, node.board)) {
      const moves: Move[] = []
      for (let at: Node | null = node; at?.move; at = at.parent) moves.push(at.move)
      return { kind: 'solved', moves: moves.reverse(), shortest: weight === 1, looked }
    }
    if ((best.get(keyOf(rules, node.board)) ?? Infinity) < node.depth) continue
    if (looked >= limit) return { kind: 'unknown', moves: [], shortest: false, looked }
    looked += 1
    for (const move of usefulMoves(rules, node.board)) {
      const board = apply(rules, node.board, move)
      const key = keyOf(rules, board)
      const depth = node.depth + 1
      if ((best.get(key) ?? Infinity) <= depth) continue
      best.set(key, depth)
      push({ board, parent: node, move, depth })
    }
  }
  return { kind: 'dead', moves: [], shortest: false, looked }
}

/**
 * How often a player who does not plan gets through without undo: they take any join that is on offer, prefer joins
 * to empty crates, and stop when nothing is left. This is the measure of difficulty; the length of the way is the other.
 */
export function carelessWins(rules: Rules, start: Board, rng: Rng, tries: number): number {
  let wins = 0
  for (let t = 0; t < tries; t += 1) {
    let board = start
    const seen = new Set<string>()
    for (let step = 0; step < 150; step += 1) {
      if (isDone(rules, board)) {
        wins += 1
        break
      }
      seen.add(keyOf(rules, board))
      const here = board
      const moves = usefulMoves(rules, here).filter((move) => !seen.has(keyOf(rules, apply(rules, here, move))))
      if (moves.length === 0) break
      const joins = moves.filter((move) => {
        const source = here[move.from]
        const target = here[move.to]
        if (source === undefined || target === undefined || target.goods.length === 0) return false
        return (rules.specs[move.to]?.cap ?? 0) - target.goods.length >= runLength(rules, source)
      })
      const pool = joins.length > 0 ? joins : moves
      board = apply(rules, here, pool[below(rng, pool.length)] as Move)
    }
  }
  return wins / tries
}
