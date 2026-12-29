import { generate } from './generate.ts'
import type { Level, Recipe } from './generate.ts'
import type { Board, Move, Rules } from './rules.ts'
import { solve } from './solver.ts'

export type Question =
  /** `past` holds the boards of this attempt, oldest first; the last one is on the table now. */
  | { readonly ask: 'way'; readonly rules: Rules; readonly past: readonly Board[] }
  | { readonly ask: 'level'; readonly recipe: Recipe; readonly placeOf: readonly number[]; readonly seed: number }

export type Reply =
  /** `back`: how many moves to undo before a way exists; `move`: the next step from there. */
  | { readonly kind: 'way'; readonly back: number; readonly move: Move }
  | { readonly kind: 'none' }
  | { readonly kind: 'level'; readonly level: Level }

const LOOKS = 40_000

export function answer(question: Question): Reply {
  if (question.ask === 'level') {
    const effort = { deals: 60, looks: 30_000, careless: 60 }
    const level = generate(question.recipe, question.placeOf, question.seed, effort)
    return level === null ? { kind: 'none' } : { kind: 'level', level }
  }
  for (let back = 0; back < question.past.length; back += 1) {
    const board = question.past[question.past.length - 1 - back]
    if (board === undefined) break
    const way = solve(question.rules, board, LOOKS, 2)
    const move = way.moves[0]
    if (way.kind === 'solved' && move !== undefined) return { kind: 'way', back, move }
  }
  return { kind: 'none' }
}
