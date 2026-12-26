/**
 * How hard the next level should be, and which foods should come back. Pure numbers, kept on the device only.
 * The clock is never asked: only undos, hints and restarts count.
 */

/** What the player leaned on in one level. */
export interface Help {
  readonly undos: number
  readonly hints: number
  readonly restarts: number
}
export const NO_HELP: Help = { undos: 0, hints: 0, restarts: 0 }

/** Trying a move and taking it back is thinking, not trouble; so a few undos are free. */
export const FREE_UNDOS = 3
export const onOwn = (help: Help): boolean => help.hints === 0 && help.restarts === 0 && help.undos <= FREE_UNDOS

/** How tangled a level is: how often careless games fail, in doublings. 0 is a walk, 4 is one win in sixteen. */
export const knots = (ease: number): number => Math.log2(1 / Math.max(ease, 1 / 64))

/** `at`: the knots this player gets through on their own every second time. `rated`: levels behind that number. */
export interface Skill {
  readonly at: number
  readonly rated: number
}
export const START: Skill = { at: 2, rated: 0 }
const LOWEST = -1
const HIGHEST = 9

/** The expected share of levels put away on one's own. */
export const expected = (skill: Skill, tangle: number): number => 1 / (1 + 2 ** (tangle - skill.at))

/** Big steps for the first levels, small ones later. A level that says little (far too easy) moves little. */
export function learn(skill: Skill, tangle: number, own: boolean): Skill {
  const step = Math.max(0.5, 2 / Math.sqrt(skill.rated + 1))
  const at = skill.at + step * ((own ? 1 : 0) - expected(skill, tangle))
  return { at: Math.min(HIGHEST, Math.max(LOWEST, at)), rated: skill.rated + 1 }
}

export const PACES = ['calm', 'adaptive', 'hard'] as const
export type Pace = (typeof PACES)[number]

/** The share of levels the player should put away on their own. */
const SHARE: Readonly<Record<Pace, number>> = { calm: 0.88, adaptive: 0.75, hard: 0.55 }
/** After a level that took help comes a gentler one. */
const GENTLE = 0.92

/** The knots to aim at; what the generator can make lies between 0 and 5.5. */
export function aim(skill: Skill, pace: Pace, gentle: boolean): number {
  const share = gentle ? GENTLE : SHARE[pace]
  return Math.min(5.5, Math.max(0, skill.at - Math.log2(share / (1 - share))))
}

/** What the player remembers about one food: `right` levels in a row, `ago` levels since it was last there. */
export interface Trace {
  readonly right: number
  readonly ago: number | null
}

/** 1 and more: time to see it again. A food that was mixed up is due at once; one put right five times rests 32 levels. */
export const due = ({ right, ago }: Trace): number => (ago === null ? 1 : ago / 2 ** Math.min(right, 5))
