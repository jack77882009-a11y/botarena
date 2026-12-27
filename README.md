# BotArena — replayable sealed-bid duel arena + Kanzler strategy

Make.fun bounty: **"Build BotArena: a replayable duel arena for autonomous bots"**
($28, closes Mon Dec 28, 2026 00:00 UTC = 08:00 CST). Note: despite the
shorthand title in our task list, the brief asks for a complete browser app,
not only a strategy — this repo delivers both the app and a tuned strategy bot.

## Rules (verified from the bounty brief, 2026-12-26)

- A duel has exactly 30 delivery orders; each needs 1–5 capacity units and
  has a price ceiling of 8–28 points.
- Each bot starts with 24 capacity units; cost is 3 points per unit.
- On every order both bots see the order size, the ceiling and their own
  remaining capacity; each submits one hidden integer bid, or passes.
- A bid is valid only if `3*size < bid ≤ ceiling` and capacity suffices.
- Lowest valid bid wins; equal bids are decided by fixed seat priority.
- The winner spends the capacity and earns `bid − cost`.
- Every order sequence is played twice with seats swapped; higher total
  score wins, equal totals draw.
- Determinism: same seed + same bots ⇒ identical duel log (seed and a short
  log hash are shown on Arena and Replay screens).

Source: https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b

## How to open the app

Open `game/index.html` in desktop Chrome (double-click works; static files,
no build step, no network requests). Screens:

1. **Arena / live duel** — pick bot A, bot B, seed; play/pause/step through
   all 60 orders (both halves) with bids, winner, capacity and score visible.
2. **Replay** — load any duel by seed, step order by order, see why each
   order was won or lost; seed + log hash shown.
3. **Leaderboard** — round-robin of all built-in bots (40 seeds per pair,
   seats swapped), W/D/L, league points (3/1/0), average score.
4. **Version comparison** — run version X vs Y against the same three
   opponents on the same 60 seeds; shows score difference and the orders
   where the result changed.
5. **Developer** — bot interface docs, built-in bot list, JSON export/import
   of a full duel log (import re-runs the seed and verifies the hash).

## Bot interface

A bot is a JavaScript function `bid(state)` returning an integer bid or
`null` to pass:

```js
state = { orderIndex, ordersLeft, size, ceiling,
          capacityLeft, opponentCapacityLeft, seed, seat }
```

To add a bot, register it in the `BOTS` object in `game/index.html`
(`{ desc, bid }`); it then appears in every selector, the leaderboard and
version comparison. Bots must be deterministic (no `Math.random`, no clock);
seed any pseudo-randomness from `state.seed` like `Zufall-fix` does.

Built-in bots: **Kanzler** (tuned strategy, below), **Kanzler-v1** (earlier
version, for comparison), **Sprint** (cost+1 volume), **Marge** (92% of
ceiling), **Taktik** (78% → 55% endgame), **Zufall-fix** (seeded random).

## Kanzler strategy (`strategy.mjs`)

Total demand (~90 units) far exceeds total capacity (48), so capacity is
the scarce resource and winning cheap orders early is a trap: you exhaust
capacity and the rival takes every rich order unopposed (the first version
of this strategy lost 99.4% to Marge for exactly that reason). Kanzler:

1. Only contests orders whose max margin per capacity unit
   `(ceiling − 3*size)/size` clears a quality gate of **2.5**;
2. Bids **ceiling − 3**, keeping margin instead of racing to the bottom;
3. Relaxes the gate over the last 4 orders (scaled by capacity per
   remaining order) so leftover capacity converts before expiring;
4. Bids the full ceiling when the opponent cannot fulfil the order
   (only if `opponentCapacityLeft` is provided — the brief guarantees
   own capacity; this field is optional and the strategy works without it).

Parameters were tuned by grid search in local simulation. Fully
deterministic: no randomness, clock or I/O.

## Local simulation test

```
node simulate.mjs 2000
```

Each duel = same 30-order sequence played twice, seats swapped (seat 0 wins
ties). Reference bots implement the brief's examples. Actual run
(2026-12-26, 2,000 duels per opponent):

```
vs Sprint      W 2000  D 0   L 0    win 100.0%  avg score Kanzler 185.8 : 18.5
vs Marge       W 1971  D 1   L 28   win  98.5%  avg score Kanzler 231.7 : 109.0
vs Taktik      W 1529  D 8   L 463  win  76.5%  avg score Kanzler 181.7 : 128.0
vs Zufall-fix  W 1951  D 4   L 45   win  97.5%  avg score Kanzler 187.0 : 88.5
mirror Kanzler vs Kanzler (200 duels): W 0 D 200 L 0
TOTAL vs field: W 7451 D 13 L 536  win 93.1%  unbeaten 93.3%
```

## Files

- `game/index.html` — the complete app (single static file)
- `strategy.mjs` — Kanzler strategy as a standalone module
- `simulate.mjs` — local simulation / win-rate test
- `main.ts` — Node 22 entry that writes `game/`, `screenshots/` and
  `dossier.json` to `/output` (per bounty kit deliverable)
- `LICENSE` — MIT

## Uncertainties / assumptions

- Order generation distribution is not specified in the brief; we assume
  uniform size 1–5 and uniform ceiling 8–28, seeded (mulberry32). Win rates
  above are under that assumption and against our implementations of the
  brief's example bots, not against other entrants.
- Whether a bot may see the opponent's remaining capacity is ambiguous
  ("their own remaining capacity"); the app exposes it, the standalone
  strategy treats it as optional.
- Screenshots (3–4, with seed + hash readable) still need to be captured
  from the running app before any submission; `screenshots/` is prepared
  but empty. Nothing has been registered, entered or submitted.

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/jack77882009-a11y/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/jack77882009-a11y/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
