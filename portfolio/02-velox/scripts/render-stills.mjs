/**
 * Bakes the photography in /public/images from the procedural car.
 *
 *   1. npm run dev            (in another terminal)
 *   2. npm run render:stills  [name ...]
 *
 * Shots are defined in src/studio/shots.ts and rendered by /studio.html.
 */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.STUDIO_URL ?? 'http://localhost:5174/studio.html';
const OUT = new URL('../public/images/', import.meta.url).pathname;

/** [name, width, height, extra widths] */
const JOBS = [
  ['hero', 2400, 1350, [1280]],
  ['hero-mobile', 1200, 1600, []],
  ['machine', 2520, 1080, [1280]],
  ['view-front', 1600, 900, []],
  ['view-quarter', 1600, 900, []],
  ['view-profile', 1600, 900, []],
  ['view-rear', 1600, 900, []],
  ['view-top', 1600, 900, []],
  ['aero-top', 2400, 1350, [1200]],
  ['detail-tail', 1600, 1200, [800]],
  ['detail-wheel', 1600, 1200, [800]],
  ['detail-nose', 1600, 1200, [800]],
  ['detail-intake', 1600, 1200, [800]],
  ['detail-deck', 1600, 1200, [800]],
  ['invitation', 2520, 1080, [1280]],
  ['philosophy', 2400, 1350, [1200]],
  ['gallery-1', 1800, 1200, [900]],
  ['gallery-2', 2000, 1125, [1000]],
  ['gallery-3', 1400, 1400, [800]],
  ['gallery-4', 1200, 1500, [720]],
  ['gallery-5', 1400, 1400, [800]],
  ['gallery-6', 1800, 1200, [900]],
  ['gallery-7', 1200, 1500, [720]],
  ['gallery-8', 1800, 1200, [900]],
  ['engine', 1600, 1200, [800]],
  ['cockpit', 2400, 1350, [1200]],
  ['seats', 1600, 1200, [800]],
  ['wheel', 1600, 1200, [800]],
  ['console', 1600, 1200, [800]],
];

const args = process.argv.slice(2);
const missingOnly = args.includes('--missing');
const only = args.filter((a) => !a.startsWith('--'));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function capture(name, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  try {
    page.on('pageerror', (e) => console.error(`[${name}]`, e.message));
    await page.goto(`${BASE}?shot=${name}&w=${w}&h=${h}&ss=${process.env.SS ?? 2}`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 600_000 });
    return await page.screenshot({ timeout: 120_000 });
  } finally {
    await page.close();
  }
}

for (const [name, w, h, extras] of JOBS) {
  if (only.length && !only.includes(name)) continue;
  if (missingOnly && existsSync(`${OUT}${name}.webp`)) continue;
  const t0 = Date.now();
  let png = null;
  for (let attempt = 1; attempt <= 3 && !png; attempt++) {
    try {
      png = await capture(name, w, h);
    } catch (err) {
      console.error(`[${name}] attempt ${attempt} failed: ${String(err).split('\n')[0]}`);
    }
  }
  if (!png) continue;
  await sharp(png).webp({ quality: 84, effort: 6 }).toFile(`${OUT}${name}.webp`);
  for (const ew of extras) {
    await sharp(png).resize({ width: ew }).webp({ quality: 80, effort: 6 }).toFile(`${OUT}${name}-${ew}.webp`);
  }
  console.log('✓', name, `${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
await browser.close();
