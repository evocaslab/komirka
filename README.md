# Komirka / Комірка

**Play:** <https://games.evocaslab.com/komirka/>

**How to play** (on that site): [English](docs/guide/en.md), [Українською](docs/guide/uk.md), [По-русски](docs/guide/ru.md).

**English** · [Українською](#українською)

A calm sorting game. Shopping lies mixed up in crates; put together what is kept in the same place at home. While you
play you learn where food really keeps best, and you can print that as a sheet for the fridge door.

![A level of Komirka on a phone: crates of food, the places they belong to, and the buttons](docs/screenshot.png)

- 42 levels, then endless ones made on your device. Every level is proven solvable.
- Endless levels fit the player: undos, hints and restarts count, time never does. Or choose calm or harder.
- Foods you mix up come back sooner; foods you know rest.
- Free undo and hints. No lives, no clocks, nothing locked.
- Works offline, on a small phone, with touch, mouse or keyboard. Ukrainian, English and Russian.
- Every fact names its source, with the date it was read: [docs/FACTS.md](docs/FACTS.md).

Status: beta. It can be played from start to end; texts and difficulty may still change.

## Privacy

Nothing leaves your device. The game has no accounts, ads, analytics or cookies, and sends no data anywhere. Progress is
kept in the browser's own storage on the device; clearing the site data deletes it, and the menu can save it to a file.
Whoever hosts the page sees an ordinary request for its files, as with any website. The links to sources open other
sites, which have their own rules.

## Quick start

Node 24 or newer and pnpm.

```bash
pnpm install
pnpm dev      # build and serve on http://127.0.0.1:5199/
pnpm check    # types, tests, build
pnpm levels   # make the levels again after a change of rules or recipes
pnpm facts    # write docs/FACTS.md again after a change of facts
pnpm players  # simulated players on endless levels
```

`dist/` is a plain static site with relative paths, so it can live in any folder of any web server. In a top-level
folder named `komirka` (except on `github.io`) the game's menu also shows “All games”, a link to the folder above, where
our list of games is.

## How this is built

Komirka is made with AI agents: they wrote the code, the texts and the drawings under a person's direction. The rules,
the levels and the texts are held by tests. How and why it is made this way: [docs/DESIGN.md](docs/DESIGN.md).

## More

- [ARCHITECTURE.md](ARCHITECTURE.md): where things are and what keeps them whole.
- [What it promises](docs/user-stories.md), with the test for each promise, and [why](docs/decisions/) it is built so.
- [CHANGELOG.md](CHANGELOG.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md).

## License

MIT or Apache-2.0, as you like: [LICENSE](LICENSE). The name and the icon are not part of it: [TRADEMARKS.md](TRADEMARKS.md).

---

## Українською

Спокійна гра на сортування. Покупки лежать упереміш у ящиках; складіть разом те, що вдома зберігають в одному місці.
Граючи, ви дізнаєтеся, де продукти справді зберігаються найкраще, і зможете надрукувати це аркушем на холодильник.

- 42 рівні, а далі рівні без кінця, які гра складає на вашому пристрої. Кожен рівень перевірено: його можна пройти.
- Рівні без кінця підлаштовуються під гравця: зважають на скасування, підказки й початки спочатку, але ніколи на час.
  Можна вибрати спокійніші або складніші.
- Продукти, які ви плутаєте, повертаються частіше, а знайомі відпочивають.
- Скасування й підказки безкоштовні. Без життів, без годинника, нічого не замкнено.
- Працює без інтернету, на малому телефоні, дотиком, мишею чи клавіатурою. Українською, англійською та російською.
- Кожен факт має джерело й дату, коли його прочитано: [docs/FACTS.md](docs/FACTS.md).

### Приватність

Нічого не залишає вашого пристрою. У грі немає облікових записів, реклами, аналітики чи кукі, і вона нікуди не надсилає
даних. Поступ зберігається в самому браузері; якщо очистити дані сайту, він зникне, а в меню його можна зберегти у файл.
Той, хто розміщує сторінку, бачить звичайний запит на її файли, як на будь-якому сайті. Посилання на джерела відкривають
інші сайти, у яких свої правила.

### Як це зроблено

Комірку створено за допомогою ШІ-агентів: вони написали код, тексти й малюнки під керівництвом людини. Правила, рівні й
тексти перевіряють тести.
