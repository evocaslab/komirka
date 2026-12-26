import type { Recipe } from '../core/generate.ts'
import { goodIndex, kindsOf, placeIndex } from './goods.ts'
import type { PlaceId, Text } from './goods.ts'

export const CHAPTERS: readonly Text[] = [
  { uk: 'Перші покупки', en: 'First shopping' },
  { uk: 'Малий кошик', en: 'The small basket' },
  { uk: 'Підписані ящики', en: 'Labelled crates' },
  { uk: 'Паперові пакунки', en: 'Paper bags' },
  { uk: 'Базарний день', en: 'Market day' },
  { uk: 'Запаси на зиму', en: 'Winter stores' },
]
export const CHAPTER_SIZE = 7

type Extra = Pick<Recipe, 'baskets' | 'labelled' | 'bagged'>

/** `counter:2 cold` reads: two crates of counter goods and one of fridge goods. */
function recipe(places: string, empty: number, ease: [number, number], extra: Extra = {}): Recipe {
  return {
    places: places.split(' ').map((entry) => {
      const [id, crates] = entry.split(':')
      const place = placeIndex(id as PlaceId)
      return { place, kinds: kindsOf(place), crates: Number(crates ?? 1) }
    }),
    empty,
    ease,
    ...extra,
  }
}

const first: Recipe = {
  places: [
    { place: placeIndex('counter'), kinds: [goodIndex('tomato'), goodIndex('banana')], crates: 1 },
    { place: placeIndex('cold'), kinds: [goodIndex('milk'), goodIndex('cheese')], crates: 1 },
  ],
  empty: 1,
  ease: [0.5, 1],
}

/**
 * Seven levels a chapter: a new thing shown gently, a rise, a peak in the sixth, a rest in the seventh.
 * The last pair is the share of careless games that get through (see `carelessWins`): lower is harder.
 */
export const RECIPES: readonly Recipe[] = [
  first,
  recipe('counter cold cupboard', 2, [0.8, 1]),
  recipe('counter cold cupboard', 1, [0.4, 0.8]),
  recipe('counter cold cupboard fruit', 2, [0.7, 1]),
  recipe('counter:2 cold fruit veg', 2, [0.6, 0.85]),
  recipe('counter cold cupboard fruit veg', 2, [0.35, 0.55]),
  recipe('fruit:2 veg:2', 2, [0.85, 1]),

  recipe('counter cupboard airy', 1, [0.6, 1], { baskets: 1 }),
  recipe('counter fruit veg airy', 1, [0.35, 0.7], { baskets: 1 }),
  recipe('cold cupboard:2 veg airy', 1, [0.3, 0.6], { baskets: 1 }),
  recipe('counter cold fruit veg airy', 1, [0.15, 0.35], { baskets: 1 }),
  recipe('counter fruit veg airy cupboard', 1, [0.55, 0.85], { baskets: 2 }),
  recipe('counter cold cupboard fruit veg airy', 1, [0.05, 0.2], { baskets: 1 }),
  recipe('airy:2 counter:2', 1, [0.6, 1], { baskets: 1 }),

  recipe('dark airy counter', 1, [0.6, 1], { labelled: 1 }),
  recipe('dark airy veg fruit', 1, [0.4, 0.8], { labelled: 1 }),
  recipe('dark airy cold cupboard counter', 1, [0.15, 0.4], { labelled: 1 }),
  recipe('dark:2 veg fruit counter', 1, [0.25, 0.5], { labelled: 1 }),
  recipe('dark airy veg cold cupboard', 0, [0.2, 0.4], { labelled: 2, baskets: 1 }),
  recipe('dark airy veg fruit counter cold', 0, [0.04, 0.18], { labelled: 2, baskets: 1 }),
  recipe('dark:2 airy:2', 1, [0.7, 1], { labelled: 1 }),

  recipe('fruit veg cold', 2, [0.6, 1], { bagged: 1 }),
  recipe('fruit veg cold dark', 2, [0.65, 0.95], { bagged: 2 }),
  recipe('counter cupboard airy dark fruit', 2, [0.4, 0.65], { bagged: 2 }),
  recipe('counter:2 cupboard veg cold', 1, [0.25, 0.5], { bagged: 2, baskets: 1 }),
  recipe('airy dark fruit veg cold', 2, [0.35, 0.55], { bagged: 3 }),
  recipe('counter cupboard cold fruit veg airy', 1, [0.05, 0.2], { bagged: 2, baskets: 1 }),
  recipe('fruit:2 cold:2', 2, [0.7, 1], { bagged: 2 }),

  recipe('counter cupboard cold fruit veg airy', 2, [0.3, 0.6]),
  recipe('counter:2 fruit:2 veg:2', 1, [0.4, 0.85], { baskets: 1 }),
  recipe('counter:2 cold veg:2 dark', 1, [0.15, 0.35], { baskets: 1, bagged: 1 }),
  recipe('cupboard fruit veg airy dark cold', 1, [0.35, 0.65], { labelled: 1, baskets: 1 }),
  recipe('counter cupboard cold fruit veg dark', 1, [0.08, 0.2], { baskets: 1 }),
  recipe('counter cupboard cold fruit veg airy dark', 1, [0.03, 0.12], { baskets: 1 }),
  recipe('counter:2 cupboard:2 airy:2', 2, [0.7, 1]),

  recipe('counter cupboard cold fruit veg airy dark', 2, [0.2, 0.45]),
  recipe('counter:2 cupboard cold fruit:2 veg', 2, [0.35, 0.6], { bagged: 2 }),
  recipe('counter cupboard cold fruit veg airy dark', 1, [0.2, 0.45], { labelled: 1, baskets: 1 }),
  recipe('counter:2 cold veg:2 dark airy', 1, [0.06, 0.2], { baskets: 1, bagged: 2 }),
  recipe('counter cupboard cold fruit veg airy dark', 2, [0.15, 0.35], { bagged: 3 }),
  recipe('counter cupboard cold fruit veg airy dark', 1, [0.003, 0.05], { baskets: 1 }),
  recipe('counter cupboard cold fruit veg airy dark', 3, [0.6, 1]),
]

/** Endless levels made on the device: the player picks how tangled, the seed picks the rest. */
export const ENDLESS: readonly { readonly name: Text; readonly recipes: readonly Recipe[] }[] = [
  {
    name: { uk: 'Спокійно', en: 'Calm' },
    recipes: [
      recipe('counter cold fruit veg', 2, [0.6, 1]),
      recipe('cupboard:2 airy dark', 2, [0.6, 1]),
      recipe('fruit:2 veg counter', 2, [0.6, 1]),
      recipe('dark airy cold cupboard', 2, [0.6, 1]),
    ],
  },
  {
    name: { uk: 'З роздумом', en: 'Thoughtful' },
    recipes: [
      recipe('counter cold fruit veg airy', 2, [0.2, 0.5]),
      recipe('cupboard dark veg counter:2', 1, [0.15, 0.45], { baskets: 1 }),
      recipe('fruit airy dark cold', 1, [0.2, 0.5], { labelled: 1 }),
      recipe('counter cupboard veg dark fruit', 2, [0.2, 0.5], { bagged: 2 }),
    ],
  },
  {
    name: { uk: 'Заплутано', en: 'Tangled' },
    recipes: [
      recipe('counter cupboard cold fruit veg airy', 1, [0.03, 0.2], { baskets: 1 }),
      recipe('counter cold fruit veg airy dark', 1, [0.03, 0.2], { baskets: 1 }),
      recipe('cupboard cold fruit veg airy dark', 0, [0.03, 0.2], { labelled: 2, baskets: 1 }),
      recipe('counter cupboard fruit veg dark cold', 1, [0.03, 0.2], { bagged: 2, baskets: 1 }),
    ],
  },
]
