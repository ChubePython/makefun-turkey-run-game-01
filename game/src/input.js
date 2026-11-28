// Gobble Getaway — input: keyboard state plus mouse clicks on the canvas.
// One job: turn key presses and clicks into a plain input object the world
// understands ({ left, right, jump, dash, hide }) and into menu actions.
// Nothing here knows about the world or the screen.
import { KEYS } from './config.js';

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set(); // keys pressed since the last read (edge-triggered)
  const clicks = []; // canvas click points since the last read, in game coords
  let jumpQueued = false; // a canvas click queues one jump, like Space

  function key(e) {
    return e.code;
  }

  function onKeyDown(e) {
    if (KEYS.jump.includes(key(e)) || KEYS.start.includes(key(e))) e.preventDefault();
    if (KEYS.dash.includes(key(e))) e.preventDefault();
    if (!e.repeat) pressed.add(key(e));
    held.add(key(e));
  }

  function onKeyUp(e) {
    held.delete(key(e));
  }

  function onClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    clicks.push({ x, y });
    jumpQueued = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onClick);

  function anyHeld(codes) {
    return codes.some((c) => held.has(c));
  }

  function anyPressed(codes) {
    return codes.some((c) => pressed.has(c));
  }

  // The movement input for this frame. Jump is edge-triggered: held Space
  // does not keep re-jumping; the buffer in the world forgives an early press.
  function read() {
    const input = {
      left: anyHeld(KEYS.left),
      right: anyHeld(KEYS.right),
      jump: anyPressed(KEYS.jump) || jumpQueued,
      dash: anyPressed(KEYS.dash),
      hide: anyHeld(KEYS.hide),
      start: anyPressed(KEYS.start),
      pause: anyPressed(KEYS.pause),
    };
    jumpQueued = false;
    pressed.clear();
    return input;
  }

  // Clicks since the last read, for menu buttons. Reading them clears them.
  function takeClicks() {
    const out = clicks.splice(0, clicks.length);
    return out;
  }

  return { read, takeClicks };
}
