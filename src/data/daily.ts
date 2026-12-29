/**
 * The shopping of the day: made from the date alone, so it is the same for everybody without a server.
 * Every date leads with one good and its fact; 29 days bring 29 different ones.
 */
import type { Recipe } from '../core/generate.ts'
import { seeded, shuffled } from '../core/rng.ts'
import { GOODS, kindsOf, PLACES, PLACE_OF } from './goods.ts'

interface Shape {
  readonly places: number
  readonly rest: Omit<Recipe, 'places'>
}

/** Sunday first, as in `getUTCDay`: a calm start of the week, the most tangled on Saturday, a rest on Sunday. */
const WEEK: readonly Shape[] = [
  { places: 4, rest: { empty: 2, ease: [0.7, 1] } },
  { places: 4, rest: { empty: 2, ease: [0.6, 1] } },
  { places: 4, rest: { empty: 1, baskets: 1, ease: [0.35, 0.75] } },
  { places: 4, rest: { empty: 1, labelled: 1, ease: [0.35, 0.8] } },
  { places: 5, rest: { empty: 2, bagged: 2, ease: [0.3, 0.7] } },
  { places: 5, rest: { empty: 1, baskets: 1, ease: [0.2, 0.5] } },
  { places: 6, rest: { empty: 1, baskets: 1, ease: [0.08, 0.35] } },
]

/** `2026-12-26` by the clock of the player. */
export function dateKey(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

export const isDateKey = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value))

/** The good whose fact ends the day, and what to make the level from. */
export function daily(date: string): { readonly seed: number; readonly recipe: Recipe; readonly good: number } {
  const day = Math.floor(Date.parse(date) / 86_400_000)
  const seed = day * 1000
  const rng = seeded(seed)
  // 29 goods and a step of 11: neighbours in time are far apart in the list.
  const good = (day * 11) % GOODS.length
  const home = PLACE_OF[good] as number
  const shape = WEEK[new Date(date).getUTCDay()] as Shape
  const others = shuffled(rng, PLACES.map((_, place) => place).filter((place) => place !== home)).slice(0, shape.places - 1)
  const recipe: Recipe = {
    ...shape.rest,
    places: [home, ...others].map((place) => ({
      place,
      // Four kinds fill a crate, so the good of the day is always among them.
      kinds: place === home ? [good, ...shuffled(rng, kindsOf(place).filter((kind) => kind !== good)).slice(0, 3)] : kindsOf(place),
      crates: 1,
    })),
  }
  return { seed, recipe, good }
}
