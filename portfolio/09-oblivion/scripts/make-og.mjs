// Builds public/og.png (1200 × 630), the image shown when the site is shared, from the running hero.
// Start the dev server first, then: node scripts/make-og.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
// a fixed demo day and no boot sequence keep the picture the same on every run
await page.goto(process.argv[2] ?? 'http://localhost:5181/?demoDate=2026-11-20&intro=0');
await page.waitForTimeout(2500);
await page.addStyleTag({ content: 'header nav, header .btn, header [data-testid="level"], header button{display:none!important} #top{min-height:630px!important;height:630px!important} #top h1{font-size:8.4rem!important} #top [data-h="hud"], #top [data-h="cta"]{display:none!important}' });
await page.waitForTimeout(600);
const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
const { default: sharp } = await import('sharp');
await sharp(shot).png({ compressionLevel: 9, effort: 10 }).toFile(path.join(root, 'public', 'og.png'));
console.log('public/og.png written');
