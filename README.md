# Golden Hour Cup

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/HALCYON1803/golden-hour-cup-v3/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/HALCYON1803/golden-hour-cup-v3/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

**Golden Hour Cup** — the cup final at golden hour, played from the boots of
one striker. You are **J. Lark, number 11** of the Harbour Lights, chasing a
hat-trick against the Ember Rovers at **Lantern Bay Arena** while the sun goes
down over the bay and 24,800 people sing.

## The one rule

**Three-Pass Momentum.** Three good passes fill the meter — lose the ball and
it empties. A full meter turns your next shot into a **Power Shot**: the ball
flies with a trail, the keeper dives, and it almost always goes in.

## The match

- One clock: **90:00**, then **golden goal** if it is level.
- The story of the final: Lark 9', Okafor 14', Lark 78', Lark 83' (power shot)
  — Harbour Lights 3–1 Ember Rovers. Shots 13–10, passes 15–17, possession
  50%–50%, saves 9–10, crowd peak 100 dB.
- The danger man is **Bram Okafor 10** of the Ember Rovers. Stop him, feed
  **Diaz 10** on the wing, and let Lark finish it.

## How to play

- **WASD / arrows** — move Lark. **X** — pass. **Space** — shoot.
  **Shift** — dribble burst (costs stamina). **P** — pause. **R** — restart.
- The three buttons at the bottom are clickable: the game plays with mouse
  alone as well as keyboard.
- Open `game/index.html` in a desktop browser — no network, no build step.

## Play it locally

```sh
node serve.ts            # game/ on http://localhost:8080
```

The four screenshots are the game's own staged scenes, at
`/?shot=cover|momentum|powershot|fulltime&seed=1`. The dossier is built with
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Screenshots

1. **Cover** — kick-off at golden hour, you are J. Lark 11.
2. **Momentum** — 77:00, 1–1, meter 2/3, Diaz 10 is open: pass now.
3. **Power Shot** — 83:00, meter full, the ball is flying and the keeper dives.
4. **Full Time** — 3–1, the cup is yours, hat-trick hero Lark 11.

Built for [best-soccer-game-20261207-1600](https://make.fun/bounty/best-soccer-game-20261207-1600)
on make.fun. All art, names and code are original.
