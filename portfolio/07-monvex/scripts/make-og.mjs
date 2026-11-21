// Builds public/og.png (1200 × 630), the image shown when the site is shared, from the running hero.
// Start the dev server first, then: node scripts/make-og.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
await page.goto(process.argv[2] ?? 'http://localhost:5179/');
await page.waitForTimeout(2500);
await page.addStyleTag({ content: 'header{display:none!important} #top .wrap{padding-top:3rem!important;min-height:630px!important}' });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(root, 'public', 'og.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log('public/og.png written');
