import type { Level } from '../core/generate.ts'
import type { Move } from '../core/rules.ts'
import { GOODS } from '../data/goods.ts'
import type { Lang } from '../data/goods.ts'
import { isDateKey } from '../data/daily.ts'

export type LabelMode = 'learn' | 'always' | 'never'

export interface Game {
  /** A level of the list, or an endless one with its ease. */
  readonly index: number | null
  readonly endless: number | null
  /** The date of a shopping of the day. */
  readonly day?: string
  readonly level: Level
  /** Every move so far; null is a restart, so that it can be undone too. */
  log: (Move | null)[]
  /** Kinds that lie there without a label. */
  unlabelled: number[]
}

export interface Saved {
  v: 1
  lang: Lang
  sound: boolean
  labels: LabelMode
  /** Level number → fewest moves. */
  done: Record<string, number>
  /** Good → in how many finished levels it was put right since it was last mixed up. */
  known: Record<string, number>
  /** Good → how often its fact was shown after a level. */
  told: Record<string, number>
  met: string[]
  /** Dates whose shopping was put away. Only counted, never a chain that can break. */
  days: string[]
  game: Game | null
  /** The latest shopping of the day, and the level left for it. */
  today: Game | null
  aside: Game | null
}

const KEY = 'komirka'

export function fresh(): Saved {
  const lang: Lang = /^(uk|ru|be)/.test(navigator.language) ? 'uk' : 'en'
  return { v: 1, lang, sound: false, labels: 'learn', done: {}, known: {}, told: {}, met: [], days: [], game: null, today: null, aside: null }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isCounts = (value: unknown): value is Record<string, number> =>
  isObject(value) && Object.values(value).every((n) => typeof n === 'number' && n >= 0)

/** Reads saved text. Anything odd in it gives null; an unfinished game is kept only with its full shape. */
export function parse(text: string): Saved | null {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!isObject(raw) || raw['v'] !== 1 || !isCounts(raw['done']) || !isCounts(raw['known'])) return null
  const met = Array.isArray(raw['met']) ? raw['met'].filter((id): id is string => typeof id === 'string') : []
  const labels = raw['labels']
  return {
    v: 1,
    lang: raw['lang'] === 'en' ? 'en' : 'uk',
    sound: raw['sound'] === true,
    labels: labels === 'always' || labels === 'never' ? labels : 'learn',
    done: raw['done'],
    known: raw['known'],
    told: isCounts(raw['told']) ? raw['told'] : {},
    met,
    days: Array.isArray(raw['days']) ? [...new Set(raw['days'].filter(isDateKey))] : [],
    game: isGame(raw['game']) ? raw['game'] : null,
    today: isGame(raw['today']) ? raw['today'] : null,
    aside: isGame(raw['aside']) ? raw['aside'] : null,
  }
}

function isGame(value: unknown): value is Game {
  if (!isObject(value) || !Array.isArray(value['log']) || !Array.isArray(value['unlabelled'])) return false
  if (value['day'] !== undefined && !isDateKey(value['day'])) return false
  const level = value['level']
  if (!isObject(level) || !Array.isArray(level['specs']) || !Array.isArray(level['board'])) return false
  return (
    level['specs'].length === level['board'].length &&
    level['specs'].every((spec) => isObject(spec) && typeof spec['cap'] === 'number') &&
    level['board'].every((crate) => isObject(crate) && Array.isArray(crate['goods']) && crate['goods'].every((kind) => Number.isInteger(kind) && kind in GOODS)) &&
    value['log'].every((move) => move === null || (isObject(move) && typeof move['from'] === 'number' && typeof move['to'] === 'number'))
  )
}

export function load(): Saved {
  try {
    const text = localStorage.getItem(KEY)
    return (text !== null ? parse(text) : null) ?? fresh()
  } catch {
    return fresh()
  }
}

/** False when the browser refuses to keep anything: private mode, a full disk, a closed frame. The game goes on. */
export function store(saved: Saved): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
    return true
  } catch {
    return false
  }
}
