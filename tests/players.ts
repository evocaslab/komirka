/**
 * Simulated players on real endless levels: `node tests/players.ts` prints the table of docs/DESIGN.md.
 * A player foresees a dead end with the chance `plan`; otherwise they take any join on offer. In a dead end they step
 * back until a way exists again, move by move, and ask for a hint after ten steps.
 */
import { aim, knots, learn, NO_HELP, onOwn, PACES, START } from '../src/core/adapt.ts'
import type { Help, Pace, Skill, Trace } from '../src/core/adapt.ts'
import { answer } from '../src/core/brain.ts'
import type { Level } from '../src/core/generate.ts'
import { below, seeded } from '../src/core/rng.ts'
import type { Rng } from '../src/core/rng.ts'
import { apply, isDone, usefulMoves } from '../src/core/rules.ts'
import type { Board, Rules } from '../src/core/rules.ts'
import { keyOf, solve } from '../src/core/solver.ts'
import { endless } from '../src/data/endless.ts'
import { GOODS, PLACE_OF } from '../src/data/goods.ts'

export const PLAYERS = { weak: 0.2, middle: 0.6, strong: 0.9 } as const

export function playLevel(level: Level, plan: number, rng: Rng): Help {
  const rules: Rules = { specs: level.specs, placeOf: PLACE_OF }
  const known = new Map<string, boolean>()
  const alive = (board: Board): boolean => {
    const key = keyOf(rules, board)
    const old = known.get(key)
    if (old !== undefined) return old
    const now = solve(rules, board, 4000, 3).kind !== 'dead'
    known.set(key, now)
    return now
  }
  const past: Board[] = [level.board]
  const seen = new Set<string>()
  let undos = 0
  for (let step = 0; step < 400; step += 1) {
    const board = past.at(-1) as Board
    if (isDone(rules, board)) return { ...NO_HELP, undos }
    seen.add(keyOf(rules, board))
    let moves = usefulMoves(rules, board).filter((move) => !seen.has(keyOf(rules, apply(rules, board, move))))
    if (rng() < plan) moves = moves.filter((move) => alive(apply(rules, board, move)))
    if (moves.length === 0) {
      // Back to a board with a way, trying nothing on the road.
      do {
        past.pop()
        undos += 1
      } while (past.length > 1 && !alive(past.at(-1) as Board))
      if (undos > 10 || past.length === 0) return { undos, hints: 1, restarts: 0 }
      continue
    }
    const joins = moves.filter((move) => (board[move.to]?.goods.length ?? 0) > 0)
    const pool = joins.length > 0 ? joins : moves
    past.push(apply(rules, board, pool[below(rng, pool.length)] as (typeof pool)[number]))
  }
  return { undos, hints: 1, restarts: 0 }
}

export interface Run {
  /** Per level: put away on their own, its knots, the skill after it, how long it took to make. */
  readonly levels: readonly { own: boolean; tangle: number; gentle: boolean; at: number; ms: number }[]
}

export function run(plan: number, pace: Pace, count: number, seed: number, start: Skill = START): Run {
  const rng = seeded(seed)
  const levels: { own: boolean; tangle: number; gentle: boolean; at: number; ms: number }[] = []
  let skill = start
  let gentle = false
  const seen = new Map<number, number>()
  for (let i = 0; i < count; i += 1) {
    const trace = (kind: number): Trace => ({ right: Math.floor((i * 2) / GOODS.length), ago: seen.has(kind) ? i - (seen.get(kind) ?? 0) : null })
    const recipe = endless(aim(skill, pace, gentle), trace, rng)
    const began = performance.now()
    const reply = answer({ ask: 'level', recipe, placeOf: PLACE_OF, seed: below(rng, 2 ** 31) })
    const ms = performance.now() - began
    if (reply.kind !== 'level') throw new Error('no level made')
    for (const crate of reply.level.board) for (const kind of crate.goods) seen.set(kind, i)
    const own = onOwn(playLevel(reply.level, plan, rng))
    const tangle = knots(reply.level.ease)
    skill = learn(skill, tangle, own)
    levels.push({ own, tangle, gentle, at: skill.at, ms })
    gentle = !own
  }
  return { levels }
}

export const share = (levels: Run['levels']): number => levels.filter((level) => level.own).length / levels.length
export const mean = (numbers: readonly number[]): number => numbers.reduce((sum, n) => sum + n, 0) / numbers.length

if (import.meta.main) {
  const count = Number(process.argv[2] ?? 120)
  console.log('player | setting | on their own, levels 1-20 | 21 and later | without the gentle ones | knots | slowest ms')
  for (const [name, plan] of Object.entries(PLAYERS)) {
    for (const pace of PACES) {
      const runs = [1, 2, 3].map((seed) => run(plan, pace, count, seed * 977))
      const early = runs.flatMap((one) => one.levels.slice(0, 20))
      const late = runs.flatMap((one) => one.levels.slice(20))
      const percent = (n: number) => `${Math.round(n * 100)} %`
      console.log(
        [name, pace, percent(share(early)), percent(share(late)), percent(share(late.filter((l) => !l.gentle))), mean(late.map((l) => l.tangle)).toFixed(1), Math.round(Math.max(...late.map((l) => l.ms)))].join(' | '),
      )
    }
  }
}
