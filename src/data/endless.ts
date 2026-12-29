/** The next endless level: as tangled as `aim` says, with the foods that are due. */
import { due } from '../core/adapt.ts'
import type { Trace } from '../core/adapt.ts'
import type { Recipe } from '../core/generate.ts'
import { below } from '../core/rng.ts'
import type { Rng } from '../core/rng.ts'
import { kindsOf, PLACES } from './goods.ts'

interface Shape {
  /** The knots this shape is good for. */
  readonly from: number
  readonly to: number
  readonly places: number
  readonly rest: Omit<Recipe, 'places' | 'ease'>
}

/** The ranges were measured: outside them the generator looks long and finds little. */
const SHAPES: readonly Shape[] = [
  { from: 0, to: 0.5, places: 4, rest: { empty: 2 } },
  { from: 0, to: 0.5, places: 4, rest: { empty: 2, bagged: 1 } },
  { from: 0, to: 0.9, places: 3, rest: { empty: 1, labelled: 1 } },
  { from: 0.4, to: 1.1, places: 5, rest: { empty: 2 } },
  { from: 0.4, to: 1.3, places: 5, rest: { empty: 2, bagged: 2 } },
  { from: 0.5, to: 1.7, places: 4, rest: { empty: 1, baskets: 1 } },
  { from: 0.8, to: 2.1, places: 4, rest: { empty: 1, labelled: 1 } },
  { from: 1.2, to: 2.2, places: 6, rest: { empty: 2, bagged: 2 } },
  { from: 1.2, to: 2.2, places: 6, rest: { empty: 0, labelled: 2, baskets: 1 } },
  { from: 1.5, to: 2.9, places: 5, rest: { empty: 1, labelled: 1 } },
  { from: 2, to: 3.2, places: 5, rest: { empty: 1, baskets: 1 } },
  { from: 2.9, to: 6, places: 6, rest: { empty: 1, baskets: 1 } },
  { from: 3.8, to: 6, places: 6, rest: { empty: 1, baskets: 1, bagged: 2 } },
  { from: 3.8, to: 6, places: 7, rest: { empty: 1, baskets: 1 } },
]

/** Between neighbours in knots a player feels no difference. */
const SLACK = 0.4

export function endless(target: number, trace: (kind: number) => Trace, rng: Rng): Recipe {
  const fitting = SHAPES.filter((shape) => shape.from <= target && target <= shape.to)
  const shape = fitting[below(rng, fitting.length)] as Shape
  // A little chance, so that foods equally due do not always come in the same order.
  const homes = PLACES.map((_, place) => {
    const kinds = kindsOf(place)
      .map((kind) => ({ kind, due: due(trace(kind)) * (0.85 + 0.3 * rng()) }))
      .sort((a, b) => b.due - a.due)
    const ready = kinds.filter((entry) => entry.due >= 1).length
    return {
      place,
      kinds: kinds.slice(0, Math.min(4, Math.max(2, ready))).map((entry) => entry.kind),
      due: kinds[0]?.due ?? 0,
    }
  }).sort((a, b) => b.due - a.due)
  return {
    ...shape.rest,
    places: homes.slice(0, shape.places).map(({ place, kinds }) => ({ place, kinds, crates: 1 })),
    ease: [2 ** -(target + SLACK), Math.min(1, 2 ** -(target - SLACK))],
  }
}
