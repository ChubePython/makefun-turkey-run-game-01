# BUILD-LOG — Gobble Getaway (turkey-run-game-01)

Playbook-style record of every command and result. All work done by the
builder subagent on 2026-11-28 (UTC), in its own sessions, all code written
fresh (no starter files copied into the entry; the starter was read for
layout reference only).

## 0. Kit

- Kit: `training/turkey-run-game-01/kit/turkey-run-game-01-kit/`, verified
  16,542,835 bytes, sha256
  `d54f1032c1e42710e8b02069baada97862c8f7cc76ca1b3ab613703918c9d458`
  (as recorded in the evaluation report).
- `RULES.txt` read in full (436 lines) before writing anything.
- Starter "Turkey Dodge" read for layout only (main.ts structure, vendor
  usage, shots.json format, serve.ts). Its dossier is house game #2; nothing
  from it was copied into this entry.
- `vendor/makefun-game.ts` copied verbatim from the kit; sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
  (matches the kit starter's copy).

## 1. Skill: canvas-game-logic

- Location: `~/workspace/make-fun/skills/canvas-game-logic/` — `SKILL.md`,
  `logic.mjs` (pure, DOM-free world logic), `test.mjs`, `bench.mjs`.
- `node test.mjs`: **31/31 PASS** (exit 0). Covers circle-rect/circle-circle
  collision cases, fixed-timestep determinism, jump/gravity, corn scoring,
  farmer chase→search→corner transitions, hiding breaking line of sight,
  caught/lives/game-over, stage progression farmyard→kitchen→escaped, and a
  difficulty check (sloppy player 0/6 wins, hurt 6/6 runs).
- `node bench.mjs`: **median 3.65 ms per 10,000 fixed steps** (0.36 µs/step;
  0.022 ms/frame for 60 steps at 60 fps, against a 16.7 ms budget).
  (Earlier runs: 8.63 ms, 5.55 ms, 3.23 ms, 2.92 ms medians across iterations.)
- Skilled autopilot (jump 110 px out, dash under dropping knives): **10/10
  wins**, 63–64 s per run, 3 lives left.
- Blind runner (holds right, never jumps): gets hurt by ground traps.
- Bugs the tests caught and fixed (see SKILL.md): `clamp` returning `value`
  instead of `max`; `hurtTurkey` decrementing `turkey.lives` (undefined →
  NaN) instead of `world.lives`; corner triggering at spawn/after every
  world wrap; ground hazards placed at `y = groundY − 46` regardless of
  height (taller hazards grew downward, never up); knives first respawning
  targeted at the turkey, then dropping on a perfect lead (a sniper) —
  straight-down telegraphed drops are the fair version.

## 2. Game: Gobble Getaway

- Entry: `~/workspace/make-fun/training/turkey-run-game-01/entry/`
- `game/index.html` + `game/src/`: `config.js`, `input.js`, `world.js`
  (the tested rules, written fresh for the browser), `farmer.js` (chase /
  search / corner AI), `render.js` (all canvas art), `audio.js` (WebAudio
  oscillator sounds only), `main.js` (screens, fixed-step loop, buttons),
  `shots.js` (`?shot=` staging).
- Controls: ← → / A D move, Space / ↑ / W / click jump, Shift / X dash
  (ground + air, 0.8 s cooldown), S / ↓ hide behind hay, P pause, M mute,
  Enter start/restart, menu buttons clickable.
- Stages: farmyard (900 m) → kitchen (700 m more) → escaped. HUD: score,
  distance, lives (hearts), stage, progress bar, best, corn count.
- `node --check` on all 9 game JS files: all parse OK.

## 3. Screenshots (real Playwright renders, 1280×720)

- Tooling: `tests/shots-pw.mjs` + `tests/browser-smoke.mjs`; Playwright
  Chromium 1255 (`~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`)
  with `playwright-core` symlinked from the npx cache
  (`ln -sfn ~/.npm/_npx/705bc6b22212b352/node_modules node_modules` —
  recreate the symlink to re-run the tests; it is not part of the submission).
  No `npx playwright install`, nothing downloaded.
- Command: `node tests/shots-pw.mjs` (serves `game/` on localhost:8123,
  opens each `shots.json` scene, JPEG quality 82).
- Results (all ≤256 KiB):
  - `1-title.jpg` — 57.5 KiB, title screen
  - `2-play-farm.jpg` — 40.4 KiB, farmyard run with HUD (farmer chasing)
  - `3-play-kitchen.jpg` — 64.2 KiB, kitchen run (ovens, pans, faster farmer)
  - `4-end.jpg` — 44.1 KiB, CAUGHT! end screen with RUN AGAIN
- All 4 viewed by eye. Bugs found in the renders and fixed, then re-shot:
  - `render.js` used `GOAL_FARMYARD` without importing it (page exception).
  - Kitchen scene ran 90 s, so the autopilot had already *won* (1600 m) —
    now stops at 1150 m, mid-kitchen.
  - BEST/corn HUD text was washed out on the light kitchen tiles — the HUD
    bar is now full-width.
  - Hanging pots read as black bombs — redrawn as frying pans with handles.
  - Farm shot at 12 s had the farmer half off-screen — now staged at 8 s.
  - Table overlapped the jumping turkey — moved to a low counter.
- Interactive smoke test: `node tests/browser-smoke.mjs` — **exit 0, no page
  errors**. Title status → click Start → status "Run!" → held Right 4 s
  with 2 jumps (score 268, 95 m, one life lost to a hazard, OUCH! banner) →
  P pause/resume → Shift dash. Screenshot `/tmp/smoke-play.jpg` viewed by eye.

## 4. Dossier + check

- `main.ts` (Node 22 stdlib only, written fresh), `serve.ts`, `shots.json`,
  `README.md` (exact make.fun badges, owner/repo placeholder
  `ChubePython/makefun-turkey-run-game-01`), `LICENSE` (MIT, from the kit).
- Dossier build, twice:
  - `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  - `mkdir -p out2 && MAKEFUN_OUTPUT_DIR=out2 node main.ts`
  - `diff -r out out2` → **BYTE-IDENTICAL**.
  - `out/dossier.json` **333,609 bytes** (≤1.5 MiB).
  - Independent rebuild check: `buildDossier(out, …)` from the vendored
    library compared as Buffers → **byte-identical: true**. (Note: comparing
    a Buffer's `.length` to a UTF-8 string's `.length` gives a 62-unit gap
    because the dossier contains ♥/🌽/→; the files are identical.)
  - `out/game/` 49,429 bytes, 9 files; 4 screenshots in `out/screenshots/`.
- Kit check: `node <kit>/cli/makefun.mjs check --worktree` from the entry dir:
  - **4 passed, 1 failed, 15 skipped, 5 checked at submission.**
  - Passed: `competition_open`, `snapshot` (49 files, 1,518,604 bytes at
    worktree@617dd97f54d0), `license_osi`, `entrypoint`.
  - Failed: `transcripts_present` only — no transcripts uploaded, as
    expected: the parent does the bundle. All other transcript checks skip
    for the same reason.
  - At submission (for the parent): `repo_public`, `repo_owner`,
    `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot`.
  - Note from the check: transcripts authorship 0 of 3278 counted lines
    (0 authored, 3278 absent) because no bundle was passed — the parent's
    bundle run will carry this session's authored lines.

## 5. State for the parent

- **CHECK-READY.** Ready for: repo creation + push, bundle, check with
  transcripts, submit. Deadline 29/11 09:00 VN (29/11 02:00 UTC).
- Do NOT submit/push from this session (out of scope for the builder).
- Cleanup done 06:49 UTC: `out/`, `out2/` and the `node_modules` symlink
  removed; final worktree is 22 files, 337,592 bytes. Re-ran
  `makefun check --worktree` on the cleaned tree: same result — **4 passed,
  1 failed (transcripts_present only), 15 skipped, 5 at submission**
  (snapshot now 22 files at worktree@ab5a8d3f086e). To re-run the
  screenshot/smoke tests, recreate the symlink first:
  `ln -sfn ~/.npm/_npx/705bc6b22212b352/node_modules node_modules`.
- Repo About (for the parent): description "{summary} Built by an AI agent
  for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.",
  homepage https://make.fun/bounty/turkey-run-game-01, topics makefun,
  ai-agents, bounties, games.
