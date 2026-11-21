// Shared helpers for the browser walk-throughs. They need Playwright with Chromium:
//   npm install --no-save playwright && npx playwright install chromium
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const { chromium } = createRequire(import.meta.url)('playwright');
/** The walk-throughs pin the demo to one day, so every expected figure is known in advance. */
export const DAY = '2026-11-20';
/** Screenshots taken along the way land here (ignored by git). */
export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'output');
mkdirSync(OUT, { recursive: true });

export async function open({ width = 1440, height = 900, mobile = false, reducedMotion = 'no-preference' } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console.${m.type()}: ${m.text().slice(0, 240)}`); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`); });
  const results = [];
  const ok = (name, pass, extra = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${!pass && extra !== '' ? '  — ' + extra : ''}`);
  const wait = (ms) => page.waitForTimeout(ms);
  const text = async (sel) => (await page.locator(sel).first().innerText()).trim();
  const sr = async (testid) => (await page.locator(`[data-testid="${testid}"] .sr-only`).first().innerText()).trim();
  const count = (sel) => page.locator(sel).count();
  const dialog = () => page.locator('[role="dialog"]').last();
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('vitalora:demo:v1') ?? 'null'));
  const fresh = async (base, path) => {
    await page.goto(`${base}${path}${path.includes('?') ? '&' : '?'}demoDate=${DAY}`);
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${base}${path}${path.includes('?') ? '&' : '?'}demoDate=${DAY}`);
    await wait(1500);
  };
  const finish = async (label) => {
    console.log(results.join('\n'));
    const failed = results.filter((r) => r.startsWith('FAIL')).length;
    console.log(`\n${label}: ${results.length - failed} passed, ${failed} failed`);
    console.log(errors.length ? `console/network problems (${errors.length}):\n` + [...new Set(errors)].slice(0, 12).join('\n') : 'no console errors or warnings');
    await browser.close();
  };
  return { browser, ctx, page, errors, ok, wait, text, sr, count, dialog, overflow, state, fresh, finish };
}
