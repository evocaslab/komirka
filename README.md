# Komirka / Комірка

A calm sorting game. Shopping lies mixed up in crates; put together what is kept in the same place at home. While you
play you learn where food really keeps best, and you can print that as a sheet for the fridge door.

Спокійна гра: розкладіть покупки туди, де їх справді варто тримати.

- 42 levels and endless ones; every level is proven solvable.
- Free undo and hints. No ads, accounts, tracking, lives or clocks.
- Works offline, on a small phone, with touch, mouse or keyboard. Ukrainian and English.
- Every fact names its source: [docs/FACTS.md](docs/FACTS.md).

## Work on it

Node 24 or newer and pnpm.

```bash
pnpm install
pnpm dev      # build and serve on http://127.0.0.1:5199/
pnpm check    # types, tests, build
pnpm levels   # make the levels again after a change of rules or recipes
pnpm facts    # write docs/FACTS.md again after a change of facts
```

How and why it is made this way: [docs/DESIGN.md](docs/DESIGN.md).

## License

MIT or Apache-2.0, as you like.
