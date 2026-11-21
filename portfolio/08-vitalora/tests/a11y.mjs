// Reduced motion, keyboard, markup, contrast and reflow checks. usage: node tests/a11y.mjs [base]
import { chromium, DAY } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4180';
const browser = await chromium.launch();
const out = [];
const ok = (n, p, e = '') => out.push(`${p ? 'PASS' : 'FAIL'}  ${n}${!p && e !== '' ? '  — ' + e : ''}`);
const PAGES = ['', '/appointments', '/records', '/labs', '/health', '/medications', '/profile'];
const start = async (ctx, path) => {
  const page = await ctx.newPage();
  const errors = [];
  // Motion prints a development-only note when the system asks for reduced motion; it is not an error
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/You have Reduced Motion enabled/.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}${path}?demoDate=${DAY}`);
  await page.waitForTimeout(1500);
  return { page, errors };
};

// every visible piece of text against the colours actually painted behind it
const contrastAudit = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  // any CSS colour (rgb, oklab, color-mix…) → straight RGBA
  const parse = (c) => {
    if (!cache.has(c)) {
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = c;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      cache.set(c, [d[0], d[1], d[2], d[3] / 255]);
    }
    return cache.get(c);
  };
  const over = (top, under) => { const a = top[3]; return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const low = [];
  let checked = 0, skipped = 0, covered = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
  for (const node of nodes) {
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || !el || el.closest('[aria-hidden="true"], .sr-only, :disabled, script, style, svg, option')) continue;
    let faded = false;
    for (let n = el; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.95) { faded = true; break; } }
    if (faded) continue;
    const s = getComputedStyle(el);
    if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)') { skipped++; continue; } // gradient-filled text
    const range = document.createRange();
    range.selectNodeContents(node);
    let rect = range.getClientRects()[0];
    if (!rect || rect.width < 2 || rect.height < 2) continue;
    if (rect.top < 90 || rect.bottom > innerHeight - 110) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); rect = range.getClientRects()[0]; }
    if (!rect || rect.top < 0 || rect.bottom > innerHeight) { skipped++; continue; }
    const stack = document.elementsFromPoint(rect.left + Math.min(rect.width / 2, 6), rect.top + rect.height / 2);
    let layers = [];
    let unknown = false;
    const at = stack.indexOf(el);
    if (at === -1) {
      // not hit-testable (pointer-events: none): fall back to the element's own ancestors
      for (let n = el; n; n = n.parentElement) { const st = getComputedStyle(n); if (st.backgroundImage !== 'none') { unknown = true; break; } const c = parse(st.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 0.995) break; } }
    } else {
      if (stack.slice(0, at).some((x) => !el.contains(x))) { covered++; continue; } // something sits on top of it
      for (const n of stack.slice(at)) { const st = getComputedStyle(n); if (st.backgroundImage !== 'none') { unknown = true; break; } const c = parse(st.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 0.995) break; } }
    }
    if (unknown) { skipped++; continue; } // over a picture or gradient: judged by eye instead
    let bg = [255, 255, 255, 1];
    for (const c of layers.reverse()) bg = over(c, bg);
    const fg = over(parse(s.color), bg);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    const value = ratio(fg, bg);
    checked++;
    if (value < (large ? 3 : 4.5) - 0.01) low.push(`"${text.slice(0, 28)}" ${value.toFixed(2)} (${Math.round(size)}px rgb(${fg.slice(0, 3).map(Math.round).join(',')}) on rgb(${bg.slice(0, 3).map(Math.round).join(',')}))`);
  }
  window.scrollTo(0, 0);
  return { checked, skipped, covered, low: [...new Set(low)] };
};
const markup = () => ({
  lang: document.documentElement.lang,
  h1: document.querySelectorAll('h1').length,
  unlabelled: [...document.querySelectorAll('input,select,textarea')].filter((el) => !el.labels?.length && !el.getAttribute('aria-label')).map((el) => el.outerHTML.slice(0, 70)),
  unnamed: [...document.querySelectorAll('button, a')].filter((b) => !(b.textContent || '').trim() && !b.getAttribute('aria-label')).map((el) => el.outerHTML.slice(0, 70)),
  dead: [...document.querySelectorAll('a')].filter((a) => !a.getAttribute('href') || a.getAttribute('href') === '#').length,
  orphans: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')).filter((h) => !document.querySelector(h)),
  noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
  headings: [...document.querySelectorAll('h1, h2, h3, h4')].filter((h) => !h.closest('[role="dialog"]')).map((h) => Number(h.tagName[1])),
  navs: [...document.querySelectorAll('nav')].filter((n) => !n.getAttribute('aria-label')).length,
  ids: (() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })(),
  main: document.querySelectorAll('main').length,
});
const tiny = () => [...document.querySelectorAll('a, button, input, select, textarea, [role="switch"], [role="checkbox"], [role="radio"], [role="tab"]')].filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !el.closest('.sr-only') && !el.classList.contains('sr-only'); }).map((el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 26)}" ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
const scrollThrough = (page) => page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)); } window.scrollTo(0, 0); });

/* ----------------------------------------------------------- reduced motion */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const { page, errors } = await start(ctx, '/');
  ok('reduced motion: the hero is fully visible at once', await page.evaluate(() => [...document.querySelectorAll('#top h1 span, #top p, #top button')].every((el) => parseFloat(getComputedStyle(el).opacity) > 0.98)));
  ok('reduced motion: hero figures show their final value', /62/.test(await page.locator('#top [aria-hidden]:has-text("62")').first().innerText()));
  ok('reduced motion: looping animations are stilled', await page.evaluate(() => [...document.querySelectorAll('#top *')].every((el) => { const s = getComputedStyle(el); return s.animationName === 'none' || parseFloat(s.animationDuration) <= 0.01 || s.animationPlayState === 'paused' || s.animationIterationCount === '1'; })));
  await scrollThrough(page);
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, 0));
  const hidden = await page.evaluate(async () => { const bad = []; for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); for (const el of document.querySelectorAll('main h2, main h3, main p, main li, main button, main img')) { const r = el.getBoundingClientRect(); if (r.top > 0 && r.bottom < innerHeight && r.width > 30) { let o = 1; for (let n = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); if (o < 0.5 && !el.closest('[aria-hidden="true"]') && !el.closest('.pointer-events-none')) bad.push(el.tagName + ':' + (el.textContent || el.alt || '').trim().slice(0, 30)); } } } return [...new Set(bad)].slice(0, 6); });
  ok('reduced motion: nothing stays invisible while scrolling', hidden.length === 0, hidden.join(' | '));
  const q0 = await page.locator('#voices blockquote').innerText();
  await page.evaluate(() => document.getElementById('voices').scrollIntoView());
  await page.waitForTimeout(8300);
  ok('reduced motion: testimonials do not advance by themselves', (await page.locator('#voices blockquote').innerText()) === q0);
  await page.evaluate(() => window.scrollTo(0, 0));
  const t0 = Date.now();
  await page.locator('#top a:has-text("Preview the patient portal")').click();
  await page.waitForFunction(() => location.pathname === '/portal' && !!document.querySelector('[data-testid="portal"]'), null, { timeout: 5000 });
  ok('reduced motion: the portal opens without the cover animation', Date.now() - t0 < 1500 && (await page.locator('.fixed.z-\\[150\\]').count()) === 0, `${Date.now() - t0}ms`);
  await page.waitForTimeout(600);
  await page.locator('aside nav a:has-text("Health activity")').click();
  await page.waitForTimeout(700);
  ok('reduced motion: figures are final at once', (await page.locator('[data-testid="avg-steps"] [aria-hidden]').innerText()) === '6,953' && (await page.locator('[data-testid="wellness-index"] [aria-hidden]').innerText()) === '84');
  ok('reduced motion: charts are drawn', (await page.locator('section[aria-label="Activity"] svg rect').count()) === 7 && (await page.locator('section[aria-label="Activity"] svg rect').first().evaluate((r) => r.getBoundingClientRect().height)) > 20);
  ok('reduced motion: no console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
  await ctx.close();
}

/* ------------------------------------------------------ keyboard and markup */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const { page } = await start(ctx, '/');
  const ring = () => page.evaluate(() => { const el = document.activeElement; const s = getComputedStyle(el); const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; return `${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24)}${visible ? '' : ' [NO RING]'}`; });
  const inDialog = () => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));

  await page.keyboard.press('Tab');
  ok('site: the first Tab reaches the skip link', (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Skip to content');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const seen = [];
  for (let i = 0; i < 26; i++) { await page.keyboard.press('Tab'); seen.push(await ring()); }
  ok('site: focus is always visible', !seen.some((s) => s.includes('NO RING')), seen.filter((s) => s.includes('NO RING')).join(' | '));
  await scrollThrough(page);
  const m = await page.evaluate(markup);
  ok('site: language is declared', m.lang === 'en');
  ok('site: one h1 and one main', m.h1 === 1 && m.main === 1);
  ok('site: every form control is labelled', m.unlabelled.length === 0, m.unlabelled.join(' | '));
  ok('site: every button and link has a name', m.unnamed.length === 0, m.unnamed.join(' | '));
  ok('site: no dead links, every in-page link has a target', m.dead === 0 && m.orphans.length === 0, `${m.dead} ${m.orphans.join(',')}`);
  ok('site: every image has an alt attribute', m.noAlt === 0, String(m.noAlt));
  ok('site: heading levels never skip', m.headings.every((h, i) => i === 0 || h <= m.headings[i - 1] + 1), m.headings.join(''));
  ok('site: every nav is named', m.navs === 0);
  ok('site: ids are unique', m.ids.length === 0, m.ids.join(','));
  ok('site: external links open safely', await page.evaluate(() => [...document.querySelectorAll('a[target="_blank"]')].every((a) => /noopener/.test(a.rel))));

  // dialogs from the keyboard
  const opener = page.locator('[data-doctor="dr-marlowe"] button:has-text("View profile")');
  await opener.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);
  ok('site: the profile dialog takes focus', await inDialog());
  let escaped = false;
  for (let i = 0; i < 20; i++) { await page.keyboard.press('Tab'); if (!(await inDialog())) escaped = true; }
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+Tab'); if (!(await inDialog())) escaped = true; }
  ok('site: Tab and Shift+Tab stay inside the dialog', !escaped);
  ok('site: the dialog is modal and named', (await page.locator('[role="dialog"]').getAttribute('aria-modal')) === 'true' && !!(await page.locator('[role="dialog"]').getAttribute('aria-label')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  ok('site: Escape returns focus to the opener', (await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'View the profile of Dr. Elena Marlowe');
  // booking by keyboard alone
  await page.locator('#booking [role="radio"]').first().focus();
  await page.keyboard.press('Space');
  ok('site: a specialist can be chosen with Space', (await page.locator('#booking [role="radio"]').first().getAttribute('aria-checked')) === 'true');
  await page.locator('#booking button:has-text("Continue")').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  ok('site: Enter moves the booking on', (await page.locator('#booking [data-testid="booking"]').getAttribute('data-step')) === '1');
  const c1 = await page.evaluate(contrastAudit);
  ok(`site: text contrast reaches AA (${c1.checked} text runs checked)`, c1.low.length === 0, c1.low.slice(0, 8).join(' ; '));

  // the portal
  for (const p of PAGES) {
    await page.goto(`${base}/portal${p}`);
    await page.waitForTimeout(1300);
    const pm = await page.evaluate(markup);
    const current = await page.evaluate(() => document.querySelectorAll('aside nav [aria-current="page"]').length);
    ok(`portal${p || '/overview'}: one h1, labelled controls, named buttons, current page marked`, pm.h1 === 1 && pm.main === 1 && pm.unlabelled.length === 0 && pm.unnamed.length === 0 && current === 1 && pm.navs === 0 && pm.noAlt === 0 && pm.ids.length === 0 && /Vitalora patient portal \(demo\)/.test(await page.title()), JSON.stringify(pm).slice(0, 260));
    ok(`portal${p || '/overview'}: heading levels never skip`, pm.headings.every((h, i) => i === 0 || h <= pm.headings[i - 1] + 1), pm.headings.join(''));
    const c = await page.evaluate(contrastAudit);
    ok(`portal${p || '/overview'}: text contrast reaches AA (${c.checked} checked)`, c.low.length === 0, c.low.slice(0, 8).join(' ; '));
  }
  await page.goto(`${base}/portal`);
  await page.waitForTimeout(1300);
  await page.keyboard.press('Tab');
  ok('portal: skip link first', (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Skip to content');
  const dseen = [];
  for (let i = 0; i < 30; i++) { await page.keyboard.press('Tab'); dseen.push(await ring()); }
  ok('portal: focus is always visible', !dseen.some((s) => s.includes('NO RING')), dseen.filter((s) => s.includes('NO RING')).join(' | '));
  await page.locator('[data-testid="bell"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  let out2 = false;
  for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); if (!(await inDialog())) out2 = true; }
  ok('portal: the notification panel traps focus', !out2 && (await inDialog()));
  const c2 = await page.evaluate(contrastAudit);
  ok(`portal: notification panel contrast (${c2.checked} checked)`, c2.low.length === 0, c2.low.slice(0, 6).join(' ; '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  ok('portal: Escape returns focus to the bell', (await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))) === 'bell');
  await page.locator('[data-testid="dose"][data-med="med-4"] [role="checkbox"]').focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  ok('portal: a dose ticks with Space', (await page.locator('[data-testid="dose"][data-med="med-4"] [role="checkbox"]').getAttribute('aria-checked')) === 'true');
  await page.goto(`${base}/portal/profile`);
  await page.waitForTimeout(1200);
  await page.locator('[role="switch"][aria-label="Wellness tips"]').focus();
  await page.keyboard.press('Space');
  ok('portal: a switch toggles with Space', (await page.locator('[role="switch"][aria-label="Wellness tips"]').getAttribute('aria-checked')) === 'true');
  await page.locator('header button:has-text("Book a visit")').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  const c3 = await page.evaluate(contrastAudit);
  ok(`portal: booking dialog contrast (${c3.checked} checked)`, c3.low.length === 0, c3.low.slice(0, 6).join(' ; '));
  await page.keyboard.press('Escape');
  await page.goto(`${base}/nowhere`);
  await page.waitForTimeout(900);
  const c4 = await page.evaluate(contrastAudit);
  ok('404: one h1, contrast AA', (await page.locator('h1').count()) === 1 && c4.low.length === 0, c4.low.join(' ; '));
  await ctx.close();
}

/* -------------------------------------------- small screens: targets, reflow */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const { page } = await start(ctx, '/');
  await scrollThrough(page);
  const small = await page.evaluate(tiny);
  ok('site on a phone: tap targets are at least 24 px', small.length === 0, small.slice(0, 6).join('; '));
  const c = await page.evaluate(contrastAudit);
  ok(`site on a phone: text contrast (${c.checked} checked)`, c.low.length === 0, c.low.slice(0, 6).join(' ; '));
  await ctx.close();
}
for (const width of [320, 768, 1024, 1920]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const { page } = await start(ctx, '/');
  let worst = 0;
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 800) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); worst = Math.max(worst, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)); }
  ok(`reflow: website at ${width} px has no horizontal overflow`, worst === 0, String(worst));
  const bad = [];
  for (const p of PAGES) {
    await page.goto(`${base}/portal${p}`);
    await page.waitForTimeout(900);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o !== 0) bad.push(`${p || '/overview'} +${o}`);
  }
  ok(`reflow: portal at ${width} px has no horizontal overflow`, bad.length === 0, bad.join(', '));
  await ctx.close();
}

console.log(out.join('\n'));
console.log(`\na11y: ${out.filter((r) => r.startsWith('PASS')).length} passed, ${out.filter((r) => r.startsWith('FAIL')).length} failed`);
await browser.close();
