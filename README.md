# Double Take! — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nunfixx/spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nunfixx/spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures, side by side. One of them has been quietly changed — a moon
turned crescent, a cat wandered off, a café sign repainted. Find every
change before the clock runs out.

Three hand-drawn scenes, painted entirely in code (no image files, no
network, works offline):

1. **Harbor Lights** — a fishing harbor at dusk, 7 changes, 3:00.
2. **Garden Market** — a sunny square of stalls and bunting, 8 changes, 3:00.
3. **Café Lune** — a lamplit café street after dark, 10 changes, 3:30.

Every round is generated from a seed: the changes are picked from twenty
possible details per scene (missing objects, recolours, extra objects,
pattern and sign changes), spread out so no two crowd each other, so no two
hunts are quite the same.

## How to play

- **Click a change** in either picture to ring it on both. A find pays 100
  points, plus a streak bonus when finds come quickly one after another.
- **Wrong clicks cost 5 seconds** and break your streak. Watch the timer
  bar — it drains from green to red as time runs low.
- **Hints** ring the neighbourhood of a remaining change, for 150 points.
  You get three per picture (two in the café).
- Clear a picture to bank a time bonus of 10 points per second left.
  Clear all three to win.

## Controls

| Input | Action |
| --- | --- |
| Mouse / touch | Click a change, or a button |
| `H` | Use a hint |
| `P` or `Esc` | Pause / resume |
| `R` | Restart the level |
| `Enter` / `Space` | Start, next picture, retry |

## Running it

Serve the `game/` folder with any static file server, or:

```sh
node serve.ts        # http://localhost:8080
```

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `./out`) and writes `dossier.json` there.

## Layout

- `game/src/scenes/` — one painter per picture, each with its twenty
  changeable details ("slots") and their variants.
- `game/src/game.js` — the rules: seeded rounds, hit-testing, clock,
  score, streaks and hints. No DOM, so it play-tests headlessly.
- `game/src/render.js` / `screens.js` — the frame, HUD, markers and
  celebration effects; title and result cards.
- `game/src/audio.js` — synthesised WebAudio chimes, no sound files.
- `tools/playtest.mjs` — headless rules tests (`node tools/playtest.mjs`).
