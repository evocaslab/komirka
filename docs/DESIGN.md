# Design

Komirka (Комірка: a small storeroom, and also a cell of a grid; in Russian "Кладовка") is a working name. A web search on 2026-12-26 found no
game or app called Komirka; domains and trade marks were not checked.

## What adults love in sorting games, and what spoils them

Read on 2026-12-26: store pages and review extracts, mostly through search summaries, not full review sets; except for the store
text in quote marks, the wording is ours. Lines marked *inference* are our reading, not something a source says.

| Kind | What pleases | What spoils it |
| --- | --- | --- |
| Pouring colours between tubes ([1], [2]) | Players call it relaxing: no penalty, no clock. *Inference:* one rule, and every full tube is a small finished thing. | Ads; an extra tube only for a video; late levels that players could not pass without it. *Inference:* abstract colours leave nothing behind. |
| Goods on shelves, three alike ([3]) | Cute goods and sounds. *Inference:* familiar things becoming tidy please more than coloured balls. | "Strict time limits" (the store page), pieces locked until an ad, pop-ups offering boosters, paying to pass a level, lost progress. |
| Stacks of hexagons ([4]) | Clear picture. *Inference:* the rhythm of pieces flying one after another. | Ads in the middle of a level, also after paying; one reviewer calls the leaderboard fake. |
| Parking and unblocking ([5]) | Easy and satisfying, says one review. | Ads; repeats after hundreds of levels; side games nobody asked for. |
| Tidying things at home ([6], [7]) | Calm, satisfying; a skip that costs nothing. | Guessing what the designer meant; hints that give nearly the whole answer away. |
| Merging (no source read) | *Inference:* the next new thing is always near. | *Inference:* waiting timers, a board that fills up. |

What we take: one rule, no clock, every full crate an event, real things, a hint that gives one step, free undo.

[1]: https://apps.apple.com/us/app/id1593801388
[2]: https://justuseapp.com/en/app/1593801388/water-sort-puzzle-sorting-game/reviews
[3]: https://apps.apple.com/us/app/id1658958534
[4]: https://apps.apple.com/gb/app/hexa-sort/id6463127238
[5]: https://www.appgamer.com/parking-jam-3d/reviews/
[6]: https://www.gamespew.com/2022/11/a-little-to-the-left-review/
[7]: https://www.cgmagonline.com/review/a-little-to-the-left-pc-review/

## Three concepts

1. **The storeroom (chosen).** Shopping lies mixed in crates. Goods stack only on goods that are *kept in the same place
   at home*. The fact is the rule itself, not a quiz beside the game. Plants do not change by country, so guides of
   universities hold in Ukraine too. Goods are pleasant to draw and to look at, and the knowledge is used every week.
2. **Household waste by bin.** Honest and useful, but what is taken differs by town and operator in Ukraine, so the game
   would be wrong for many players; and rubbish is a poor thing to look at for twenty minutes.
3. **History in time order.** Cards join into chains by date. Good for memory, but a wrong guess stops the hands, so it
   plays as an exam, not as tidying. It could be a later pack with a different joining rule.

## The rules

- Four goods fit in a crate, two in a small basket. The top goods of one place move together.
- They go onto a good of the same place or into an empty crate. A full crate of one place closes.
- New things come one a chapter: small basket, labelled crate, paper bags. Each is only a small change of the same rule.
- Every place has a colour, a mark and a word.
- **The food has to be read.** Two levels show the places by colour. From the third on all goods lie on one calm colour,
  with the small sign of their place; a good in the hand is named in words. A closed crate gets its colour back.
- **Labels fade.** A good put right in two levels may come without its label. Then the player has to remember. A wrong
  join costs nothing: the good gets its label back, and the line under the board says where it is kept and why. A button
  shows all labels at any time; a setting keeps them on for ever or hides them all. Recalling something keeps it in
  memory better than reading it again ([Roediger and Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)); that
  this game teaches as well as their tests did is not shown.

## Difficulty

`carelessWins` plays a level 300 times without a plan and counts how often it gets through; that share is the `ease` of
the level. The solver (best-first search) proves a way exists and, for all 42 levels, that no shorter one does. Chapters
rise to a peak in the sixth level and rest in the seventh. A test holds the order: from one level to the next, a careless
player needs at most about four times as many tries, and every seventh level is won carelessly at least 7 times in 10.
These are measures of the puzzle, not of people: nobody's win rate is behind them yet.

## Endless levels that fit

After level 42 the endless ones follow by themselves; the menu opens them from the first day. `src/core/adapt.ts` keeps
one number on the device: the *knots* (doublings of careless failures, log2 of 1/ease) this player gets through on their
own every second time. "On their own" means no hint, no restart and at most three undos, because trying a move and taking
it back is thinking. After each level the number moves by the difference between what happened and what was expected, as
in a chess rating. **Time is never looked at.** The next level aims at a share of levels put away on one's own: calm
88 %, adaptive 75 %, hard 55 %. After a level that took help the next aims at 92 %, whatever the setting.

`tests/players.ts` plays real endless levels as players who foresee a dead end 2, 6 or 9 times in 10. Three runs of
60 levels each, levels 21 to 60, share put away on their own (and mean knots of the levels):

| Player | Calm | Adaptive | Hard |
| --- | --- | --- | --- |
| weak | 89 % (0.7) | 83 % (0.9) | 68 % (1.9) |
| middle | 93 % (1.4) | 80 % (2.0) | 68 % (2.5) |
| strong | 96 % (1.5) | 82 % (2.5) | 76 % (3.8) |

A test holds the adaptive column between 65 and 88 % and the order of the knots. These players are a model; real ones
get tired, guess and learn.

**Foods come back by need.** A food that was mixed up, or whose label was called for, is due in the next level; every
level in which it went right doubles its rest, up to 32 levels. The places and foods of an endless level are chosen by
what is most due. The player sees no score for it.

## What gets dull after a week, and the answer

| Dull | Answer now | Answer later |
| --- | --- | --- |
| All goods are known | Labels fade, then "play from memory" | More packs: first aid kit, seeds and sowing months, history in time order |
| The same puzzle again | Three helpers that change the plan; endless levels that follow the player | A new helper with each pack |
| No reason to come today | The shopping of the day: made from the date, the same for everybody, one fact, a plain count of days | |
| Nothing to show for it | The handbook, and a sheet to print for the fridge door | Packs the player makes: own words, own places |
| Too easy or too hard | All levels are open from the start | Tune the chapters when people have played them |

No streaks, no daily duty, nothing locked. After each chapter the game says it is a good place to rest.

## Parts

- `src/core`: rules, solver, generator. No browser, no names; seeded.
- `src/data`: goods, facts, sources, recipes, and `levels.json`, written by `scripts/levels.ts`.
- `src/ui`: drawing, words, saving. The solver runs in a worker.

Nothing is loaded at run time. For building: `esbuild` (one file out of many, without a framework) and `typescript` (type
checks). No component library is used: a common one alone is heavier than this whole game.
The pouring rule is known from many games; the code here is new.
