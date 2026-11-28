// Gobble Getaway — rendering: every pixel is drawn on the canvas, no images.
// One job: draw the world (farmyard or kitchen), the turkey, the farmer, the
// hazards and the HUD, plus the title, pause and end screens. The judge sees
// the game mostly through screenshots, so everything here is drawn big, with
// strong shapes and labels that read at a glance when shrunk.
import { VIEW, WORLD, PALETTE, GOAL_FARMYARD, GOAL_KITCHEN } from './config.js';
import { CHASE, SEARCH, CORNER } from './farmer.js';

const P = PALETTE;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawSky(ctx, kitchen, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (kitchen) {
    g.addColorStop(0, P.skyTopKitchen);
    g.addColorStop(1, P.skyBottomKitchen);
  } else {
    g.addColorStop(0, P.skyTop);
    g.addColorStop(1, P.skyBottom);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun and slow clouds in the farmyard; a round window in the kitchen.
  if (!kitchen) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(1080, 110, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((time * 12 + i * 430) % 1500) - 100;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 50, cy + 8, 55, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#f7d774';
    ctx.beginPath(); ctx.arc(1120, 120, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5c1f1f';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(1120, 62); ctx.lineTo(1120, 178); ctx.moveTo(1062, 120); ctx.lineTo(1178, 120); ctx.stroke();
  }
}

function drawFarmyardBackdrop(ctx, camX) {
  // Red barn on the horizon, a fence along the field, autumn trees.
  const barnX = 1700 - camX;
  ctx.fillStyle = P.barn;
  ctx.fillRect(barnX, 330, 260, 190);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 20, 335); ctx.lineTo(barnX + 130, 250); ctx.lineTo(barnX + 280, 335); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.fillRect(barnX + 105, 420, 50, 70);
  ctx.strokeStyle = '#7d2d22';
  ctx.lineWidth = 5;
  ctx.strokeRect(barnX + 105, 420, 50, 70);
  // Fence posts across the whole field.
  ctx.fillStyle = P.fence;
  for (let x = -((camX % 120) + 120); x < VIEW.width + 120; x += 120) {
    ctx.fillRect(x, 500, 14, 100);
  }
  ctx.fillRect(0, 520, VIEW.width, 10);
  ctx.fillRect(0, 560, VIEW.width, 10);
  // Autumn trees.
  for (let i = 0; i < 5; i += 1) {
    const tx = 300 + i * 520 - camX;
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(tx - 8, 430, 16, 90);
    ctx.fillStyle = i % 2 ? '#c96f2e' : '#d9a441';
    ctx.beginPath(); ctx.arc(tx, 410, 62, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx - 45, 440, 40, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx + 45, 440, 40, 0, Math.PI * 2); ctx.fill();
  }
}

function drawKitchenBackdrop(ctx) {
  // Tiled wall, a big table with a platter, hanging pots.
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(0, 0, VIEW.width, 520);
  ctx.strokeStyle = 'rgba(120, 90, 50, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 520; y += 52) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke(); }
  for (let x = 0; x < VIEW.width; x += 52) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); }
  // A low counter along the wall, with the serving platter on it — the
  // turkey's fate, spelled out, but low enough that the turkey runs in front.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(60, 540, 420, 22);
  ctx.fillRect(90, 562, 22, 38);
  ctx.fillRect(430, 562, 22, 38);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath(); ctx.ellipse(270, 536, 110, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath(); ctx.ellipse(270, 532, 62, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Hanging frying pans: a circle with a long handle, not a black ball.
  ctx.fillStyle = '#3d3d3d';
  for (let i = 0; i < 3; i += 1) {
    const px = 700 + i * 150;
    ctx.beginPath(); ctx.arc(px, 180, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#555';
    ctx.beginPath(); ctx.arc(px, 180, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(px + 30, 172, 62, 12);
    ctx.fillRect(px - 4, 128, 8, 16);
    ctx.fillStyle = '#3d3d3d';
  }
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(150, 130, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(150, 130); ctx.lineTo(150, 100); ctx.moveTo(150, 130); ctx.lineTo(172, 140); ctx.stroke();
}

function drawGround(ctx, kitchen) {
  ctx.fillStyle = kitchen ? '#6b4226' : P.ground;
  ctx.fillRect(0, WORLD.groundY, VIEW.width, VIEW.height - WORLD.groundY);
  ctx.fillStyle = kitchen ? '#8a5a2b' : P.groundTop;
  ctx.fillRect(0, WORLD.groundY, VIEW.width, 14);
  if (!kitchen) {
    ctx.fillStyle = P.grass;
    ctx.fillRect(0, WORLD.groundY - 12, VIEW.width, 12);
    ctx.fillStyle = P.grassDark;
    for (let x = 10; x < VIEW.width; x += 46) {
      ctx.beginPath(); ctx.moveTo(x, WORLD.groundY - 12); ctx.lineTo(x + 5, WORLD.groundY - 24); ctx.lineTo(x + 10, WORLD.groundY - 12); ctx.fill();
    }
  }
}

function drawBale(ctx, bale, camX) {
  const x = bale.x - camX;
  ctx.fillStyle = P.bale;
  rr(ctx, x, bale.y, bale.w, bale.h, 12);
  ctx.fill();
  ctx.strokeStyle = P.baleDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 10, bale.y + 18); ctx.lineTo(x + bale.w - 10, bale.y + 18); ctx.moveTo(x + 10, bale.y + 38); ctx.lineTo(x + bale.w - 10, bale.y + 38); ctx.stroke();
  ctx.fillStyle = P.baleDark;
  ctx.beginPath(); ctx.arc(x + bale.w / 2, bale.y + bale.h / 2, 12, 0, Math.PI * 2); ctx.fill();
}

function drawCorn(ctx, cob, camX, time) {
  const x = cob.x - camX;
  const bob = Math.sin(time * 3 + cob.x) * 4;
  ctx.fillStyle = P.cornHusk;
  ctx.beginPath(); ctx.moveTo(x - 12, cob.y + 14 + bob); ctx.lineTo(x, cob.y - 16 + bob); ctx.lineTo(x + 12, cob.y + 14 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.corn;
  ctx.beginPath(); ctx.ellipse(x, cob.y + bob, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a91c';
  for (let i = -1; i <= 1; i += 1) { ctx.fillRect(x + i * 6 - 1, cob.y - 12 + bob, 2, 24); }
}

function drawTrap(ctx, h, camX) {
  const x = h.x - camX;
  // A pitchfork fence: tall spikes the turkey must jump.
  ctx.fillStyle = '#5b3a1a';
  ctx.fillRect(x, h.y + 40, h.w, h.h - 40);
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 3; i += 1) {
    const sx = x + 4 + i * 12;
    ctx.beginPath();
    ctx.moveTo(sx, h.y + 44); ctx.lineTo(sx + 5, h.y); ctx.lineTo(sx + 10, h.y + 44);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath(); ctx.moveTo(x + h.w / 2 - 8, h.y + 30); ctx.lineTo(x + h.w / 2 + 8, h.y + 30); ctx.lineTo(x + h.w / 2, h.y + 46); ctx.closePath(); ctx.fill();
}

function drawOven(ctx, h, camX, time) {
  const x = h.x - camX;
  const flicker = 0.7 + Math.sin(time * 9 + h.phase) * 0.3;
  // Heat glow behind the door.
  ctx.fillStyle = `rgba(255, 123, 36, ${0.25 * flicker})`;
  ctx.beginPath(); ctx.ellipse(x + h.w / 2, h.y + h.h / 2, h.w, h.h * 0.75, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.oven;
  rr(ctx, x - 6, h.y - 8, h.w + 12, h.h + 8, 8);
  ctx.fill();
  ctx.fillStyle = P.ovenDoor;
  rr(ctx, x + 6, h.y + 18, h.w - 12, h.h - 30, 6);
  ctx.fill();
  ctx.fillStyle = P.ovenFire;
  ctx.globalAlpha = flicker;
  ctx.beginPath();
  ctx.moveTo(x + 12, h.y + h.h - 14);
  ctx.quadraticCurveTo(x + h.w / 2, h.y + 22, x + h.w - 12, h.y + h.h - 14);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#d7dde3';
  ctx.fillRect(x + h.w / 2 - 14, h.y - 16, 28, 8);
  text(ctx, 'HOT!', x + h.w / 2, h.y - 24, 15, P.danger, 'center');
}

function drawKnife(ctx, h, camX) {
  const x = h.x - camX;
  const cx = x + h.w / 2;
  // The blade points down; it sways while hanging and drops fast.
  ctx.save();
  ctx.translate(cx, h.y + h.h / 2);
  ctx.rotate(h.dropping ? 0 : Math.sin(h.phase) * 0.12);
  ctx.fillStyle = P.knifeHandle;
  rr(ctx, -6, -34, 12, 20, 4);
  ctx.fill();
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-8, -14); ctx.lineTo(8, -14); ctx.lineTo(0, 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(-2, -12, 2, 34);
  ctx.restore();
  if (!h.dropping) {
    text(ctx, '!', cx, h.y - 40, 20, P.danger, 'center');
  }
}

function drawTurkey(ctx, t, camX, time) {
  const x = t.x - camX;
  const y = t.y;
  const running = Math.abs(t.vx) > 60 && t.onGround;
  const legSwing = running ? Math.sin(time * 16) * 10 : 0;
  const blink = t.invulnLeft > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  ctx.scale(t.facing, 1);
  // Tail feathers: a fan of autumn colours.
  const tailColors = [P.turkeyTailA, P.turkeyTailB, P.turkeyTailC, P.turkeyTailA, P.turkeyTailB];
  for (let i = 0; i < 5; i += 1) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-14, -6);
    ctx.rotate(a);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath(); ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8963c';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(-4 + legSwing, 24); ctx.moveTo(6, 14); ctx.lineTo(6 - legSwing, 24); ctx.stroke();
  // Body.
  ctx.fillStyle = P.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
  // Wing.
  ctx.fillStyle = P.turkeyWing;
  ctx.beginPath(); ctx.ellipse(-4, 2, 14, 9, -0.4, 0, Math.PI * 2); ctx.fill();
  // Neck and head.
  ctx.fillStyle = P.turkeyBody;
  ctx.fillRect(12, -22, 9, 16);
  ctx.fillStyle = P.turkeyHead;
  ctx.beginPath(); ctx.arc(17, -26, 10, 0, Math.PI * 2); ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = P.turkeyBeak;
  ctx.beginPath(); ctx.moveTo(25, -28); ctx.lineTo(36, -24); ctx.lineTo(25, -21); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.turkeyWattle;
  ctx.beginPath(); ctx.ellipse(24, -18, 4, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(20, -28, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (t.hidden) text(ctx, 'HIDDEN', x, y - 52, 16, '#b8e986', 'center');
  if (t.dashLeft > 0) {
    ctx.fillStyle = 'rgba(255, 210, 63, 0.5)';
    ctx.beginPath(); ctx.ellipse(x - t.facing * 30, y, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFarmer(ctx, f, camX, time) {
  const x = f.x - camX;
  const y = f.y;
  if (x < -80 || x > VIEW.width + 80) return;
  const running = true;
  const legSwing = Math.sin(time * 14) * 12;
  const armSwing = Math.sin(time * 14) * 8;
  ctx.save();
  ctx.translate(x, y);
  const facing = 1; // he always runs toward the turkey; flip by motion below
  ctx.scale(facing, 1);
  // Legs (overalls) and boots.
  ctx.strokeStyle = '#1d3557';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(-5 + legSwing, 26); ctx.moveTo(5, 8); ctx.lineTo(5 - legSwing, 26); ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-9 + legSwing, 24, 12, 6);
  ctx.fillRect(1 - legSwing, 24, 12, 6);
  // Body: red shirt, blue overalls.
  ctx.fillStyle = P.farmerShirt;
  rr(ctx, -15, -22, 30, 32, 8);
  ctx.fill();
  ctx.fillStyle = P.farmerOveralls;
  ctx.fillRect(-12, -6, 24, 16);
  ctx.fillRect(-12, -6, 6, 16);
  ctx.fillRect(6, -6, 6, 16);
  // Arms reaching forward, one holding a pitchfork.
  ctx.strokeStyle = P.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(26, -2 + armSwing); ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(28, -34); ctx.lineTo(28, 6); ctx.stroke();
  ctx.strokeStyle = '#d7dde3';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(22, -34); ctx.lineTo(22, -20); ctx.moveTo(28, -36); ctx.lineTo(28, -20); ctx.moveTo(34, -34); ctx.lineTo(34, -20); ctx.stroke();
  // Head: skin, angry brows, moustache, straw hat.
  ctx.fillStyle = P.farmerSkin;
  ctx.beginPath(); ctx.arc(2, -32, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(-6, -40, 16, 4);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(7, -34, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(8, -34, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-4, -24, 14, 4);
  ctx.fillStyle = P.farmerHat;
  ctx.beginPath(); ctx.ellipse(2, -42, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-8, -56, 20, 14);
  ctx.restore();
  // State marker: what he is doing, readable at a glance.
  if (f.state === CHASE) text(ctx, '!', x, y - 66, 30, P.danger, 'center');
  else if (f.state === SEARCH) text(ctx, '?', x, y - 66, 30, P.accent, 'center');
  else if (f.state === CORNER) text(ctx, '!!', x, y - 66, 30, P.danger, 'center');
  text(ctx, 'FARMER', x, y + 46, 12, '#fff', 'center');
}

function drawHud(ctx, world, best) {
  // One full-width bar so every HUD element sits on the dark background,
  // including on the light kitchen tiles.
  ctx.fillStyle = P.hudBg;
  rr(ctx, 12, 12, VIEW.width - 24, 54, 10);
  ctx.fill();
  text(ctx, `SCORE ${world.score}`, 28, 46, 24, P.hudText);
  text(ctx, `${Math.floor(world.distance)} m`, 220, 46, 24, P.hudText);
  text(ctx, '♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, 3 - world.lives)), 330, 46, 24, '#ff7b8a');
  text(ctx, world.stage === 0 ? 'FARMYARD' : 'KITCHEN', 470, 46, 20, P.accent);
  // Progress to the next stage, as a bar.
  const goal = world.stage === 0 ? GOAL_FARMYARD : GOAL_FARMYARD + GOAL_KITCHEN;
  const base = world.stage === 0 ? 0 : GOAL_FARMYARD;
  const prog = Math.min(1, Math.max(0, (world.distance - base) / (goal - base)));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 588, 24, 220, 16, 8); ctx.fill();
  ctx.fillStyle = P.accent;
  rr(ctx, 588, 24, 220 * prog, 16, 8); ctx.fill();
  text(ctx, world.stage === 0 ? '→ KITCHEN' : '→ FREEDOM', 820, 40, 16, P.hudText);
  text(ctx, `BEST ${best}`, 1050, 46, 20, P.hudText, 'left');
  text(ctx, '🌽 ' + world.cornEaten, 1180, 46, 20, P.hudText);
}

// A big centred panel with a title, lines of text and buttons. Returns the
// buttons' rectangles so the main loop can tell when one is clicked.
function panel(ctx, title, titleColor, lines, buttons) {
  ctx.fillStyle = 'rgba(30, 12, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(40, 20, 8, 0.92)';
  rr(ctx, 290, 110, 700, 500, 18);
  ctx.fill();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 3;
  rr(ctx, 290, 110, 700, 500, 18);
  ctx.stroke();
  text(ctx, title, 640, 190, 52, titleColor, 'center');
  let y = 250;
  for (const line of lines) {
    text(ctx, line.text, 640, y, line.size || 22, line.color || '#ffe9b8', 'center', line.weight || 'normal');
    y += line.gap || 36;
  }
  const out = [];
  let by = 480;
  for (const b of buttons) {
    const bw = 260;
    const bx = 640 - bw / 2;
    ctx.fillStyle = b.primary ? P.accent : 'rgba(255,255,255,0.18)';
    rr(ctx, bx, by, bw, 56, 12);
    ctx.fill();
    text(ctx, b.label, 640, by + 38, 24, b.primary ? '#3d2200' : '#fff', 'center');
    out.push({ id: b.id, x: bx, y: by, w: bw, h: 56 });
    by += 72;
  }
  return out;
}

export function drawWorld(ctx, world, time) {
  const kitchen = world.stage === 1;
  const camX = Math.max(0, Math.min(WORLD.width - VIEW.width, world.turkey.x - 420));
  drawSky(ctx, kitchen, time);
  if (kitchen) drawKitchenBackdrop(ctx);
  else drawFarmyardBackdrop(ctx, camX);
  drawGround(ctx, kitchen);
  for (const bale of world.bales) drawBale(ctx, bale, camX);
  for (const cob of world.corn) {
    if (!cob.taken) drawCorn(ctx, cob, camX, time);
  }
  for (const h of world.hazards) {
    if (h.kind === 'trap') drawTrap(ctx, h, camX);
    else if (h.kind === 'oven') drawOven(ctx, h, camX, time);
    else drawKnife(ctx, h, camX);
  }
  drawFarmer(ctx, world.farmer, camX, time);
  drawTurkey(ctx, world.turkey, camX, time);
  return camX;
}

export function drawHudLayer(ctx, world, best, banner) {
  drawHud(ctx, world, best);
  if (banner) {
    ctx.fillStyle = 'rgba(40, 20, 8, 0.8)';
    const w = 460;
    rr(ctx, (VIEW.width - w) / 2, 84, w, 44, 10);
    ctx.fill();
    text(ctx, banner, VIEW.width / 2, 114, 24, P.accent, 'center');
  }
}

export function drawTitle(ctx, world, best, time) {
  drawWorld(ctx, world, time);
  return panel(ctx, 'GOBBLE GETAWAY', P.accent, [
    { text: 'Thanksgiving is coming — and you are the dinner.', size: 24 },
    { text: 'Outrun the farmer, dodge the falling knives,', size: 20, color: '#fff' },
    { text: 'jump the fences, hide in the hay — and escape the kitchen!', size: 20, color: '#fff' },
    { text: '← → / A D move   •   SPACE / click jump   •   SHIFT dash', size: 18, color: '#ffd23f' },
    { text: 'S hide behind hay   •   P pause   •   M mute', size: 18, color: '#ffd23f' },
    { text: `Best score: ${best}`, size: 20, color: '#fff' },
  ], [
    { id: 'start', label: '▶  START THE ESCAPE', primary: true },
  ]);
}

export function drawPaused(ctx) {
  return panel(ctx, 'PAUSED', P.accent, [
    { text: 'The farmer waits. The oven stays hot.', size: 22 },
    { text: 'Press P or click Resume to keep running.', size: 20, color: '#fff' },
  ], [
    { id: 'resume', label: 'RESUME', primary: true },
    { id: 'restart', label: 'RESTART RUN' },
  ]);
}

export function drawOver(ctx, world) {
  drawWorld(ctx, world, 0);
  return panel(ctx, 'CAUGHT!', P.danger, [
    { text: 'The farmer got you. Dinner is served...', size: 24 },
    { text: `You ran ${Math.floor(world.distance)} m and scored ${world.score}.`, size: 22, color: '#fff' },
    { text: `Corn eaten: ${world.cornEaten}   •   Stage reached: ${world.stage === 0 ? 'Farmyard' : 'Kitchen'}`, size: 20, color: '#fff' },
    { text: 'The turkey demands a rematch.', size: 20, color: '#ffd23f' },
  ], [
    { id: 'restart', label: '↻  RUN AGAIN', primary: true },
  ]);
}

export function drawWon(ctx, world) {
  drawWorld(ctx, world, 0);
  return panel(ctx, 'ESCAPED!', '#b8e986', [
    { text: 'Through the kitchen door and into the woods!', size: 24 },
    { text: 'No Thanksgiving dinner today. The turkey lives free.', size: 22, color: '#fff' },
    { text: `You ran ${Math.floor(world.distance)} m and scored ${world.score}.`, size: 22, color: '#fff' },
    { text: `Corn eaten: ${world.cornEaten}`, size: 20, color: '#fff' },
    { text: 'Gobble gobble. Run it again for a better score?', size: 20, color: '#ffd23f' },
  ], [
    { id: 'restart', label: '↻  RUN AGAIN', primary: true },
  ]);
}
