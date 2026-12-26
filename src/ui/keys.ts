/** The crate an arrow key leads to: from no crate at all to the first one; `null` when the key is not an arrow. */
export function arrowTo(key: string, from: number | null, columns: number, count: number): number | null {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[key]
  if (step === undefined || count === 0) return null
  return from === null ? 0 : Math.max(0, Math.min(count - 1, from + step))
}
