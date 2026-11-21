// Builds public/og.png (1200 × 630), the image shown when the site is shared, from the running hero.
// Start the dev server first, then: node scripts/make-og.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
// a fixed demo day keeps the picture the same on every run
await page.goto(process.argv[2] ?? 'http://localhost:5180/?demoDate=2026-11-20');
await page.waitForTimeout(2500);
await page.addStyleTag({ content: 'header{display:none!important} #top .wrap{padding-top:1.5rem!important;padding-bottom:1.5rem!important;min-height:630px!important} #top h1{font-size:5.2rem!important} #top a[href="/portal"]{display:none!important}' });
await page.waitForTimeout(500);
const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
// a 256-colour palette keeps the file small without visible banding on this soft artwork
const { default: sharp } = await import('sharp');
await sharp(shot).png({ palette: true, quality: 92, effort: 10, dither: 0.6 }).toFile(path.join(root, 'public', 'og.png'));
console.log('public/og.png written');
