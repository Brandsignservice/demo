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
/** Motion prints a development-only note when the system asks for reduced motion; it is not an error. */
const NOISE = /You have Reduced Motion enabled/;

export async function open({ width = 1440, height = 900, mobile = false, reducedMotion = 'no-preference' } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !NOISE.test(m.text())) errors.push(`console.${m.type()}: ${m.text().slice(0, 240)}`); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`); });
  const results = [];
  const ok = (name, pass, extra = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${!pass && extra !== '' ? '  — ' + extra : ''}`);
  const wait = (ms) => page.waitForTimeout(ms);
  const text = async (sel) => (await page.locator(sel).first().innerText()).trim().replace(/\s+/g, ' ');
  const count = (sel) => page.locator(sel).count();
  const tid = (id) => page.locator(`[data-testid="${id}"]`);
  const dialog = () => page.locator('[role="dialog"]').last();
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('oblivion:demo:v1') ?? 'null'));
  const url = (base, p, extra = '') => `${base}${p}${p.includes('?') ? '&' : '?'}demoDate=${DAY}${extra}`;
  /** Opens a path with an empty demo and the boot sequence switched off. */
  const fresh = async (base, p) => {
    await page.goto(url(base, p, '&intro=0'));
    await page.evaluate(() => localStorage.clear());
    await page.goto(url(base, p, '&intro=0'));
    await wait(1600);
  };
  /** Waits until the page has stopped scrolling. */
  const settle = async () => { let a = -1, b = -2; for (let i = 0; i < 40 && a !== b; i++) { b = a; await wait(200); a = await page.evaluate(() => Math.round(window.scrollY)); } await wait(250); };
  const top = (id) => page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  const pad = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
  const landed = async (id) => Math.abs((await top(id)) - (await pad())) <= 10;
  const reveal = async (id) => { await page.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant', block: 'start' }), id); await wait(900); };
  const tap = async (loc) => { await loc.scrollIntoViewIfNeeded(); await wait(250); await loc.click(); };
  const closeDialog = async () => { await page.keyboard.press('Escape'); await wait(900); };
  const finish = async (label) => {
    console.log(results.join('\n'));
    const failed = results.filter((r) => r.startsWith('FAIL')).length;
    console.log(`\n${label}: ${results.length - failed} passed, ${failed} failed`);
    console.log(errors.length ? `console/network problems (${errors.length}):\n` + [...new Set(errors)].slice(0, 12).join('\n') : 'no console errors or warnings');
    await browser.close();
  };
  return { browser, ctx, page, errors, ok, wait, text, count, tid, dialog, overflow, state, url, fresh, settle, top, pad, landed, reveal, tap, closeDialog, finish };
}
