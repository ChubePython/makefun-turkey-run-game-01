[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ChubePython/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ChubePython/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Getaway — a turkey escape game

Thanksgiving is coming — and you are the dinner. Outrun the farmer, dodge
the falling carving knives, jump the pitchfork fences, hide in the hay, and
escape through the kitchen's back door before you end up on the platter.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) and play in desktop Chrome, offline, with keyboard
and mouse — no network request, no build step.

- **Move:** ← → or A / D
- **Jump:** Space, ↑, W, or click on the field
- **Dash:** Shift or X — a burst of speed, on the ground or mid-jump
- **Hide:** S or ↓, standing still behind a hay bale — the farmer loses you
- **Pause:** P — **Mute:** M — **Start / restart:** Enter or the buttons

## The game

- **Two stages, getting harder:** the farmyard (fences, hay bales, corn,
  a farmer who chases) → the kitchen (hot ovens, faster falling knives,
  a faster farmer).
- **A farmer with a mind of his own:** he *chases* when he sees you,
  *searches* the last place he saw you when you slip away or hide, and
  *corners* you when he gets between you and open ground.
- **Hazards with fair tells:** knives hang and sway before they drop, so a
  running turkey clears them and a stopped one is hit; ovens glow hot.
- **Score, distance, lives:** corn is +50, distance ticks up as you run;
  3 lives, a knockback and brief invulnerability on every hit.
- **Endings:** caught (game over) or escaped (through the back door), both
  with a restart.

## Structure

- `game/index.html` — the page, canvas only
- `game/src/config.js` — sizes, palette, tuning, keys
- `game/src/input.js` — keyboard + mouse input
- `game/src/world.js` — the world: fixed-step rules, hazards, scoring
- `game/src/farmer.js` — the farmer's chase/search/corner AI
- `game/src/render.js` — all the canvas art and the screens
- `game/src/audio.js` — WebAudio synth sounds (oscillators only)
- `game/src/main.js` — screens, game loop, events, buttons
- `game/src/shots.js` — the `?shot=` scenes the screenshots were taken from
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes
  the dossier with the vendored make.fun library)
- `screenshots/` — 4 real renders of this game's own code: title, farmyard
  run, kitchen run, caught end screen

The world logic is the tested `canvas-game-logic` skill: fixed 1/60 s steps,
a seeded RNG, 31/31 deterministic tests passing, 3.65 ms median per 10,000
steps.

## License

MIT — see [LICENSE](LICENSE).
