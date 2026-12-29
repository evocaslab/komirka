import { aim, knots, learn, NO_HELP, onOwn, PACES } from '../core/adapt.ts'
import type { Help, Pace } from '../core/adapt.ts'
import { answer } from '../core/brain.ts'
import type { Question, Reply } from '../core/brain.ts'
import { apply, carried, isClosed, isDone, refusal, runLength, topPlace, usefulMoves } from '../core/rules.ts'
import type { Board, Move, Rules } from '../core/rules.ts'
import type { Level } from '../core/generate.ts'
import { seeded, shuffled } from '../core/rng.ts'
import { GOODS, LANGS, PLACES, PLACE_OF, SOURCES } from '../data/goods.ts'
import type { SourceId } from '../data/goods.ts'
import { daily, dateKey } from '../data/daily.ts'
import { endless as nextEndless } from '../data/endless.ts'
import { CHAPTERS, CHAPTER_SIZE } from '../data/recipes.ts'
import levelData from '../data/levels.json'
import { dailySvg, goodSvg, ICONS, placeSvg } from './art.ts'
import { moves as movesText, say } from './i18n.ts'
import type { Key } from './i18n.ts'
import { menuHref } from './menu.ts'
import { load, parse, store, write } from './store.ts'
import type { Game, LabelMode } from './store.ts'
import { play } from './sound.ts'
import { Table } from './table.ts'

const LEVELS = levelData as unknown as readonly Level[]
/** A good loses its label after it was put right in this many levels. */
const KNOWN_AFTER = 2
/** The first levels show the places by colour too; after them the food itself has to be read. */
const COLOURED = 2

const byId = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id)
  if (node === null) throw new Error(`no #${id}`)
  return node as T
}

const saved = load()
const allGames = menuHref(location)
const t = (key: Key, values?: Record<string, string | number>) => say(saved.lang, key, values)
const placeName = (place: number) => PLACES[place]?.name[saved.lang] ?? ''
const goodName = (kind: number) => GOODS[kind]?.name[saved.lang] ?? ''

// --- thinking beside the page -------------------------------------------------------------------------------------

const waiting = new Map<number, { question: Question; resolve: (reply: Reply) => void }>()
let asked = 0
let worker = startWorker()

/** Some frames and browsers refuse a worker, at once or a moment later. Then the page thinks by itself. */
function startWorker(): Worker | null {
  try {
    const next = new Worker('worker.js')
    next.addEventListener('message', (event: MessageEvent<{ id: number; reply: Reply }>) => {
      waiting.get(event.data.id)?.resolve(event.data.reply)
      waiting.delete(event.data.id)
    })
    next.addEventListener('error', () => {
      worker = null
      for (const [id, { question, resolve }] of waiting) {
        waiting.delete(id)
        resolve(answer(question))
      }
    })
    return next
  } catch {
    return null
  }
}
function ask(question: Question): Promise<Reply> {
  asked += 1
  const id = asked
  return new Promise((resolve) => {
    if (worker === null) {
      // First the words "thinking" and the last move are drawn, then the page is busy.
      setTimeout(() => resolve(answer(question)), 60)
      return
    }
    waiting.set(id, { question, resolve })
    worker.postMessage({ id, question })
  })
}

// --- the game in progress -----------------------------------------------------------------------------------------

let game: Game
let rules: Rules
/** Boards since the last restart, oldest first; `ids` runs along with them and names every single good. */
let past: Board[] = []
let ids: number[][] = []
let picked: number | null = null
let peek = false
let hinted: Move | null = null
let lesson = false
let celebrating = false

const board = (): Board => past[past.length - 1] as Board

function replay(): void {
  let now = game.level.board
  let next = 0
  const start = now.map((crate) => crate.goods.map(() => next++))
  ids = start.map((row) => [...row])
  past = [now]
  for (const move of game.log) {
    if (move === null) {
      now = game.level.board
      past = [now]
      ids = start.map((row) => [...row])
      continue
    }
    const count = carried(rules, now, move)
    now = apply(rules, now, move)
    past.push(now)
    const taken = ids[move.from]?.splice(-count) ?? []
    ids[move.to]?.push(...taken)
  }
}

function open(next: Game): void {
  game = next
  rules = { specs: game.level.specs, placeOf: PLACE_OF }
  saved.game = game
  if (game.day !== undefined) saved.today = game
  picked = null
  announce('')
  peek = false
  hinted = null
  celebrating = false
  replay()
  if (isDone(rules, board())) {
    game.log = []
    replay()
  }
  table.reset()
  lesson = game.index === 0 && saved.done['0'] === undefined
  greet()
  draw()
  store(saved)
}

function kindsIn(level: Level): number[] {
  return [...new Set(level.board.flatMap((crate) => crate.goods))]
}

/** Some goods the player knows well come without a label, so that there is something to remember. */
function chooseUnlabelled(level: Level, place: number): number[] {
  if (saved.labels === 'never') return kindsIn(level)
  if (saved.labels === 'always' || place < COLOURED) return []
  const known = kindsIn(level).filter((kind) => (saved.known[GOODS[kind]?.id ?? ''] ?? 0) >= KNOWN_AFTER)
  const most = place < CHAPTER_SIZE ? 2 : place < CHAPTER_SIZE * 4 ? 4 : Math.ceil(kindsIn(level).length / 2)
  return shuffled(seeded(level.seed), known).slice(0, most)
}

function openLevel(index: number): void {
  const level = LEVELS[index]
  if (level === undefined) return
  open({ index, endless: null, level, log: [], unlabelled: chooseUnlabelled(level, index) })
}

const today = () => dateKey(new Date())
let bringing = false

/** Goes on with today's shopping or brings it in; the level in play waits beside it. */
async function openDaily(): Promise<void> {
  if (bringing) return
  const date = today()
  const left = game.day === undefined ? game : saved.aside
  if (saved.today?.day === date) {
    saved.aside = left
    if (saved.today !== game || isDone(rules, board())) open(saved.today)
    return
  }
  bringing = true
  tell(t('making'))
  const { recipe, seed } = daily(date)
  const reply = await ask({ ask: 'level', recipe, placeOf: PLACE_OF, seed })
  bringing = false
  if (reply.kind !== 'level') {
    tell(t('makeFailed'))
    return
  }
  saved.aside = left
  open({ index: null, endless: null, day: date, level: reply.level, log: [], unlabelled: chooseUnlabelled(reply.level, CHAPTER_SIZE) })
}

/** After the day's shopping: back to the level that was left, or to the next one. */
function leaveDaily(): void {
  const { aside } = saved
  saved.aside = null
  if (aside !== null) open(aside)
  else goOn()
}

/** The next level of the list, or an endless one when all of them are put away. */
function goOn(): void {
  const index = nextLevel()
  if (index === null) void openEndless()
  else openLevel(index)
}

let ahead: { readonly mark: string; readonly reply: Promise<Reply> } | null = null

/** Made for this player: as tangled as the undos and hints so far suggest, with the foods that are due. */
function makeEndless(): Promise<Reply> {
  const mark = `${saved.count} ${saved.skill.rated} ${saved.pace}`
  if (ahead?.mark === mark) return ahead.reply
  const seed = Math.floor(Math.random() * 2 ** 31)
  const trace = (kind: number) => {
    const id = GOODS[kind]?.id ?? ''
    const seen = saved.seen[id]
    return { right: saved.known[id] ?? 0, ago: seen === undefined ? null : saved.count - seen }
  }
  const recipe = nextEndless(aim(saved.skill, saved.pace, saved.gentle), trace, seeded(seed))
  ahead = { mark, reply: ask({ ask: 'level', recipe, placeOf: PLACE_OF, seed }) }
  return ahead.reply
}

async function openEndless(): Promise<void> {
  if (bringing) return
  bringing = true
  // A level left in trouble says as much as one that was finished with help.
  if (game.endless !== null && !isDone(rules, board()) && !onOwn(help())) rate(false)
  tell(t('making'))
  const reply = await makeEndless()
  ahead = null
  bringing = false
  if (reply.kind !== 'level') {
    tell(t('makeFailed'))
    return
  }
  open({ index: null, endless: PACES.indexOf(saved.pace), level: reply.level, log: [], unlabelled: chooseUnlabelled(reply.level, 99) })
}

const help = (): Help => game.help ?? NO_HELP

function lean(on: keyof Help): void {
  game.help = { ...help(), [on]: help()[on] + 1 }
}

/** Moves the skill number, once a level. */
function rate(own: boolean): void {
  if (game.again === true) return
  game.again = true
  saved.skill = learn(saved.skill, knots(game.level.ease), own)
  saved.gentle = !own
}

function slip(kind: number, right: number): void {
  const id = GOODS[kind]?.id ?? ''
  saved.known[id] = Math.min(right, saved.known[id] ?? 0)
  if (!game.slips?.includes(kind)) game.slips = [...(game.slips ?? []), kind]
}

/** The words for a helper the player meets for the first time, wherever that is. */
function newHelper(): Key | undefined {
  const here: [Key, boolean][] = [
    ['basket', game.level.specs.some((spec) => spec.cap < 4)],
    ['labelled', game.level.specs.some((spec) => spec.only !== undefined)],
    ['bags', game.level.board.some((crate) => crate.wrapped > 0)],
  ]
  return here.find(([key, there]) => there && !saved.met.includes(key))?.[0]
}

/** The first words of a level: only what is new in it. */
function greet(): void {
  const places = placesHere()
  const news = places.find((place) => !saved.met.includes(PLACES[place]?.id ?? ''))
  const index = game.index
  const helper = newHelper()
  if (lesson) {
    tell(t('teachPick', { good: t('topGood') }))
  } else if (helper !== undefined) {
    tell(t(helper))
    saved.met.push(helper)
  } else if (news !== undefined && index !== 0) {
    tellPlace(news, true)
  } else if (!coloured() && saved.labels === 'learn' && !saved.met.includes('noColour')) {
    tell(t('noColour'))
    saved.met.push('noColour')
  } else if (game.unlabelled.length > 0 && saved.labels === 'learn' && !saved.met.includes('unlabelled')) {
    tell(t('noLabels'))
    saved.met.push('unlabelled')
  } else {
    tell(index === 0 || index === 1 ? t('teachGoal') : '')
  }
  for (const place of places) {
    const id = PLACES[place]?.id
    if (id !== undefined && !saved.met.includes(id)) saved.met.push(id)
  }
}

function placesHere(): number[] {
  return [...new Set(kindsIn(game.level).map((kind) => PLACE_OF[kind] ?? 0))].sort((a, b) => a - b)
}

// --- moves --------------------------------------------------------------------------------------------------------

const table = new Table(byId('table'), { tap, grab, drop })

function canPick(crate: number): boolean {
  return (board()[crate]?.goods.length ?? 0) > 0 && !isClosed(rules, board(), crate) && !celebrating
}

function tap(crate: number): void {
  if (celebrating) return
  if (picked === null) {
    if (!canPick(crate)) return
    pick(crate)
    return
  }
  if (picked === crate) {
    putBack()
    draw()
    return
  }
  tryMove({ from: picked, to: crate }, true)
}

function pick(crate: number): void {
  picked = crate
  play('put', false)
  const goods = board()[crate]?.goods ?? []
  const count = runLength(rules, board()[crate] ?? { goods: [], wrapped: 0 })
  if (lesson) tell(t('teachPut'))
  else name(goods.slice(-count))
  announce(t('picked', { goods: goods.slice(-count).map(goodName).join(', ') }))
  draw()
}

/** Goods are in the hand no more: the word for the ear says where they went. */
function announcePut(crate: number, goods: readonly number[]): void {
  announce(t('put', { crate: crateName(crate), goods: goods.map(goodName).join(', ') }))
}

function putBack(): void {
  const crate = picked === null ? undefined : board()[picked]
  if (picked !== null && crate !== undefined) announcePut(picked, crate.goods.slice(-runLength(rules, crate)))
  picked = null
}

/** The food in the hand, by name: the picture is small, the word is sure. */
function name(kinds: readonly number[]): void {
  if (!coloured()) tell(`<b>${[...new Set(kinds)].map(goodName).join(', ')}</b>`)
}

function grab(crate: number): number {
  if (!canPick(crate)) return 0
  picked = null
  announce('')
  const count = runLength(rules, board()[crate] as Board[number])
  if (!lesson) name(board()[crate]?.goods.slice(-count) ?? [])
  return count
}

function drop(from: number, to: number | null): void {
  if (to === null) draw()
  else tryMove({ from, to }, false)
}

function tryMove(move: Move, tapped: boolean): void {
  const why = refusal(rules, board(), move)
  if (why === null) {
    make(move)
    return
  }
  const explained = explain(move, why)
  putBack()
  if (!explained && tapped && canPick(move.to)) {
    // Tapping another crate that does not fit simply means "this one instead".
    pick(move.to)
    return
  }
  if (why !== 'closed') table.shake(move.to)
  draw()
}

/** Says why goods do not go together when the player could not see it on the labels. */
function explain(move: Move, why: string): boolean {
  if (why === 'full') tell(t('noRoom'))
  if (why === 'label') tell(t('onlyFor', { place: placeName(rules.specs[move.to]?.only ?? 0) }))
  if (why !== 'place' && why !== 'label') return false
  const tops = [move.from, move.to].map((crate) => board()[crate]?.goods.at(-1)).filter((kind) => kind !== undefined)
  const mixedUp = peek ? undefined : tops.find((kind) => game.unlabelled.includes(kind))
  if (mixedUp === undefined) {
    if (why === 'place') tell(t('notSame'))
    return why === 'label'
  }
  const good = GOODS[mixedUp]
  if (good === undefined) return false
  game.unlabelled = game.unlabelled.filter((kind) => kind !== mixedUp)
  slip(mixedUp, 0)
  tell(`<b>${good.name[saved.lang]}: ${PLACES[PLACE_OF[mixedUp] ?? 0]?.to[saved.lang]}.</b> ${good.fact[saved.lang]}`)
  store(saved)
  return true
}

function make(move: Move): void {
  picked = null
  hinted = null
  game.log.push(move)
  const before = board()
  announcePut(move.to, before[move.from]?.goods.slice(-carried(rules, before, move)) ?? [])
  replay()
  const closes = isClosed(rules, board(), move.to) && !isClosed(rules, before, move.to)
  play(closes ? 'close' : 'put', saved.sound)
  if (closes) sparkle(move.to)
  tell(lesson ? t('teachGoal') : '')
  draw()
  store(saved)
  if (isDone(rules, board())) void finish()
  else if (usefulMoves(rules, board()).length === 0) void offerWayBack()
}

function undo(): void {
  if (game.log.length === 0 || celebrating) return
  picked = null
  announce('')
  hinted = null
  game.log.pop()
  lean('undos')
  replay()
  tell('')
  draw()
  store(saved)
}

function restart(): void {
  if (past.length < 2 || celebrating) return
  picked = null
  announce('')
  hinted = null
  game.log.push(null)
  lean('restarts')
  replay()
  tell('')
  draw()
  store(saved)
}

function stepBack(count: number): void {
  // The game showed how far to go, so this is one hint and no undos.
  const before = help()
  for (let i = 0; i < count; i += 1) undo()
  game.help = { ...before, hints: before.hints + 1 }
  store(saved)
}

async function offerWayBack(): Promise<void> {
  const mark = game.log.length
  const reply = await ask({ ask: 'way', rules, past })
  if (mark !== game.log.length || reply.kind !== 'way') return
  tell(t('stuck', { n: movesText(saved.lang, reply.back) }), { text: t('back'), run: () => stepBack(reply.back) })
}

async function hint(): Promise<void> {
  if (celebrating) return
  if (hinted !== null) {
    make(hinted)
    return
  }
  putBack()
  draw()
  const mark = game.log.length
  const patience = setTimeout(() => tell(t('hintWait')), 250)
  const reply = await ask({ ask: 'way', rules, past })
  clearTimeout(patience)
  if (mark !== game.log.length || picked !== null) return
  if (reply.kind !== 'way') {
    tell(t('hintNone'))
  } else if (reply.back > 0) {
    tell(t('hintBack', { n: movesText(saved.lang, reply.back) }), { text: t('back'), run: () => stepBack(reply.back) })
  } else {
    hinted = reply.move
    lean('hints')
    store(saved)
    const top = board()[reply.move.from]?.goods.at(-1)
    const place = topPlace(rules, board()[reply.move.from] as Board[number])
    tell(t('hintMove', { good: `<b>${goodName(top ?? 0)}</b> (${placeName(place)})` }))
    draw()
  }
}

// --- the end of a level -------------------------------------------------------------------------------------------

async function finish(): Promise<void> {
  celebrating = true
  play('done', saved.sound)
  const count = past.length - 1
  if (game.day !== undefined && !saved.days.includes(game.day)) saved.days.push(game.day)
  drawDaily()
  const first = game.index !== null && saved.done[String(game.index)] === undefined
  if (game.index !== null) {
    const key = String(game.index)
    saved.done[key] = Math.min(count, saved.done[key] ?? Infinity)
  }
  for (const kind of kindsIn(game.level)) {
    const id = GOODS[kind]?.id ?? ''
    if (!game.slips?.includes(kind)) saved.known[id] = (saved.known[id] ?? 0) + 1
    saved.seen[id] = saved.count + 1
  }
  saved.count += 1
  rate(onOwn(help()))
  lesson = false
  store(saved)
  // The next one is made while the fact is read.
  if (game.endless !== null || nextLevel() === null) void makeEndless()
  const ended = game
  await new Promise((resolve) => setTimeout(resolve, 1000))
  if (game === ended) showWon(first)
}

/** One fact a level: the one of the day, or about the good of this level that was shown least. */
function factOfLevel(): number {
  const kinds = kindsIn(game.level)
  const told = (kind: number) => saved.told[GOODS[kind]?.id ?? ''] ?? 0
  const kind =
    game.day !== undefined
      ? daily(game.day).good
      : kinds.reduce((best, next) => (told(next) < told(best) ? next : best), kinds[0] ?? 0)
  saved.told[GOODS[kind]?.id ?? ''] = told(kind) + 1
  store(saved)
  return kind
}

function showWon(first: boolean): void {
  const good = GOODS[factOfLevel()]
  if (good === undefined) return
  const place = PLACES.find((entry) => entry.id === good.place)
  const last = game.index === LEVELS.length - 1
  const chapterEnd = game.index !== null && first && (game.index + 1) % CHAPTER_SIZE === 0
  const goesOn = last && nextLevel() === null
  const extra = game.day !== undefined ? t('dailyDays', { n: saved.days.length }) : goesOn ? t('wonAll') : chapterEnd ? t('wonChapter') : ''
  const sheet = byId<HTMLDialogElement>('won')
  sheet.innerHTML = `
    <h2>${t('won')}</h2>
    <div class="fact p-${good.place}">${goodSvg(good.id)}<p><b>${good.name[saved.lang]}: ${place?.to[saved.lang]}</b><br>${good.fact[saved.lang]}</p></div>
    ${extra === '' ? '' : `<p class="quiet">${extra}</p>`}
    <div class="row"><button type="button" data-do="again">${t('again')}</button>
    <button type="button" class="main" data-do="next" autofocus>${game.day !== undefined ? t('toLevels') : game.index === null ? t('more') : t('next')}</button></div>`
  sheet.showModal()
  // Focus on the button scrolls a long sheet down; it is read from its first line.
  sheet.scrollTop = 0
  // The tidy crates move up and stay in sight above the sheet.
  const covered = byId('table').getBoundingClientRect().bottom - (innerHeight - sheet.offsetHeight - 20)
  if (covered > 0) byId('table').style.marginBottom = `${covered}px`
}

function afterWon(what: string): void {
  byId<HTMLDialogElement>('won').close()
  byId('table').style.marginBottom = ''
  if (what === 'again') open({ ...game, log: [], unlabelled: [...game.unlabelled], again: true })
  else if (game.day !== undefined) leaveDaily()
  else if (game.endless !== null) void openEndless()
  else if (game.index === LEVELS.length - 1) goOn()
  else openLevel((game.index ?? 0) + 1)
}

function sparkle(crate: number): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const node = document.querySelector(`[data-crate="${crate}"]`)
  const root = byId('table')
  if (node === null) return
  const box = node.getBoundingClientRect()
  const home = root.getBoundingClientRect()
  for (let i = 0; i < 10; i += 1) {
    const dot = document.createElement('span')
    dot.className = 'dot'
    root.append(dot)
    const x = box.left - home.left + box.width / 2
    const y = box.top - home.top + 18
    const angle = Math.PI * (1.08 + (i / 9) * 0.84)
    const far = 34 + (i % 3) * 14
    const animation = dot.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far}px) scale(.3)`, opacity: 0 },
      ],
      { duration: 620, delay: 120, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' },
    )
    animation.onfinish = () => dot.remove()
  }
}

// --- drawing ------------------------------------------------------------------------------------------------------

const crateName = (index: number): string => t((rules.specs[index]?.cap ?? 4) < 4 ? 'basketName' : 'crate', { n: index + 1 })

function speak(index: number): string {
  const crate = board()[index]
  const spec = rules.specs[index]
  if (crate === undefined || spec === undefined) return ''
  const name = crateName(index)
  const only = spec.only === undefined ? '' : `, ${t('crateOnly', { place: placeName(spec.only) })}`
  if (isClosed(rules, board(), index)) return `${name}: ${t('crateClosed', { place: placeName(topPlace(rules, crate)) })}`
  if (crate.goods.length === 0) return `${name}${only}: ${t('crateEmpty')}`
  const goods = crate.goods.map((kind, at) => {
    if (at < crate.wrapped) return t('bag')
    return `${goodName(kind)} (${isLabelled(kind) ? placeName(PLACE_OF[kind] ?? 0) : t('noLabel')})`
  })
  return `${name}${only}, ${t('fromTop', { goods: goods.reverse().join(', ') })}`
}

/** Whether goods lie there in the colours of their places. */
const coloured = () => peek || saved.labels === 'always' || (saved.labels === 'learn' && game.index !== null && game.index < COLOURED)

const isLabelled = (kind: number) => peek || !game.unlabelled.includes(kind)

function draw(): void {
  const now = board()
  const lifted = picked === null ? null : { crate: picked, count: runLength(rules, now[picked] as Board[number]) }
  table.show(
    {
      specs: rules.specs,
      crates: now.map((crate, index) => {
        const closed = isClosed(rules, now, index)
        return {
          closed: closed ? topPlace(rules, crate) : null,
          chips: crate.goods.map((kind, at) => ({
            id: ids[index]?.[at] ?? 0,
            kind,
            wrapped: at < crate.wrapped,
            labelled: closed || isLabelled(kind),
            tinted: closed || coloured(),
          })),
        }
      }),
      placeNames: PLACES.map((place) => place.name[saved.lang]),
      spoken: now.map((_, index) => speak(index)),
    },
    lifted,
  )
  if (isDone(rules, now)) table.glow([])
  else if (hinted !== null) table.glow([hinted.from, hinted.to])
  else if (lesson) table.glow(picked === null ? lessonPick() : lessonPut(picked))
  else table.glow([])

  const index = game.index
  byId('name').innerHTML =
    game.day !== undefined
      ? `<b>${t('daily')}</b><span>${dayText(game.day)}</span>`
      : index === null
      ? `<b>${t('endless')}</b><span>${t(PACES[game.endless ?? 1] ?? 'adaptive')}</span>`
      : `<b>${t('level')} ${index + 1}</b><span>${CHAPTERS[Math.floor(index / CHAPTER_SIZE)]?.[saved.lang]}</span>`
  drawPlaces(now)
  drawDaily()
  byId<HTMLButtonElement>('undo').disabled = game.log.length === 0
  byId<HTMLButtonElement>('restart').disabled = past.length < 2
  const labels = byId<HTMLButtonElement>('labels')
  labels.disabled = !peek && coloured() && game.unlabelled.length === 0
  labels.setAttribute('aria-pressed', String(peek))
}

const dayText = (date: string) =>
  new Intl.DateTimeFormat(saved.lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date))

/** A dot says that today's shopping is still there; it asks for nothing. */
function drawDaily(): void {
  const fresh = !saved.days.includes(today())
  byId('daily').classList.toggle('new', fresh)
  byId('daily').setAttribute('aria-label', `${t('daily')}. ${t(fresh ? 'dailyNew' : 'dailyDone')}`)
}

function lessonPick(): number[] {
  const move = usefulMoves(rules, board())[0]
  const hintMove = lessonMove ?? move
  return hintMove === undefined ? [] : [hintMove.from]
}

function lessonPut(from: number): number[] {
  if (lessonMove?.from === from) return [lessonMove.to]
  return usefulMoves(rules, board()).filter((move) => move.from === from).map((move) => move.to).slice(0, 1)
}

let lessonMove: Move | null = null
let lessonFor = ''

/** In the first level the way is shown step by step, always the real one. */
async function lead(): Promise<void> {
  const mark = `${game.log.length}`
  if (!lesson || lessonFor === mark || isDone(rules, board())) return
  lessonFor = mark
  lessonMove = null
  const reply = await ask({ ask: 'way', rules, past })
  if (!lesson || lessonFor !== mark || reply.kind !== 'way') return
  if (reply.back > 0) {
    tell(t('stuck', { n: movesText(saved.lang, reply.back) }), { text: t('back'), run: () => stepBack(reply.back) })
    return
  }
  lessonMove = reply.move
  if (game.log.length === 0) tell(t('teachPick', { good: `<b>${goodName(board()[reply.move.from]?.goods.at(-1) ?? 0).toLowerCase()}</b>` }))
  table.glow(picked === null ? [reply.move.from] : lessonPut(picked))
}

function drawPlaces(now: Board): void {
  void lead()
  const total = new Map<number, number>()
  game.level.board.forEach((crate) =>
    crate.goods.forEach((kind) => {
      const place = PLACE_OF[kind] ?? 0
      total.set(place, (total.get(place) ?? 0) + 1)
    }),
  )
  const closed = new Map<number, number>()
  now.forEach((crate, index) => {
    if (!isClosed(rules, now, index)) return
    const place = topPlace(rules, crate)
    closed.set(place, (closed.get(place) ?? 0) + 1)
  })
  byId('places').innerHTML = placesHere()
    .map((place) => {
      const crates = Math.ceil((total.get(place) ?? 0) / 4)
      const ready = closed.get(place) ?? 0
      const ticks = Array.from({ length: crates }, (_, i) => `<i${i < ready ? ' class="full"' : ''}></i>`).join('')
      return `<button type="button" data-place="${place}" class="p-${PLACES[place]?.id}${ready === crates ? ' ready' : ''}"
        >${placeSvg(PLACES[place]?.id ?? '')}<span>${placeName(place)}</span><em>${ticks}</em></button>`
    })
    .join('')
}

let act: (() => void) | null = null

/** The one line of words under the board. It never covers the game. */
function tell(html: string, action?: { text: string; run: () => void }): void {
  act = action?.run ?? null
  byId('words').innerHTML = `<p>${html}</p>${action === undefined ? '' : `<button type="button">${action.text}</button>`}`
}

function tellPlace(place: number, fresh = false): void {
  const entry = PLACES[place]
  if (entry === undefined) return
  const why = entry.why[saved.lang]
  tell(fresh ? t('newPlace', { place: `<b>${entry.name[saved.lang]}</b>`, why }) : `<b>${entry.name[saved.lang]}.</b> ${why}`)
}

function announce(text: string): void {
  byId('spoken').textContent = text
}

// --- sheets -------------------------------------------------------------------------------------------------------

const sheetHead = (title: string) =>
  `<header><h2>${title}</h2><button type="button" class="round" data-do="close" aria-label="${t('close')}">${ICONS.close}</button></header>`

function choice(name: string, title: string, options: readonly (readonly [string, string])[], now: string): string {
  const buttons = options
    .map(([value, text]) => `<label><input type="radio" name="${name}" value="${value}"${value === now ? ' checked' : ''}><span>${text}</span></label>`)
    .join('')
  return `<fieldset><legend>${title}</legend>${buttons}</fieldset>`
}

function showMenu(): void {
  const sheet = byId<HTMLDialogElement>('menu-sheet')
  const chapters = CHAPTERS.map((name, chapter) => {
    const buttons = LEVELS.slice(chapter * CHAPTER_SIZE, (chapter + 1) * CHAPTER_SIZE)
      .map((_, i) => {
        const index = chapter * CHAPTER_SIZE + i
        const done = saved.done[String(index)] !== undefined
        const here = game.index === index
        return `<button type="button" data-level="${index}" class="${done ? 'done' : ''}"${here ? ' aria-current="true"' : ''}
          aria-label="${t('level')} ${index + 1}${done ? `, ${t('done')}` : ''}">${index + 1}</button>`
      })
      .join('')
    return `<h3>${name[saved.lang]}</h3><div class="levels">${buttons}</div>`
  }).join('')
  sheet.innerHTML = `${sheetHead(t('title'))}<div class="scroll">
    <button type="button" class="wide" data-do="book">${ICONS.book}<span>${t('book')}</span></button>
    <div class="day"><button type="button" class="wide${saved.days.includes(today()) ? '' : ' main'}" data-do="daily">${dailySvg()}<span>${t('daily')}, ${dayText(today())}</span></button>
    <p class="quiet">${t(saved.days.includes(today()) ? 'dailyDone' : 'dailyNew')}${saved.days.length === 0 ? '' : ` ${t('dailyDays', { n: saved.days.length })}`}</p></div>
    <div class="day"><button type="button" class="wide" data-do="endless">${ICONS.endless}<span>${t('endless')}</span></button>
    ${choice('pace', t('pace'), PACES.map((pace) => [pace, t(pace)] as const), saved.pace)}<p class="quiet">${t('endlessNote')}</p></div>
    ${chapters}
    <h3>${t('settings')}</h3>
    ${choice('lang', t('language'), [['uk', 'Українська'], ['en', 'English'], ['ru', 'Русский']], saved.lang)}
    ${choice('sound', t('sound'), [['off', t('off')], ['on', t('on')]], saved.sound ? 'on' : 'off')}
    ${choice('labels', t('labelMode'), [['learn', t('labelLearn')], ['always', t('labelAlways')], ['never', t('labelNever')]], saved.labels)}
    <div class="row"><button type="button" data-do="save">${t('save')}</button><button type="button" data-do="load">${t('load')}</button></div>
    <p class="quiet">${t(store(saved) ? 'about' : 'aboutUnsaved')}</p><p class="quiet keys">${t('keys')}</p></div>${allGames === null ? '' : `<footer><a class="wide" href="${allGames}">‹ ${t('allGames')}</a></footer>`}`
  if (!sheet.open) sheet.showModal()
  // The level in play is in sight when the list opens.
  sheet.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
}

function showBook(): void {
  const sheet = byId<HTMLDialogElement>('book-sheet')
  const used: SourceId[] = []
  const cite = (sources: readonly SourceId[]) =>
    sources
      .map((id) => {
        if (!used.includes(id)) used.push(id)
        return `<sup><a href="#src-${id}">${used.indexOf(id) + 1}</a></sup>`
      })
      .join('')
  const places = PLACES.map((place) => {
    const goods = GOODS.filter((good) => good.place === place.id)
      .map((good) => `<li>${goodSvg(good.id)}<p><b>${good.name[saved.lang]}.</b> ${good.fact[saved.lang]}${cite(good.sources)}</p></li>`)
      .join('')
    return `<section class="p-${place.id}"><h3>${placeSvg(place.id)}${place.name[saved.lang]}</h3><p>${place.why[saved.lang]}${cite(place.sources)}</p><ul>${goods}</ul></section>`
  }).join('')
  const sources = used
    .map((id) => `<li id="src-${id}"><a href="${SOURCES[id].url}" target="_blank" rel="noreferrer noopener">${SOURCES[id].title}</a></li>`)
    .join('')
  sheet.innerHTML = `${sheetHead(t('book'))}<div class="scroll"><p>${t('bookNote')}</p>${places}
    <h3 class="cites">${t('sources')}</h3><ol class="cites">${sources}</ol></div>
    <footer><button type="button" class="main" data-do="print">${t('print')}</button></footer>`
  sheet.showModal()
}

function saveFile(): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([write(saved)], { type: 'application/json' }))
  link.download = 'komirka.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function loadFile(): void {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'application/json'
  input.addEventListener('change', async () => {
    const next = parse((await input.files?.[0]?.text()) ?? '')
    if (next === null) {
      closeSheets()
      tell(t('loadBad'))
      return
    }
    Object.assign(saved, next)
    closeSheets()
    relabel()
    resume()
    tell(t('loaded'))
  })
  input.click()
}

function closeSheets(): void {
  document.querySelectorAll('dialog').forEach((sheet) => sheet.close())
}

function relabel(): void {
  document.documentElement.lang = saved.lang
  document.title = t('title')
  for (const id of ['undo', 'hint', 'labels', 'restart'] as const) byId(id).innerHTML = `${ICONS[id]}<span>${t(id)}</span>`
  byId('menu').innerHTML = ICONS.menu
  byId('menu').setAttribute('aria-label', t('menu'))
  byId('daily').innerHTML = dailySvg()
  byId('book').innerHTML = ICONS.book
  byId('book').setAttribute('aria-label', t('book'))
}

/** Null when every level is put away. */
function nextLevel(): number | null {
  const index = LEVELS.findIndex((_, i) => saved.done[String(i)] === undefined)
  return index < 0 ? null : index
}

// --- wiring -------------------------------------------------------------------------------------------------------

byId('undo').addEventListener('click', undo)
byId('hint').addEventListener('click', () => void hint())
byId('restart').addEventListener('click', restart)
byId('labels').addEventListener('click', () => {
  peek = !peek
  if (peek && !celebrating) {
    // Labels were needed: these foods come back sooner.
    const open = board().flatMap((crate, index) => (isClosed(rules, board(), index) ? [] : crate.goods))
    for (const kind of game.unlabelled) if (open.includes(kind)) slip(kind, 1)
    store(saved)
  }
  draw()
})
byId('menu').addEventListener('click', showMenu)
byId('book').addEventListener('click', showBook)
byId('daily').addEventListener('click', () => {
  if (!celebrating) void openDaily()
})
// A page left open overnight sees the new day.
document.addEventListener('visibilitychange', drawDaily)
byId('words').addEventListener('click', (event) => {
  if (event.target instanceof HTMLButtonElement) act?.()
})
byId('places').addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-place]') : null
  if (button !== null) tellPlace(Number(button.dataset['place']))
})

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLElement>('dialog button')
  if (button === null) return
  const { level } = button.dataset
  const what = button.dataset['do']
  if (level !== undefined) {
    closeSheets()
    openLevel(Number(level))
  } else if (what === 'endless') {
    closeSheets()
    void openEndless()
  } else if (what === 'close') button.closest('dialog')?.close()
  else if (what === 'next' || what === 'again') afterWon(what)
  else if (what === 'daily') {
    closeSheets()
    void openDaily()
  } else if (what === 'book') showBook()
  else if (what === 'print') print()
  else if (what === 'save') saveFile()
  else if (what === 'load') loadFile()
})

byId('menu-sheet').addEventListener('change', (event) => {
  if (!(event.target instanceof HTMLInputElement)) return
  const { name, value } = event.target
  if (name === 'sound') {
    saved.sound = value === 'on'
    play('close', saved.sound)
  }
  if (name === 'pace') saved.pace = value as Pace
  if (name === 'labels') {
    saved.labels = value as LabelMode
    game.unlabelled = chooseUnlabelled(game.level, game.index ?? (game.day === undefined ? 99 : CHAPTER_SIZE))
  }
  if (name === 'lang') {
    saved.lang = LANGS.find((lang) => lang === value) ?? 'uk'
    saved.langPicked = true
    relabel()
    tell('')
    showMenu()
  }
  store(saved)
  draw()
})

// Leaving the last word on the won sheet with Escape goes on to the next level, never to a dead board.
byId('won').addEventListener('cancel', (event) => {
  event.preventDefault()
  afterWon('next')
})

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]') !== null) return
  if (table.arrow(event)) return
  const digit = '1234567890'.indexOf(event.key)
  if (event.key.length === 1 && digit >= 0 && digit < rules.specs.length) {
    table.focus(digit)
    tap(digit)
    return
  }
  // By place on the keyboard, so that it works in the Ukrainian layout too.
  if (event.code === 'KeyU' || event.code === 'KeyZ') undo()
  else if (event.code === 'KeyH') void hint()
  else if (event.code === 'KeyR') restart()
  else if (event.code === 'KeyL') byId('labels').click()
  else if (event.key === 'Escape' && picked !== null) {
    putBack()
    draw()
  }
})

/** Goes on with the unfinished game; one that cannot be read gives way to the next level. */
function resume(): void {
  try {
    if (saved.game !== null) {
      open(saved.game)
      return
    }
  } catch {
    saved.game = null
  }
  openLevel(nextLevel() ?? LEVELS.length - 1)
}

/** The offline copy is an extra: where a frame refuses it, the game plays on without. */
async function keepOffline(): Promise<void> {
  try {
    await navigator.serviceWorker.register('sw.js')
  } catch {
    // Nothing to do: no secure address, or a closed frame.
  }
}

/** `?theme=dark` or `light` in the link; without it the page follows the system. */
function dress(): void {
  const theme = new URLSearchParams(location.search).get('theme')
  if (theme !== 'light' && theme !== 'dark') return
  document.documentElement.dataset['theme'] = theme
  // The bar of the browser takes the same colour.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    if (meta.media.includes(theme)) meta.media = ''
    else meta.remove()
  })
}

dress()
relabel()
resume()
void keepOffline()
