# Komirka: instructions for AI agents

- `pnpm check` passes before every commit. After a change in `src/core` or `src/data/recipes.ts` run `pnpm levels`; after a
  change in `src/data/goods.ts` run `pnpm facts`.
- `src/core` stays pure: no browser, no names of goods, seeded chance only.
- A fact enters the game only with a source that was read and says it. Where good sources disagree, leave the food out.
- Kind to the player: no ads, accounts, tracking, lives, clocks, streaks or locked levels. Undo and hints are free.
- Colour is never the only sign. Every text exists in Ukrainian and English.
- No run-time dependencies; the first load stays under 200 kB.
- Original art, texts and levels only.

## Development flow

T0 commit: `git commit`, after `pnpm check`. T2 landing: `just q-check` on the branch merged with `main`. Never
`--no-verify`; WIP is pushed. An unlanded branch first merges `origin/main first`, then continues, and lands only by
the dev flow.
