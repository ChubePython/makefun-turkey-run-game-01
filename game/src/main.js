// Gobble Getaway — the game loop: screens, timing, events, buttons.
// One job: own the screen state (title / play / paused / over / won), step
// the world on a fixed timestep, turn world events into sounds and banners,
// and hand clicks to the buttons the renderer drew. It knows nothing about
// how the turkey or the farmer is drawn.
import { VIEW, STEP, GOAL_FARMYARD } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawWorld, drawHudLayer, drawTitle, drawPaused, drawOver, drawWon } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || (Date.now() % 100000));
const shotName = params.get('shot');

const input = createInput(canvas);
const audio = createAudio();
let world = createWorld(seed);
let screen = 'title'; // title | play | paused | over | won
let best = 0;
let time = 0;
let banner = '';
let bannerUntil = 0;
let buttons = [];
let statusEl = document.getElementById('status');

function setStatus(s) {
  if (statusEl) statusEl.textContent = s;
}

function showBanner(msg, seconds = 1.4) {
  banner = msg;
  bannerUntil = time + seconds;
}

function handleEvents() {
  for (const e of world.events) {
    if (e === 'corn') audio.corn();
    else if (e === 'knife-drop') audio.knifeDrop();
    else if (e === 'farmer-chase') { audio.spotted(); showBanner('SPOTTED! RUN!'); }
    else if (e === 'farmer-corner') { audio.cornered(); showBanner('CORNERED!'); }
    else if (e === 'farmer-search') showBanner('HE LOST YOU — HIDE!');
    else if (e === 'stage-kitchen') { audio.stage(); showBanner('INTO THE KITCHEN!'); }
    else if (e === 'caught' || e === 'cut' || e === 'burned') { audio.hurt(); showBanner('OUCH!'); }
    else if (e === 'escaped') audio.escaped();
    else if (e === 'game-over') audio.caught();
  }
  if (world.won && screen === 'play') {
    screen = 'won';
    best = Math.max(best, world.score);
    setStatus(`Escaped! Score ${world.score}. Press Enter to run again.`);
  } else if (world.over && screen === 'play') {
    screen = 'over';
    best = Math.max(best, world.score);
    setStatus(`Caught! Score ${world.score}. Press Enter to run again.`);
  }
}

function startRun() {
  world = createWorld((seed + Math.floor(Math.random() * 100000)) % 100000);
  screen = 'play';
  banner = '';
  audio.unlock();
  audio.gobble();
  setStatus('Run! Outrun the farmer and escape the kitchen.');
}

function clickButton(id) {
  if (id === 'start' || id === 'restart') startRun();
  else if (id === 'resume') { screen = 'play'; setStatus('Run!'); }
}

function clickAt(x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      audio.click();
      clickButton(b.id);
      return true;
    }
  }
  return false;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - (frame.last || now)) / 1000);
  frame.last = now;
  time += dt;
  const inp = input.read();

  if (inp.pause && (screen === 'play' || screen === 'paused')) {
    screen = screen === 'play' ? 'paused' : 'play';
    audio.click();
  }
  if (inp.start && screen !== 'play' && screen !== 'paused') startRun();

  // Mute is a plain key listener, not part of the input object (see below).

  for (const c of input.takeClicks()) {
    audio.unlock();
    if (!clickAt(c.x, c.y) && screen === 'play') {
      // A click on the field during play is a jump (set in input as jumpQueued).
    }
  }

  if (screen === 'play') {
    // Fixed-step the world; the jump/dash sounds fire on the press itself.
    if (inp.jump && world.turkey.onGround) audio.jump();
    if (inp.dash) audio.dash();
    let acc = frame.acc + dt;
    while (acc >= STEP) {
      stepWorld(world, inp, STEP);
      handleEvents();
      acc -= STEP;
      if (world.over || world.won) break;
    }
    frame.acc = acc;
    drawWorld(ctx, world, time);
    drawHudLayer(ctx, world, best, time < bannerUntil ? banner : '');
  } else if (screen === 'title') {
    // The title scene idles: the farmer stalks in behind the panel.
    let acc = frame.acc + dt;
    while (acc >= STEP) {
      stepWorld(world, { left: false, right: false, jump: false, dash: false, hide: false }, STEP);
      acc -= STEP;
      if (world.over) { world = createWorld(seed); break; }
    }
    frame.acc = acc;
    buttons = drawTitle(ctx, world, best, time);
  } else if (screen === 'paused') {
    buttons = drawPaused(ctx);
  } else if (screen === 'over') {
    buttons = drawOver(ctx, world);
  } else if (screen === 'won') {
    buttons = drawWon(ctx, world);
  }
}
frame.acc = 0;

// Mute key lives outside the input object so it never leaks into the world.
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') audio.toggleMute();
});

// --- Screenshot staging: ?shot=title|farm|kitchen|end&seed=N renders one frame
// of the real game and stops, so a screenshot is exactly what a player sees.
if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  time = world.time;
  if (screen === 'title') buttons = drawTitle(ctx, world, best, time);
  else if (screen === 'play') {
    drawWorld(ctx, world, time);
    drawHudLayer(ctx, world, best, staged.banner || '');
  } else if (screen === 'over') buttons = drawOver(ctx, world);
  else if (screen === 'won') buttons = drawWon(ctx, world);
  setStatus(`Screenshot scene: ${shotName}`);
} else {
  setStatus('Gobble Getaway: press Enter or click Start to run.');
  requestAnimationFrame(frame);
}
