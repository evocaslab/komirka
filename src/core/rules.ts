/**
 * The rules, with no browser and no drawing.
 *
 * Goods lie in crates, bottom to top. A good is a number (its kind); `placeOf[kind]` says where it is kept at home.
 * Only the top goods move, and only onto a good that is kept in the same place, or into an empty crate.
 * A full crate whose goods all share one place closes. The level is done when every good is in a closed crate.
 */

export interface CrateSpec {
  /** How many goods fit. Fewer than `CLOSING_SIZE` makes a small basket: a helper that never closes. */
  readonly cap: number
  /** A labelled crate takes goods of this place only. */
  readonly only?: number
}

export interface Crate {
  readonly goods: readonly number[]
  /** The lowest `wrapped` goods are in paper bags: unseen until they come to the top. */
  readonly wrapped: number
}

export type Board = readonly Crate[]

export interface Rules {
  readonly specs: readonly CrateSpec[]
  readonly placeOf: readonly number[]
}

export interface Move {
  readonly from: number
  readonly to: number
}

export const CLOSING_SIZE = 4

export type Refusal = 'same' | 'empty' | 'closed' | 'full' | 'label' | 'place'

export function placeAt(rules: Rules, crate: Crate, index: number): number {
  const kind = crate.goods[index]
  return kind === undefined ? -1 : (rules.placeOf[kind] ?? -1)
}

export function topPlace(rules: Rules, crate: Crate): number {
  return placeAt(rules, crate, crate.goods.length - 1)
}

/** How many top goods move together: neighbours in sight that share a place. */
export function runLength(rules: Rules, crate: Crate): number {
  const top = crate.goods.length - 1
  if (top < 0) return 0
  const place = placeAt(rules, crate, top)
  let count = 1
  while (top - count >= crate.wrapped && placeAt(rules, crate, top - count) === place) count += 1
  return count
}

export function isClosed(rules: Rules, board: Board, index: number): boolean {
  const crate = board[index]
  const spec = rules.specs[index]
  if (crate === undefined || spec === undefined || spec.cap < CLOSING_SIZE) return false
  return crate.goods.length === spec.cap && runLength(rules, crate) === spec.cap
}

/** Why a move is not allowed, or null when it is. */
export function refusal(rules: Rules, board: Board, move: Move): Refusal | null {
  const source = board[move.from]
  const target = board[move.to]
  const spec = rules.specs[move.to]
  if (move.from === move.to) return 'same'
  if (source === undefined || target === undefined || spec === undefined || source.goods.length === 0) return 'empty'
  if (isClosed(rules, board, move.from) || isClosed(rules, board, move.to)) return 'closed'
  const place = topPlace(rules, source)
  if (spec.only !== undefined && spec.only !== place) return 'label'
  if (target.goods.length > 0 && topPlace(rules, target) !== place) return 'place'
  if (target.goods.length >= spec.cap) return 'full'
  return null
}

/** How many goods a legal move carries: the whole run, or as much as fits. */
export function carried(rules: Rules, board: Board, move: Move): number {
  const source = board[move.from]
  const target = board[move.to]
  const spec = rules.specs[move.to]
  if (source === undefined || target === undefined || spec === undefined) return 0
  return Math.min(runLength(rules, source), spec.cap - target.goods.length)
}

/** The board after a move. An illegal move returns the same board. */
export function apply(rules: Rules, board: Board, move: Move): Board {
  if (refusal(rules, board, move) !== null) return board
  const count = carried(rules, board, move)
  const moved = board[move.from]?.goods.slice(-count) ?? []
  return board.map((crate, index) => {
    if (index === move.from) {
      const goods = crate.goods.slice(0, crate.goods.length - count)
      return { goods, wrapped: Math.max(0, Math.min(crate.wrapped, goods.length - 1)) }
    }
    if (index === move.to) return { goods: [...crate.goods, ...moved], wrapped: crate.wrapped }
    return crate
  })
}

export function isDone(rules: Rules, board: Board): boolean {
  return board.every((crate, index) => crate.goods.length === 0 || isClosed(rules, board, index))
}

/**
 * Legal moves that change something. Shifting a whole one-place crate into an equal empty crate changes nothing,
 * and of several equal empty crates only the first is listed.
 */
export function usefulMoves(rules: Rules, board: Board): Move[] {
  const moves: Move[] = []
  board.forEach((source, from) => {
    if (source.goods.length === 0 || isClosed(rules, board, from)) return
    const whole = runLength(rules, source) === source.goods.length
    const emptySeen = new Set<string>()
    board.forEach((target, to) => {
      if (refusal(rules, board, { from, to }) !== null) return
      if (target.goods.length === 0) {
        const spec = rules.specs[to]
        const own = rules.specs[from]
        const key = `${spec?.cap}/${spec?.only}`
        if (emptySeen.has(key)) return
        emptySeen.add(key)
        if (whole && spec?.cap === own?.cap && spec?.only === undefined && own?.only === undefined) return
      }
      moves.push({ from, to })
    })
  })
  return moves
}
