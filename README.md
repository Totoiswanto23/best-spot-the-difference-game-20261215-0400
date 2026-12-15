# Double Take — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Totoiswanto23/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Totoiswanto23/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Two pictures. One is lying.**

Four hand-drawn twin scenes, 34 differences, all procedural canvas art — no
image files, no audio files, no network. A dusk lantern market where the tea
shop sign is spelled wrong, a harbour morning with a renamed boat, a rainy
reading nook with a clock that jumped an hour, and a glasshouse garden where
the bee has buzzed off. The big counter pill always tells you how many lies
are still hiding, found differences are ringed in green on **both** pictures
and named in the footer, and quick finds build a combo.

## How to play

- **Mouse:** click a difference in either picture to mark it. Found ones get a
  green ring and a ✓ on both twins; a wrong click costs 25 points and leaves
  a red cross.
- **Keyboard:** arrow keys move the gold crosshair (Shift = fine aim, it wraps
  between the two pictures), **Enter** or **Space** marks, **H** asks for a
  hint, **P** / **Esc** pauses, **M** mutes, **R** restarts the picture.
- **Scoring:** +100 per find, combo bonus up to +100 extra for finds under
  6 seconds apart, −25 per wrong click, 3 hints per picture at −30 each
  (a dashed gold ring pulses around one unfound difference).
- **Stars:** beat the picture's par time with at most 2 wrong clicks for
  3 stars; a time bonus is banked when you clear under par. Finish all four
  pictures for a campaign grade from S to D.

## The pictures

| Picture | Differences | Par |
| --- | ---: | ---: |
| Lantern Market | 8 | 2:30 |
| Harbor Morning | 8 | 2:40 |
| The Reading Nook | 9 | 3:00 |
| Glasshouse Garden | 9 | 3:10 |

## Run it

Static files, no build step, no dependencies:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static HTTP server. `main.ts` is the
make.fun entrypoint: it copies `game/` and `screenshots/` to `/output` and
writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`.

## Layout

- `game/src/config.js` — scenes, difference coordinates, scoring constants
- `game/src/world.js` — pure game rules (no DOM), driven by the smoke test
- `game/src/scenes.js` — the four procedural twin painters
- `game/src/render.js` — HUD counter pill, panels, markers, cards, buttons
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/shots.js` — screenshot staging for `?shot=start|play|action|end`
- `game/src/main.js` — input, fixed-step loop, shot mode

<sub>Entered on [make.fun](https://make.fun/?ref=r011v8ch&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
