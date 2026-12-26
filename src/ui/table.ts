/** The board on the screen: crates, chips, tapping, dragging and keys. It knows the rules only through its callbacks. */
import { BAG_ART, goodSvg, placeSvg } from './art.ts'
import { GOODS, PLACES, PLACE_OF } from '../data/goods.ts'
import type { CrateSpec } from '../core/rules.ts'

export interface ChipView {
  /** Stays with the same good for the whole level, so that it glides when the board changes. */
  readonly id: number
  readonly kind: number
  readonly wrapped: boolean
  readonly labelled: boolean
  /** In the colour of its place. */
  readonly tinted: boolean
}

export interface TableView {
  readonly specs: readonly CrateSpec[]
  readonly crates: readonly { readonly chips: readonly ChipView[]; readonly closed: number | null }[]
  /** Place names in the player's language. */
  readonly placeNames: readonly string[]
  readonly spoken: readonly string[]
}

export interface TableEvents {
  readonly tap: (crate: number) => void
  /** How many chips follow the finger from this crate; 0 forbids dragging. */
  readonly grab: (crate: number) => number
  readonly drop: (from: number, to: number | null) => void
}

const PITCH = 0.95
const FOOT = 22
const LIFT = 13
const MOST_CHIP = 66

interface Spot {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export class Table {
  private readonly crateNodes: HTMLButtonElement[] = []
  private readonly chipNodes = new Map<number, HTMLElement>()
  private spots: Spot[] = []
  private chip = 50
  private columns = 1
  private view: TableView | null = null
  private lifted: { crate: number; count: number } | null = null
  private drag: { crate: number; pointer: number; x: number; y: number; dx: number; dy: number; count: number } | null =
    null
  private readonly root: HTMLElement
  private readonly events: TableEvents

  constructor(root: HTMLElement, events: TableEvents) {
    this.root = root
    this.events = events
    new ResizeObserver(() => {
      this.measure()
      this.place()
    }).observe(root)
    root.addEventListener('pointerdown', (event) => this.down(event))
    root.addEventListener('pointermove', (event) => this.move(event))
    root.addEventListener('pointerup', (event) => this.up(event, true))
    root.addEventListener('pointercancel', (event) => this.up(event, false))
    root.addEventListener('keydown', (event) => this.arrows(event))
    // A click without a pointer comes from the keyboard or a screen reader.
    root.addEventListener('click', (event) => {
      const crate = this.crateOf(event.target)
      if (crate !== null && event.detail === 0) this.events.tap(crate)
    })
  }

  /** Clears the table for another level. */
  reset(): void {
    this.root.replaceChildren()
    this.crateNodes.length = 0
    this.chipNodes.clear()
    this.view = null
    this.lifted = null
    this.drag = null
  }

  show(view: TableView, lifted: { crate: number; count: number } | null): void {
    const first = this.view === null
    this.view = view
    this.lifted = lifted
    if (first) {
      this.root.classList.add('still')
      view.specs.forEach((spec, index) => this.root.append(this.makeCrate(spec, index)))
      this.measure()
    }
    view.crates.forEach((crate, index) => {
      const node = this.crateNodes[index]
      if (node === undefined) return
      node.setAttribute('aria-label', view.spoken[index] ?? '')
      node.setAttribute('aria-pressed', String(lifted?.crate === index))
      node.classList.toggle('closed', crate.closed !== null)
      const tag = crate.closed ?? view.specs[index]?.only
      const label = node.querySelector('.tag')
      const wanted = tag === undefined ? '' : `${tag}/${view.placeNames[tag]}`
      if (label instanceof HTMLElement && label.dataset['for'] !== wanted) {
        label.dataset['for'] = wanted
        const place = tag === undefined ? undefined : PLACES[tag]
        label.className = place === undefined ? 'tag' : `tag on p-${place.id}`
        label.innerHTML = place === undefined || tag === undefined ? '' : `${placeSvg(place.id)}<span>${view.placeNames[tag]}</span>`
      }
      for (const chip of crate.chips) this.dress(chip)
    })
    this.place()
    if (first) requestAnimationFrame(() => requestAnimationFrame(() => this.root.classList.remove('still')))
  }

  /** A soft glow on crates: the first lesson and hints. */
  glow(crates: readonly number[]): void {
    this.crateNodes.forEach((node, index) => node.classList.toggle('glow', crates.includes(index)))
  }

  shake(crate: number): void {
    const node = this.crateNodes[crate]
    if (node === undefined) return
    node.classList.remove('shake')
    void node.offsetWidth
    node.classList.add('shake')
  }

  focus(crate: number): void {
    this.crateNodes[crate]?.focus()
  }

  private makeCrate(spec: CrateSpec, index: number): HTMLButtonElement {
    const node = document.createElement('button')
    node.type = 'button'
    node.className = spec.cap < 4 ? 'crate basket' : 'crate'
    node.dataset['crate'] = String(index)
    node.innerHTML = '<span class="box"></span><span class="tag"></span><span class="lid"></span>'
    this.crateNodes.push(node)
    return node
  }

  private dress(chip: ChipView): void {
    let node = this.chipNodes.get(chip.id)
    if (node === undefined) {
      node = document.createElement('div')
      this.chipNodes.set(chip.id, node)
      this.root.append(node)
    }
    const look = chip.wrapped ? 'bag' : `${chip.kind}${chip.labelled ? '' : '?'}${chip.tinted ? '+' : ''}`
    if (node.dataset['look'] === look) return
    const opened = node.dataset['look'] === 'bag'
    node.dataset['look'] = look
    const good = GOODS[chip.kind]
    const place = PLACES[PLACE_OF[chip.kind] ?? 0]
    if (good === undefined || place === undefined) return
    if (chip.wrapped) {
      node.className = 'chip bag'
      node.innerHTML = `<div class="face"><svg viewBox="0 0 48 48" aria-hidden="true">${BAG_ART}</svg></div>`
      return
    }
    node.className = `chip ${chip.labelled ? `p-${place.id}${chip.tinted ? '' : ' neutral'}` : 'plain'}${opened ? ' opened' : ''}`
    node.innerHTML = `<div class="face">${goodSvg(good.id)}<i>${chip.labelled ? placeSvg(place.id) : '?'}</i></div>`
  }

  /** Picks the number of rows that gives the largest chips. */
  private measure(): void {
    const view = this.view
    if (view === null) return
    const width = this.root.clientWidth
    const height = this.root.clientHeight
    const count = view.specs.length
    let best = { chip: 0, rows: 1 }
    for (let rows = 1; rows <= 3; rows += 1) {
      const columns = Math.ceil(count / rows)
      const byWidth = (width - (columns + 1) * 6) / columns - 10
      const byHeight = (height / rows - FOOT - LIFT - 14) / (3 * PITCH + 1)
      const chip = Math.min(MOST_CHIP, byWidth, byHeight)
      // Two rows of nearly the same size fill a phone better than one long row.
      if (chip > best.chip * 0.93) best = { chip, rows }
    }
    this.chip = Math.max(24, Math.floor(best.chip))
    this.columns = Math.ceil(count / best.rows)
    const crateWidth = this.chip + 10
    const tall = (cap: number) => (cap - 1) * this.chip * PITCH + this.chip + FOOT + 8
    const rowHeight = Math.min(height / best.rows, tall(4) + LIFT + 34)
    const top = (height - rowHeight * best.rows) / 2
    this.spots = view.specs.map((spec, index) => {
      const row = Math.floor(index / this.columns)
      const inRow = Math.min(this.columns, count - row * this.columns)
      const gap = Math.min(26, (width - inRow * crateWidth) / (inRow + 1))
      const left = (width - inRow * crateWidth - (inRow - 1) * gap) / 2
      const box = tall(spec.cap)
      return {
        x: left + (index % this.columns) * (crateWidth + gap),
        y: top + (row + 1) * rowHeight - box - 6,
        width: crateWidth,
        height: box,
      }
    })
    this.root.style.setProperty('--size', `${this.chip}px`)
    // A narrow crate has room for the mark of its place only; the name stands in the row above.
    this.root.classList.toggle('narrow', this.chip < 52)
    this.root.querySelectorAll('.shelf').forEach((node) => node.remove())
    for (let row = 0; row < best.rows; row += 1) {
      const shelf = document.createElement('div')
      shelf.className = 'shelf'
      shelf.style.top = `${top + (row + 1) * rowHeight - 7}px`
      this.root.prepend(shelf)
    }
  }

  private place(): void {
    const view = this.view
    if (view === null) return
    view.crates.forEach((crate, index) => {
      const spot = this.spots[index]
      const node = this.crateNodes[index]
      if (spot === undefined || node === undefined) return
      node.style.transform = `translate(${spot.x}px, ${spot.y}px)`
      node.style.width = `${spot.width}px`
      node.style.height = `${spot.height}px`
      crate.chips.forEach((chip, at) => {
        const chipNode = this.chipNodes.get(chip.id)
        if (chipNode === undefined) return
        const held = this.drag?.crate === index && at >= crate.chips.length - this.drag.count ? this.drag : null
        const up = this.lifted?.crate === index && at >= crate.chips.length - this.lifted.count
        const x = spot.x + 5 + (held?.dx ?? 0)
        const y = spot.y + spot.height - FOOT - 3 - this.chip - at * this.chip * PITCH + (held?.dy ?? 0) - (up ? LIFT : 0)
        chipNode.classList.toggle('held', held !== null)
        chipNode.classList.toggle('up', up)
        chipNode.classList.toggle('shut', crate.closed !== null)
        chipNode.style.zIndex = String(held !== null || up ? 60 + at : 10 + at)
        chipNode.style.transform = `translate(${x}px, ${y}px)`
      })
    })
  }

  private crateOf(target: EventTarget | null): number | null {
    const node = target instanceof Element ? target.closest('[data-crate]') : null
    return node instanceof HTMLElement ? Number(node.dataset['crate']) : null
  }

  /** The crate at a point, with some room around it for a thumb. */
  private crateAt(x: number, y: number, slack: number): number | null {
    const box = this.root.getBoundingClientRect()
    let best: { index: number; far: number } | null = null
    this.spots.forEach((spot, index) => {
      const dx = Math.abs(x - box.left - spot.x - spot.width / 2) - spot.width / 2
      const dy = Math.max(spot.y - (y - box.top), y - box.top - spot.y - spot.height)
      const far = Math.max(dx, dy)
      if (far <= slack && (best === null || far < best.far)) best = { index, far }
    })
    return (best as { index: number } | null)?.index ?? null
  }

  private down(event: PointerEvent): void {
    if (this.drag !== null || event.button !== 0) return
    const crate = this.crateAt(event.clientX, event.clientY, 12)
    if (crate === null) return
    this.root.setPointerCapture(event.pointerId)
    this.drag = { crate, pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, count: 0 }
  }

  private move(event: PointerEvent): void {
    const drag = this.drag
    if (drag === null || drag.pointer !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (drag.count === 0) {
      if (Math.hypot(dx, dy) < 9) return
      drag.count = this.events.grab(drag.crate)
      if (drag.count === 0) return
      this.lifted = null
    }
    drag.dx = dx
    // The goods ride a little above the finger, so that the thumb does not hide them.
    drag.dy = dy - (event.pointerType === 'touch' ? 26 : 6)
    this.place()
  }

  private up(event: PointerEvent, finished: boolean): void {
    const drag = this.drag
    if (drag === null || drag.pointer !== event.pointerId) return
    this.drag = null
    if (drag.count === 0) {
      if (finished && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 24) this.events.tap(drag.crate)
      return
    }
    const to = finished ? this.crateAt(event.clientX, event.clientY - 10, 28) : null
    this.events.drop(drag.crate, to === drag.crate ? null : to)
  }

  private arrows(event: KeyboardEvent): void {
    const crate = this.crateOf(event.target)
    if (crate === null) return
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -this.columns, ArrowDown: this.columns }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = Math.max(0, Math.min(this.crateNodes.length - 1, crate + step))
    this.focus(next)
  }
}
