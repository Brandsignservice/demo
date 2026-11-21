/**
 * Bakes the editorial stills in /public/images from the procedural watch.
 *
 *   1. npm run dev            (in another terminal)
 *   2. npm run render:stills
 *
 * Each shot is defined in src/studio/shots.ts and rendered by /studio.html.
 */
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.STUDIO_URL ?? 'http://localhost:5173/studio.html';
const OUT = new URL('../public/images/', import.meta.url).pathname;

const JOBS = [
  { name: 'life-basalt', query: 'shot=basalt', w: 1600, h: 2000, small: 800 },
  { name: 'life-chrome', query: 'shot=chrome', w: 2000, h: 1250, small: 800 },
  { name: 'life-crown', query: 'shot=crown', w: 1400, h: 1400, small: 800 },
  { name: 'life-sensor', query: 'shot=sensor', w: 1400, h: 1400, small: 800 },
  { name: 'life-mirror', query: 'shot=mirror', w: 2400, h: 1029, small: 800 },
  { name: 'finish-ember', query: 'shot=product&finish=ember&alpha=1', w: 1200, h: 1500, alpha: true },
  { name: 'finish-obsidian', query: 'shot=product&finish=obsidian&alpha=1', w: 1200, h: 1500, alpha: true },
  { name: 'finish-lunar', query: 'shot=product&finish=lunar&alpha=1', w: 1200, h: 1500, alpha: true },
];

const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

for (const job of JOBS) {
  if (only.length && !only.includes(job.name)) continue;
  const page = await browser.newPage({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error(`[${job.name}]`, e.message));
  await page.goto(`${BASE}?${job.query}&w=${job.w}&h=${job.h}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 300_000 });
  const png = await page.screenshot({ omitBackground: Boolean(job.alpha) });
  await page.close();

  await sharp(png).webp({ quality: job.alpha ? 86 : 82, alphaQuality: 90, effort: 6 }).toFile(`${OUT}${job.name}.webp`);
  if (job.small) {
    await sharp(png).resize({ width: job.small }).webp({ quality: 78, effort: 6 }).toFile(`${OUT}${job.name}-${job.small}.webp`);
  }
  console.log('✓', job.name);
}

await browser.close();
