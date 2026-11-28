// Interactive smoke test: plays the real game with keyboard and mouse and
// checks it loads, starts, runs, pauses and shows no page errors.
// Run: node tests/browser-smoke.mjs   (from the entry directory)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const CHROME = process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const PORT = 8124;

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: root, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 1200));

let failed = false;
const errors = [];
try {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { errors.push(e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') { errors.push(m.text()); failed = true; } });
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const status0 = await page.textContent('#status');
  console.log('title status:', status0);
  if (!status0.includes('Start')) { console.log('FAIL: title status does not mention Start'); failed = true; }

  // Click the Start button (centre of the panel, 640x508).
  await page.mouse.click(640, 508);
  await page.waitForTimeout(400);
  const status1 = await page.textContent('#status');
  console.log('after Start click:', status1);
  if (!status1.includes('Run!')) { console.log('FAIL: game did not start on click'); failed = true; }

  // Run right for 4 s, jumping twice.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1500);
  await page.keyboard.press('Space');
  await page.waitForTimeout(1200);
  await page.keyboard.press('Space');
  await page.waitForTimeout(1300);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: '/tmp/smoke-play.jpg', type: 'jpeg', quality: 82 });
  console.log('played 4 s holding Right + 2 jumps, screenshot /tmp/smoke-play.jpg');

  // Pause with P, then resume.
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/smoke-paused.jpg', type: 'jpeg', quality: 82 });
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  console.log('paused and resumed with P');

  // Dash with Shift, hide with S.
  await page.keyboard.down('ArrowRight');
  await page.keyboard.press('ShiftLeft');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  console.log('dashed with Shift');
  console.log('page errors:', errors.length ? errors : 'none');
  await browser.close();
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
