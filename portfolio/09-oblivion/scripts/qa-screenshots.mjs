// Screenshots of the running site at any viewport, for checking layout by eye (needs Playwright).
// Usage: node scripts/qa-screenshots.mjs <outPrefix> <width> <height> [scrollY,…|sectionId+offset,…] [url]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [prefix, w = '1440', h = '900', stops = '0', url = 'http://localhost:5181/'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: +w < 800, isMobile: +w < 800 });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`console.${m.type()}:`, m.text().slice(0, 300)); });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.goto(url);
await page.waitForTimeout(7000);
for (const stop of stops.split(',')) {
  if (/^\d+$/.test(stop)) {
    await page.evaluate((y) => window.scrollTo(0, y), +stop);
  } else {
    const [id, off = '0'] = stop.split('+');
    await page.evaluate(([id, off]) => { const el = document.getElementById(id); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + +off); }, [id, off]);
  }
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${prefix}-${stop.replace('+', '_')}.png`, timeout: 120000 });
  console.log('saved', `${prefix}-${stop.replace('+', '_')}.png`);
}
const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
console.log('layout', JSON.stringify(overflow));
await browser.close();
