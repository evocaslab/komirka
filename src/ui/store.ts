import { NO_HELP, PACES, START } from '../core/adapt.ts'
import type { Help, Pace, Skill } from '../core/adapt.ts'
import type { Level } from '../core/generate.ts'
import type { Move } from '../core/rules.ts'
import { GOODS, LANGS } from '../data/goods.ts'
import type { Lang } from '../data/goods.ts'
import { isDateKey } from '../data/daily.ts'

export type LabelMode = 'learn' | 'always' | 'never'

export interface Game {
  /** A level of the list, or an endless one with the number of its pace. */
  readonly index: number | null
  readonly endless: number | null
  /** The date of a shopping of the day. */
  readonly day?: string
  readonly level: Level
  /** Every move so far; null is a restart, so that it can be undone too. */
  log: (Move | null)[]
  /** Kinds that lie there without a label. */
  unlabelled: number[]
  /** What the player leaned on here; a level played again is not counted. */
  help?: Help
  again?: boolean
  /** Kinds that were mixed up here, or whose label was needed. */
  slips?: number[]
}

export interface Saved {
  v: 1
  lang: Lang
  /** The player picked the language. Only then is it written down; otherwise the link or the browser decides each time. */
  langPicked: boolean
  sound: boolean
  labels: LabelMode
  /** Level number → fewest moves. */
  done: Record<string, number>
  /** Good → in how many finished levels it was put right since it was last mixed up. */
  known: Record<string, number>
  /** Good → how often its fact was shown after a level. */
  told: Record<string, number>
  met: string[]
  pace: Pace
  skill: Skill
  /** The last level took help, so the next endless one is gentler. */
  gentle: boolean
  /** Levels put away so far, and for every good the count at which it was last there. */
  count: number
  seen: Record<string, number>
  /** Dates whose shopping was put away. Only counted, never a chain that can break. */
  days: string[]
  game: Game | null
  /** The latest shopping of the day, and the level left for it. */
  today: Game | null
  aside: Game | null
}

const KEY = 'komirka'

/** `?lang=uk` in the link, else the language of the browser. */
export function givenLang(search = globalThis.location?.search ?? '', browser = navigator.language): Lang {
  const asked = new URLSearchParams(search).get('lang')
  return LANGS.find((lang) => lang === asked) ?? (/^ru/.test(browser) ? 'ru' : /^(uk|be)/.test(browser) ? 'uk' : 'en')
}

export function fresh(): Saved {
  return { v: 1, lang: givenLang(), langPicked: false, sound: false, labels: 'learn', done: {}, known: {}, told: {}, met: [], pace: 'adaptive', skill: START, gentle: false, count: 0, seen: {}, days: [], game: null, today: null, aside: null }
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
  const lang = LANGS.find((one) => one === raw['lang'])
  return {
    v: 1,
    lang: lang ?? givenLang(),
    langPicked: lang !== undefined,
    sound: raw['sound'] === true,
    labels: labels === 'always' || labels === 'never' ? labels : 'learn',
    done: raw['done'],
    known: raw['known'],
    told: isCounts(raw['told']) ? raw['told'] : {},
    met,
    pace: PACES.find((pace) => pace === raw['pace']) ?? 'adaptive',
    skill: isSkill(raw['skill']) ? raw['skill'] : START,
    gentle: raw['gentle'] === true,
    count: isCount(raw['count']) ? raw['count'] : 0,
    seen: isCounts(raw['seen']) ? raw['seen'] : {},
    days: Array.isArray(raw['days']) ? [...new Set(raw['days'].filter(isDateKey))] : [],
    game: isGame(raw['game']) ? raw['game'] : null,
    today: isGame(raw['today']) ? raw['today'] : null,
    aside: isGame(raw['aside']) ? raw['aside'] : null,
  }
}

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0

const isSkill = (value: unknown): value is Skill =>
  isObject(value) && typeof value['at'] === 'number' && Math.abs(value['at']) < 20 && isCount(value['rated'])

/** The number of a level or of a pace. The page shows it, so a text in its place must not pass. */
const isPlace = (value: unknown): boolean => value === null || (Number.isInteger(value) && Number(value) >= 0)

function isGame(value: unknown): value is Game {
  if (!isObject(value) || !Array.isArray(value['log']) || !Array.isArray(value['unlabelled'])) return false
  if (!isPlace(value['index']) || !isPlace(value['endless'])) return false
  if (value['day'] !== undefined && !isDateKey(value['day'])) return false
  const { help, slips } = value
  if (help !== undefined && !(isCounts(help) && Object.keys(NO_HELP).every((key) => key in help))) return false
  if (slips !== undefined && !Array.isArray(slips)) return false
  const level = value['level']
  if (!isObject(level) || !Array.isArray(level['specs']) || !Array.isArray(level['board'])) return false
  return (
    level['specs'].length === level['board'].length &&
    level['specs'].every((spec) => isObject(spec) && typeof spec['cap'] === 'number') &&
    level['board'].every((crate) => isObject(crate) && isCount(crate['wrapped']) && Array.isArray(crate['goods']) &&crate['goods'].every((kind) => Number.isInteger(kind) && kind in GOODS)) &&
    value['log'].every((move) => move === null || (isObject(move) && typeof move['from'] === 'number' && typeof move['to'] === 'number'))
  )
}

/** What is kept in the browser and in the file. */
export function write({ lang, langPicked, ...rest }: Saved): string {
  return JSON.stringify(langPicked ? { ...rest, lang } : rest)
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
    localStorage.setItem(KEY, write(saved))
    return true
  } catch {
    return false
  }
}
