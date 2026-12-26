import { CLOSING_SIZE, isClosed, runLength } from './rules.ts'
import type { Board, CrateSpec, Rules } from './rules.ts'
import { below, seeded, shuffled } from './rng.ts'
import { carelessWins, solve } from './solver.ts'

/** What to make. Places and kinds are plain numbers here; the data files give them names. */
export interface Recipe {
  /** For every place in the level: the kinds that may appear, and how many crates they fill. */
  readonly places: readonly { readonly place: number; readonly kinds: readonly number[]; readonly crates: number }[]
  readonly empty: number
  /** Small baskets (room for two). */
  readonly baskets?: number
  /** Empty crates that carry a label; each replaces nothing, it is an extra crate. */
  readonly labelled?: number
  /** Goods in paper bags at the bottom of this many crates. */
  readonly bagged?: number
  /** Accept only levels a careless player wins this often. */
  readonly ease: readonly [number, number]
}

export interface Level {
  readonly seed: number
  readonly specs: readonly CrateSpec[]
  readonly board: Board
  /** Moves of the shortest way, or of the best way found. */
  readonly par: number
  readonly shortest: boolean
  /** Share of careless games that get through, 0 to 1. */
  readonly ease: number
}

const BASKET = 2

function deal(recipe: Recipe, seed: number): { specs: CrateSpec[]; board: Board } {
  const rng = seeded(seed)
  const goods: number[] = []
  for (const entry of recipe.places) {
    const kinds = shuffled(rng, entry.kinds)
    for (let i = 0; i < entry.crates * CLOSING_SIZE; i += 1) goods.push(kinds[i % kinds.length] as number)
  }
  const mixed = shuffled(rng, goods)
  const filled = mixed.length / CLOSING_SIZE
  const bagged = new Set(shuffled(rng, Array.from({ length: filled }, (_, i) => i)).slice(0, recipe.bagged ?? 0))
  const specs: CrateSpec[] = []
  const board: { goods: number[]; wrapped: number }[] = []
  for (let i = 0; i < filled; i += 1) {
    specs.push({ cap: CLOSING_SIZE })
    board.push({
      goods: mixed.slice(i * CLOSING_SIZE, (i + 1) * CLOSING_SIZE),
      wrapped: bagged.has(i) ? 2 + below(rng, 2) : 0,
    })
  }
  const labels = shuffled(rng, recipe.places.map((entry) => entry.place))
  for (let i = 0; i < (recipe.labelled ?? 0); i += 1) {
    specs.push({ cap: CLOSING_SIZE, only: labels[i % labels.length] as number })
    board.push({ goods: [], wrapped: 0 })
  }
  for (let i = 0; i < recipe.empty; i += 1) {
    specs.push({ cap: CLOSING_SIZE })
    board.push({ goods: [], wrapped: 0 })
  }
  for (let i = 0; i < (recipe.baskets ?? 0); i += 1) {
    specs.push({ cap: BASKET })
    board.push({ goods: [], wrapped: 0 })
  }
  return { specs, board }
}

/** Deals from `seed` upwards until a level is proven solvable and its ease is in the wanted range. */
export function generate(
  recipe: Recipe,
  placeOf: readonly number[],
  seed: number,
  effort: { deals: number; looks: number; careless: number },
): Level | null {
  let near: { level: Level; miss: number } | null = null
  for (let i = 0; i < effort.deals; i += 1) {
    const { specs, board } = deal(recipe, seed + i)
    const rules: Rules = { specs, placeOf }
    // A crate that starts closed or nearly so gives nothing to do.
    if (board.some((crate, at) => isClosed(rules, board, at) || runLength(rules, crate) >= 3)) continue
    const ease = carelessWins(rules, board, seeded(seed + i), effort.careless)
    const miss = Math.max(recipe.ease[0] - ease, ease - recipe.ease[1], 0)
    if (near !== null && miss >= near.miss) continue
    const quick = solve(rules, board, effort.looks, 3)
    if (quick.kind !== 'solved') continue
    const exact = solve(rules, board, effort.looks, 1)
    const way = exact.kind === 'solved' ? exact : quick
    near = { level: { seed: seed + i, specs, board, par: way.moves.length, shortest: way.shortest, ease }, miss }
    if (miss === 0) break
  }
  return near?.level ?? null
}
