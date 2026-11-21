// dev helper: low-res contact sheet of named shots →  node scripts/contact.mjs out.png shot1 shot2 ...
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, ...names] = process.argv.slice(2);
const TW = 640, TH = 360, COLS = 3;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const tiles = [];
for (const name of names) {
  const page = await browser.newPage({ viewport: { width: TW, height: TH } });
  page.on('console', (m) => { if (m.type() === 'error') console.log(name, 'console.error:', m.text().slice(0, 400)); });
  page.on('pageerror', (e) => console.log(name, 'pageerror:', e.message));
  await page.goto(`http://localhost:5174/studio.html?shot=${name}&w=${TW}&h=${TH}&ss=1`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 240000 });
  tiles.push(await page.screenshot());
  await page.close();
}
await browser.close();
const rows = Math.ceil(tiles.length / COLS);
await sharp({ create: { width: TW * COLS, height: TH * rows, channels: 3, background: '#222' } })
  .composite(tiles.map((input, i) => ({ input, left: (i % COLS) * TW, top: Math.floor(i / COLS) * TH })))
  .png().toFile(out);
console.log('saved', out);
