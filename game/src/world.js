// Gobble Getaway — the world: everything that happens when the game runs.
// One job: hold the state (turkey, farmer, hazards, corn, bales, score,
// lives, stage) and step it forward one fixed step at a time. It draws
// nothing and hears nothing; it only decides. The rules here are the tested
// ones from the canvas-game-logic skill: fixed timestep, seeded RNG,
// telegraphed knife drops, jump buffering, an air dash with a cooldown, and
// a world that loops so distance — not the wall — is the goal.
import { STEP, WORLD, TURKEY, FARMER, GOAL_FARMYARD, GOAL_KITCHEN } from './config.js';
import { CHASE, SEARCH, CORNER, farmerSeesTurkey, stepFarmer } from './farmer.js';

export { STEP, CHASE, SEARCH, CORNER };

function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

// Circle vs axis-aligned rectangle: true when they overlap or touch.
export function circleHitsRect(cx, cy, radius, rect) {
  const nx = clamp(cx, rect.x, rect.x + rect.w);
  const ny = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= radius * radius;
}

function circlesHit(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const r = a.radius + b.radius;
  return dx * dx + dy * dy <= r * r;
}

function makeHazards(rng, stage, count) {
  const out = [];
  // Spread along the world with a guaranteed gap, so ground hazards never
  // form a wall the turkey cannot jump over.
  const span = WORLD.width - 600;
  for (let i = 0; i < count; i += 1) {
    const kind = stage === 0 ? (rng() < 0.5 ? 'knife' : 'trap') : (rng() < 0.5 ? 'oven' : 'knife');
    const h = kind === 'oven' ? 90 : kind === 'trap' ? 90 : 46;
    out.push({
      kind,
      x: 300 + (i * span) / count + rng() * 110,
      // Ground hazards stand on the ground: top is groundY minus height.
      y: kind === 'knife' ? 60 + rng() * 120 : WORLD.groundY - h,
      baseY: kind === 'knife' ? 60 + rng() * 120 : WORLD.groundY - h,
      w: kind === 'oven' ? 60 : 34,
      h,
      // Knives hang and sway until the turkey is nearly under them, then drop
      // straight down fast. Kitchen knives drop faster than farmyard ones.
      vy: kind === 'knife' ? (stage === 1 ? 460 : 380) : 0,
      dropping: false,
      phase: rng() * Math.PI * 2,
      active: true,
    });
  }
  return out;
}

function makeCorn(rng, count) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push({ x: 240 + rng() * (WORLD.width - 420), y: WORLD.groundY - 60 - rng() * 180, taken: false });
  }
  return out;
}

function makeBales(rng, count) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push({ x: 260 + i * 420 + rng() * 120, y: WORLD.groundY - 64, w: 96, h: 64 });
  }
  return out;
}

export function createWorld(seed = 1) {
  const rng = makeRng(seed);
  return {
    seed,
    time: 0,
    stage: 0, // 0 farmyard, 1 kitchen
    distance: 0,
    score: 0,
    lives: 3,
    cornEaten: 0,
    over: false,
    won: false,
    turkey: {
      x: 120, y: WORLD.groundY - TURKEY.radius, vx: 0, vy: 0,
      radius: TURKEY.radius, onGround: true, hidden: false, speedNow: 0,
      dashLeft: 0, dashCooldown: 0, jumpBuffer: 0, facing: 1, invulnLeft: 0,
    },
    farmer: {
      x: -40, y: WORLD.groundY - FARMER.radius, radius: FARMER.radius,
      state: CHASE, stateTime: 0, lastSeenX: 120, lastSeenY: WORLD.groundY,
      unseenFor: 0, searchLook: 0,
    },
    hazards: makeHazards(rng, 0, 5),
    corn: makeCorn(rng, 9),
    bales: makeBales(rng, 5),
    events: [],
    _rng: rng,
  };
}

function hurtTurkey(world, cause) {
  const t = world.turkey;
  world.lives -= 1;
  t.invulnLeft = 1.5;
  t.x = Math.max(t.radius + 10, t.x - 120); // knocked back, away from the danger
  t.vx = -200;
  world.events.push(cause === 'caught' ? 'caught' : cause === 'oven' ? 'burned' : 'cut');
  if (world.lives <= 0) {
    world.over = true;
    world.events.push('game-over');
  }
}

// One fixed step. `input` is { left, right, jump, dash, hide }.
export function stepWorld(world, input, dt = STEP) {
  if (world.over || world.won) return world;
  const t = world.turkey;
  const f = world.farmer;
  world.time += dt;
  world.events.length = 0;

  // --- turkey: run, jump (with buffering), dash (ground and air), hide ---
  const accel = t.onGround ? 2600 : 1500;
  if (input.left) { t.vx = Math.max(t.vx - accel * dt, -TURKEY.speed); t.facing = -1; }
  if (input.right) { t.vx = Math.min(t.vx + accel * dt, TURKEY.speed); t.facing = 1; }
  if (!input.left && !input.right) t.vx *= t.onGround ? Math.pow(0.0001, dt) : Math.pow(0.2, dt);
  if (input.jump) t.jumpBuffer = TURKEY.jumpBuffer;
  else if (t.jumpBuffer > 0) t.jumpBuffer -= dt;
  if (t.jumpBuffer > 0 && t.onGround) { t.vy = -TURKEY.jumpSpeed; t.onGround = false; t.jumpBuffer = 0; }
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (input.dash && t.dashLeft <= 0 && t.dashCooldown <= 0) { t.dashLeft = TURKEY.dashTime; t.dashCooldown = TURKEY.dashCooldown; }
  if (t.dashLeft > 0) {
    t.dashLeft -= dt;
    t.vx = t.facing * TURKEY.dashSpeed;
  }
  t.vy += TURKEY.gravity * dt;
  t.x = clamp(t.x + t.vx * dt, t.radius, WORLD.width - t.radius);
  t.y += t.vy * dt;
  if (t.y >= WORLD.groundY - t.radius) { t.y = WORLD.groundY - t.radius; t.vy = 0; t.onGround = true; }
  t.speedNow = Math.abs(t.vx) + Math.abs(t.vy);
  if (t.invulnLeft > 0) t.invulnLeft -= dt;

  // The run loops: sprinting through the right edge brings the turkey back
  // left with the farmer dropped to search, so distance is the goal.
  if (t.x >= WORLD.width - t.radius - 1 && t.vx > 0) {
    t.x = t.radius + 10;
    f.x = -160;
    f.state = SEARCH; f.stateTime = 0; f.lastSeenX = t.x; f.unseenFor = 99;
    world.events.push('loop');
  }

  // Hiding: standing still, touching a hay bale, holding hide.
  t.hidden = false;
  if (input.hide && t.onGround && Math.abs(t.vx) < 30) {
    for (const bale of world.bales) {
      if (circleHitsRect(t.x, t.y, t.radius + 6, bale)) { t.hidden = true; break; }
    }
  }

  // Distance and score tick up while the turkey runs right.
  const run = Math.max(0, t.vx) * dt;
  world.distance += run / 12;
  world.score += Math.floor(run / 5);

  // --- corn pickups ---
  for (const cob of world.corn) {
    if (!cob.taken && Math.hypot(cob.x - t.x, cob.y - t.y) < t.radius + 20) {
      cob.taken = true;
      world.cornEaten += 1;
      world.score += 50;
      world.events.push('corn');
    }
  }

  // --- hazards: swaying knives that drop when the turkey is under them ---
  for (const h of world.hazards) {
    if (!h.active) continue;
    if (h.kind === 'knife') {
      if (!h.dropping) {
        h.phase += dt * 3;
        h.y = h.baseY + Math.sin(h.phase) * 6;
        if (Math.abs(t.x - (h.x + h.w / 2)) < 120) { h.dropping = true; world.events.push('knife-drop'); }
      } else {
        h.y += h.vy * dt;
        if (h.y > WORLD.groundY) {
          h.baseY = 40 + world._rng() * 120;
          h.y = h.baseY;
          h.x = 80 + world._rng() * (WORLD.width - 160);
          h.dropping = false;
        }
      }
    } else if (h.kind === 'oven') {
      h.phase += dt * 2;
    }
    // A falling knife's tip only counts, so a graze as the turkey runs under
    // does not end the run.
    const hitRadius = h.kind === 'knife' ? t.radius * 0.7 : t.radius * 0.85;
    if (t.invulnLeft <= 0 && circleHitsRect(t.x, t.y, hitRadius, h)) {
      hurtTurkey(world, h.kind === 'oven' ? 'oven' : 'knife');
    }
  }

  // --- farmer AI ---
  for (const e of stepFarmer(world, dt)) world.events.push(e);

  // Caught: the farmer touches the turkey.
  if (t.invulnLeft <= 0 && circlesHit(t, f)) hurtTurkey(world, 'caught');

  // --- stage progression: farmyard -> kitchen -> escaped ---
  if (world.stage === 0 && world.distance >= GOAL_FARMYARD) {
    world.stage = 1;
    world.hazards = makeHazards(world._rng, 1, 6);
    world.corn = makeCorn(world._rng, 7);
    world.bales = makeBales(world._rng, 3);
    t.x = 120; f.x = -40;
    world.events.push('stage-kitchen');
  }
  if (world.stage === 1 && world.distance >= GOAL_FARMYARD + GOAL_KITCHEN) {
    world.won = true;
    world.events.push('escaped');
  }
  return world;
}

// Run the world forward `seconds` at the fixed step with a constant input.
// Used by the screenshot staging and by tests.
export function runFor(world, input, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) stepWorld(world, input, STEP);
  return world;
}
