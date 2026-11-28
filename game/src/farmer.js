// Gobble Getaway — the farmer: a three-state chase AI.
// One job: decide where the farmer runs and which state he is in.
// States: chase (he sees the turkey and runs at it), search (he lost it and
// walks to the last-seen spot to look around), corner (the turkey is against
// a wall with the farmer cutting off its escape, so he runs faster to close).
import { FARMER, WORLD } from './config.js';

export const CHASE = 'chase';
export const SEARCH = 'search';
export const CORNER = 'corner';

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

// Line of sight: close enough, and no hay bale standing between the two.
// A turkey hiding still behind a bale is invisible to him.
export function farmerSeesTurkey(world) {
  const t = world.turkey;
  const f = world.farmer;
  if (t.hidden && t.speedNow < 20) return false;
  const dx = t.x - f.x;
  const dy = t.y - f.y;
  if (dx * dx + dy * dy > FARMER.sightRange * FARMER.sightRange) return false;
  const sight = {
    x: Math.min(f.x, t.x),
    y: Math.min(f.y, t.y),
    w: Math.abs(dx) || 1,
    h: Math.abs(dy) || 1,
  };
  for (const bale of world.bales) {
    if (sight.x < bale.x + bale.w && sight.x + sight.w > bale.x
      && sight.y < bale.y + bale.h && sight.y + sight.h > bale.y) return false;
  }
  return true;
}

// Step the farmer one fixed step. Returns the events his state changes make
// ('farmer-search', 'farmer-chase', 'farmer-corner') for sound and feedback.
export function stepFarmer(world, dt) {
  const t = world.turkey;
  const f = world.farmer;
  const events = [];
  const boost = world.stage === 1 ? FARMER.kitchenBoost : 1;

  const sees = farmerSeesTurkey(world);
  if (sees) {
    f.lastSeenX = t.x;
    f.lastSeenY = t.y;
    f.unseenFor = 0;
  } else {
    f.unseenFor += dt;
  }
  f.stateTime += dt;

  const nearWall = t.x < 140 || t.x > WORLD.width - 140;
  const farmerNear = Math.hypot(t.x - f.x, t.y - f.y) < 260;
  // Cornered only when the farmer stands between the turkey and open ground:
  // at the left wall he must be to the turkey's right, and vice versa.
  const cuttingOff = (t.x < 140 && f.x > t.x) || (t.x > WORLD.width - 140 && f.x < t.x);

  if (f.state === CHASE) {
    if (!sees && f.unseenFor > FARMER.loseSightAfter) {
      f.state = SEARCH; f.stateTime = 0; f.searchLook = 0;
      events.push('farmer-search');
    } else if (nearWall && cuttingOff && farmerNear && sees) {
      f.state = CORNER; f.stateTime = 0;
      events.push('farmer-corner');
    }
  } else if (f.state === SEARCH) {
    if (sees) {
      f.state = CHASE; f.stateTime = 0;
      events.push('farmer-chase');
    } else if (f.stateTime > FARMER.searchTime) {
      f.state = CHASE; f.stateTime = 0;
    }
  } else if (f.state === CORNER) {
    if (!sees && f.unseenFor > 0.8) {
      f.state = SEARCH; f.stateTime = 0;
    } else if (!nearWall && f.stateTime > 2.5) {
      f.state = CHASE; f.stateTime = 0;
    }
  }

  // Where he runs, and how fast, depends on the state.
  let targetX = t.x;
  let targetY = t.y;
  let speed = FARMER.chaseSpeed * boost;
  if (f.state === SEARCH) {
    speed = FARMER.searchSpeed;
    if (Math.abs(f.x - f.lastSeenX) > 24) {
      targetX = f.lastSeenX; targetY = f.lastSeenY;
    } else {
      // Arrived: look left and right around the spot.
      f.searchLook += dt;
      targetX = f.x + Math.sin(f.searchLook * 2.2) * 90;
      targetY = f.y;
    }
  } else if (f.state === CORNER) {
    speed = FARMER.cornerSpeed * boost;
    // Cut the turkey off: aim ahead of it, toward the nearest wall.
    targetX = t.x + (t.x < WORLD.width / 2 ? -70 : 70);
    targetY = t.y;
  }
  const dx = targetX - f.x;
  const dy = targetY - f.y;
  const dist = Math.hypot(dx, dy) || 1;
  f.x += (dx / dist) * speed * dt;
  f.y += (dy / dist) * speed * 0.6 * dt;
  f.y = clamp(f.y, 80, WORLD.groundY - f.radius);
  f.x = clamp(f.x, -60, WORLD.width + 60);
  return events;
}
