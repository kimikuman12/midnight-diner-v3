# MIDNIGHT DINER v3 — spot what the dark swapped in the same diner car before dawn: 12 cars, 96 dishes, 48 passengers, 12 ranks

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v3/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v3/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A night train serves supper while the dark quietly swaps nine things in every
diner car. The two panels show the **same car** — before and after the swap.
Ring every difference before dawn.

![Twin diner panels, four swaps ringed](screenshots/1-play.png)
![Twelve cars to dawn](screenshots/2-cars.png)
![Twelve ranks, dish collection, passengers](screenshots/3-ranks.png)

## What's inside

- **12 cars** — Soup Sleeper to Dawn Diner, each with its own timer and 9 swaps
- **96 dishes** — 12 bases × 8 midnight preparations, all named in the data tables
- **48 passengers** — named, hatted, each with a favourite dish
- **12 ranks** — Dishwasher up to Grand Conductor as you ring swaps
- **9 swap kinds** per car: lamp colour, picture scene, passenger hat, dish
  colour, sun-becomes-moon, jar colour, clock hands, plant flowers, luggage stripe
- Paw hints from the conductor cat, wrong-click time penalty, score and rank HUD

## Play

Open `game/index.html` in any browser (self-contained, no dependencies), or:

```sh
node main.ts --serve   # http://localhost:8080
node main.ts --check   # verify 12 / 96 / 48 / 12 counts
node main.ts           # writes out/summary.json + out/index.html
node render-shots.mjs  # re-render screenshots/ (stdlib-only PNG encoder)
```

## v3 notes

v3 iterates the same system as v1/v2 and fixes their measured weak point:
bright cream field instead of a dark one, dense twin panels edge-to-edge,
large distinct entities everywhere, busy HUD strip only (found counter matches
the rings on screen), no caption band, and the conductor cat small inside each
panel instead of occluding the centre.

MIT licensed — see [LICENSE](LICENSE).
