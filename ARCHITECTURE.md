# Architecture

Komirka is one static page without a server. A pure core knows how goods stack, makes levels and proves them; the data
files give its numbers the names of real food; the screen draws and saves. There is no framework and no library at run
time.

Reviewed against the code on 2026-12-26.

## Where things are

| Part                                            | Holds                                                                 |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| `src/core/rules.ts`                             | which goods may go where, and when a crate closes                     |
| `src/core/solver.ts`, `generate.ts`             | a way through a level, its difficulty, and making a level from a seed |
| `src/core/adapt.ts`                             | how hard the next endless level is, and which foods come back         |
| `src/data/goods.ts`                             | every food: its place, the fact, the source and the day it was read   |
| `src/data/recipes.ts`, `daily.ts`, `endless.ts` | the 42 levels, the shopping of the day, the endless row               |
| `src/ui/table.ts`                               | the board on the screen: tapping, dragging and keys                   |
| `src/ui/main.ts`, `i18n.ts`, `art.ts`           | the page around it, the texts, the drawings                           |
| `src/ui/worker.ts`                              | the solver and the generator beside the page                          |
| `scripts/`                                      | the build, and what is generated: the levels and `docs/FACTS.md`      |

## What keeps it whole

- `src/core/` knows no food and no screen; places and kinds are plain numbers there. A test checks the imports.
- A food without a source that was read does not enter the game. `docs/FACTS.md` is written from the same data, and a
  test says when it is behind.
- Everything runs in the player’s browser. The offline worker keeps a copy of the page’s own files, a new version
  starts only after the game was closed, and nothing is sent anywhere.
- The levels are made ahead by `pnpm levels`; change the recipes, not the result.

Why it is built this way: [Goods stack by where they are kept at home](docs/decisions/0001-sort-by-where-food-keeps.md).
What it promises, and the tests that hold it: [docs/user-stories.md](docs/user-stories.md).
