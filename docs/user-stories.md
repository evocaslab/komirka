# What it promises

Reviewed against the code on 2026-12-26.

Each goal has the lines that confirm it and the name of the test that proves each line.

## Index

| Id   | Goal                        | Who    | Status |
| ---- | --------------------------- | ------ | ------ |
| US-1 | put every level away        | player | built  |
| US-2 | learn where food keeps best | player | built  |
| US-3 | get endless levels that fit | player | built  |
| US-4 | trust the save              | player | built  |

## US-1: put every level away

```yaml
schema: 1
id: US-1
actor: player
goal: put every level away
why: no level asks for luck or for paid help
status: built
accept:
  - gwt: Given a hard level, when the hints are followed from the start, then it is put away.
    test: the hint leads from the start of a hard level to its end
  - gwt: Given a dead end, when a hint is asked for, then it says how far to step back, and that works.
    test: a hint from a dead end says how far to step back, and that step works
proof:
  cmd: pnpm check
```

## US-2: learn where food keeps best

```yaml
schema: 1
id: US-2
actor: player
goal: learn where food keeps best
why: the knowledge is used at home
status: built
accept:
  - gwt: Given any food of the game, when it is looked up, then it has a picture, a fact and a source.
    test: every good has a picture, a fact and a source
  - gwt: Given a food that was mixed up, when endless levels follow, then it returns sooner than a known one.
    test: a food that is mixed up comes back sooner than one that is known
proof:
  cmd: pnpm check
```

## US-3: get endless levels that fit

```yaml
schema: 1
id: US-3
actor: player
goal: get endless levels that fit
why: calm for one, a challenge for another, with no clock
status: built
accept:
  - gwt: Given simulated weak, middle and strong players, when they play on, then each settles at a share they manage alone.
    test: weak, middle and strong players all settle at 65 to 88 % on their own in the adaptive pace
proof:
  cmd: pnpm check
```

## US-4: trust the save

```yaml
schema: 1
id: US-4
actor: player
goal: trust the save
why: a damaged file must not cost the progress
status: built
accept:
  - gwt: Given a damaged save, when it is opened, then it is refused, and a good one is kept.
    test: a damaged save is refused, a good one is kept
proof:
  cmd: pnpm check
```
