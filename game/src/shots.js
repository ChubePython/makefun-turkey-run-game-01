// Gobble Getaway — screenshot scenes behind ?shot=title|farm|kitchen|end.
// One job: set a fresh world to the named scene by playing the real rules
// forward with a simple autopilot, so each screenshot is what a short game
// really looks like and the same seed always gives the same frame. Nothing
// here is a mock: the turkey jumps, dodges, eats corn and gets caught by the
// same step function the player drives.
import { STEP } from './config.js';
import { stepWorld, runFor } from './world.js';

const START_SECONDS = 4;
const FARM_SECONDS = 8;
const KITCHEN_TARGET_M = 1210;
const KITCHEN_WAIT_SECONDS = 90;
const END_LIMIT_SECONDS = 600;

// The autopilot: jump ground hazards 110 px out (the arc clears traps and
// ovens), dash under a dropping knife when on the ground and nothing is
// ahead. The end scene's pilot jumps late, like a hurried player, so it is
// caught out once the kitchen heats up.
function autopilot(world, late) {
  const t = world.turkey;
  let jump = false;
  let dash = false;
  let groundAhead = false;
  const trigger = late ? 40 : 110;
  for (const h of world.hazards) {
    if (!h.active) continue;
    if (h.kind !== 'knife' && h.x > t.x && h.x - t.x < trigger && t.onGround) jump = true;
    if (h.kind !== 'knife' && h.x > t.x && h.x - t.x < 170) groundAhead = true;
    if (!late && h.kind === 'knife' && h.dropping && t.onGround
      && Math.abs(h.x + h.w / 2 - t.x) < 60 && h.y > t.y - 150 && h.y < t.y) dash = true;
  }
  if (groundAhead) dash = false;
  return { left: false, right: true, jump, dash, hide: false };
}

function runAutopilot(world, seconds, late) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, autopilot(world, late), STEP);
    if (world.over || world.won) break;
  }
  return world;
}

// Set `world` to the named scene and return the screen to draw over it, the
// best score to show, and a banner for the play scenes.
export function stageShot(name, world) {
  if (name === 'farm') {
    runAutopilot(world, FARM_SECONDS, false);
    return { screen: 'play', best: 0, banner: '' };
  }
  if (name === 'kitchen') {
    // Run until mid-kitchen (about 1150 m) and stop there: the ovens, the
    // hotter palette and the faster farmer are all on screen, and the run is
    // still in progress — running the full 90 s would win the game first.
    const steps = Math.round(KITCHEN_WAIT_SECONDS / STEP);
    for (let i = 0; i < steps; i += 1) {
      stepWorld(world, autopilot(world, false), STEP);
      if (world.stage === 1 && world.distance >= KITCHEN_TARGET_M) break;
      if (world.over || world.won) break;
    }
    return { screen: 'play', best: world.score, banner: 'INTO THE KITCHEN!' };
  }
  if (name === 'end') {
    runAutopilot(world, END_LIMIT_SECONDS, true);
    return { screen: world.won ? 'won' : 'over', best: world.score, banner: '' };
  }
  // Title (and anything unknown): a few seconds of the farmer stalking in.
  runFor(world, { left: false, right: false, jump: false, dash: false, hide: false }, START_SECONDS);
  return { screen: 'title', best: 0, banner: '' };
}
