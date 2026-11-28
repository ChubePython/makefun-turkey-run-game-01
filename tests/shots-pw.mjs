// Takes the 4 screenshots in shots.json with the already-downloaded Playwright
// Chromium (no install, no network). Serves game/ on localhost, opens each
// ?shot= scene at 1280x720, waits for the canvas to paint, and saves a JPEG.
// Run: node tests/shots-pw.mjs   (from the entry directory)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const CHROME = process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const PORT = 8123;

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: root, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 1200));

let failed = false;
try {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('PAGE ERROR:', m.text()); });
  page.on('pageerror', (e) => { console.log('PAGE EXCEPTION:', e.message); failed = true; });
  for (const shot of shots) {
    const url = `http://localhost:${PORT}/${shot.query}`;
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const out = join(root, 'screenshots', shot.name);
    await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
    const size = statSync(out).size;
    console.log(`${shot.name}: ${(size / 1024).toFixed(1)} KiB ${size <= 262144 ? 'OK' : 'OVER 256 KiB!'}`);
    if (size > 262144) failed = true;
  }
  await browser.close();
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
