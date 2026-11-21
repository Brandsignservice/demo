// Reduced motion, keyboard, markup, contrast and reflow checks. usage: node tests/a11y.mjs [base]
import { chromium, DAY } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4181';
const browser = await chromium.launch();
const out = [];
const ok = (n, p, e = '') => out.push(`${p ? 'PASS' : 'FAIL'}  ${n}${!p && e !== '' ? '  — ' + e : ''}`);
const PAGES = ['', '/stats', '/tournaments', '/matches', '/achievements', '/leaderboard', '/notifications'];
const start = async (ctx, path) => {
  const page = await ctx.newPage();
  const errors = [];
  // Motion prints a development-only note when the system asks for reduced motion; it is not an error
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/You have Reduced Motion enabled/.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}${path}?demoDate=${DAY}&intro=0`);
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
  const scope = document.querySelector('[role="dialog"]');
  for (const node of nodes) {
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || !el || el.closest('[aria-hidden="true"], .sr-only, :disabled, script, style, svg, option')) continue;
    if (scope && !scope.contains(el)) continue; // a dialog is open: judge what can be read
    let faded = false;
    for (let n = el; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.95) { faded = true; break; } }
    if (faded) continue;
    const s = getComputedStyle(el);
    if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || s.webkitTextStrokeWidth !== '0px') { skipped++; continue; } // outlined display text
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
    const paint = (n) => {
      const st = getComputedStyle(n);
      if (st.backgroundImage !== 'none' || n.tagName === 'IMG' || n.tagName === 'CANVAS' || n.tagName === 'svg' || n.closest('svg')) return 'picture';
      // the slanted plate of a button is drawn by its ::before
      const plate = n.classList?.contains('btn') ? getComputedStyle(n, '::before') : null;
      if (plate && plate.backgroundImage !== 'none') return 'picture';
      const c = parse(plate && parse(plate.backgroundColor)[3] > 0 ? plate.backgroundColor : st.backgroundColor);
      return c;
    };
    if (at === -1) {
      // not hit-testable (pointer-events: none): fall back to the element's own ancestors
      for (let n = el; n; n = n.parentElement) { const c = paint(n); if (c === 'picture') { unknown = true; break; } if (c[3] > 0) { layers.push(c); if (c[3] >= 0.995) break; } }
    } else {
      if (stack.slice(0, at).some((x) => !el.contains(x) && getComputedStyle(x).pointerEvents !== 'none')) { covered++; continue; } // something sits on top of it
      for (const n of stack.slice(at)) { const c = paint(n); if (c === 'picture') { unknown = true; break; } if (c[3] > 0) { layers.push(c); if (c[3] >= 0.995) break; } }
    }
    if (unknown) { skipped++; continue; } // over a picture or gradient: judged by eye instead
    let bg = [7, 6, 11, 1];
    for (const c of layers.reverse()) bg = over(c, bg);
    const fg = over(parse(s.color), bg);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    const value = ratio(fg, bg);
    checked++;
    if (value < (large ? 3 : 4.5) - 0.01) low.push(`"${text.slice(0, 28)}" ${value.toFixed(2)} (${Math.round(size)}px rgb(${fg.slice(0, 3).map(Math.round).join(',')}) on rgb(${bg.slice(0, 3).map(Math.round).join(',')}))`);
  }
  if (!scope) window.scrollTo(0, 0);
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
  headings: [...document.querySelectorAll('h1, h2, h3, h4')].filter((h) => !h.closest('[role="dialog"]') && h.getBoundingClientRect().width > 0).map((h) => Number(h.tagName[1])),
  navs: [...document.querySelectorAll('nav')].filter((n) => !n.getAttribute('aria-label')).length,
  ids: (() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })(),
  main: document.querySelectorAll('main').length,
  nested: [...document.querySelectorAll('a a, a button, button button, button a')].map((el) => el.outerHTML.slice(0, 60)),
  roles: [...document.querySelectorAll('[role="radiogroup"], [role="tablist"], [role="table"], [role="dialog"], [role="img"]')].filter((el) => !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map((el) => el.outerHTML.slice(0, 70)),
});
const tiny = () => [...document.querySelectorAll('a, button, input, select, textarea, [role="switch"], [role="checkbox"], [role="radio"], [role="tab"]')].filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && s.visibility !== 'hidden' && !el.classList.contains('sr-only') && (r.width < 24 || r.height < 24); }).map((el) => `${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 22)} ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
const scrollThrough = (page) => page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)); } window.scrollTo(0, 0); });
const levels = (h) => h.every((x, i) => i === 0 || x <= h[i - 1] + 1);

/* ----------------------------------------------------------- reduced motion */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page0 = await ctx.newPage();
  await page0.goto(`${base}/?demoDate=${DAY}`);
  await page0.waitForTimeout(500);
  ok('reduced motion: no loading sequence', (await page0.locator('[data-testid="preloader"]').count()) === 0);
  await page0.close();
  const { page, errors } = await start(ctx, '/');
  ok('reduced motion: the hero is fully visible at once', await page.evaluate(() => [...document.querySelectorAll('#top h1 span, #top p, #top button')].filter((el) => !el.closest('[aria-hidden="true"]') || el.closest('h1')).every((el) => parseFloat(getComputedStyle(el).opacity) > 0.98 && el.getBoundingClientRect().height > 0)));
  ok('reduced motion: looping animations are stilled', await page.evaluate(() => [...document.querySelectorAll('body *')].every((el) => { const s = getComputedStyle(el); return s.animationName === 'none' || parseFloat(s.animationDuration) <= 0.01 || s.animationPlayState === 'paused' || s.animationIterationCount === '1'; })));
  const frame = () => page.evaluate(() => { const c = document.querySelector('[data-testid="particles"]'); return c ? c.toDataURL().length + ':' + c.toDataURL().slice(-120) : 'none'; });
  const f1 = await frame();
  await page.waitForTimeout(700);
  ok('reduced motion: the particle field holds still', (await frame()) === f1);
  await scrollThrough(page);
  await page.waitForTimeout(900);
  const hidden = await page.evaluate(async () => { const bad = []; for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); for (const el of document.querySelectorAll('main h2, main h3, main p, main li, main button, main img')) { const r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20 || r.width === 0 || el.closest('[aria-hidden="true"], :disabled')) continue; let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); if (o < 0.5) bad.push((el.textContent || el.tagName).trim().slice(0, 24)); } } window.scrollTo(0, 0); return [...new Set(bad)]; });
  ok('reduced motion: nothing stays invisible while scrolling', hidden.length === 0, hidden.slice(0, 6).join(' | '));
  await page.evaluate(() => document.getElementById('matches').scrollIntoView());
  await page.waitForTimeout(800);
  const sim = page.locator('#matches [data-testid="sim"]');
  const i0 = await sim.getAttribute('data-index');
  await page.waitForTimeout(4200);
  ok('reduced motion: the match simulation waits to be started', (await sim.getAttribute('data-index')) === i0 && (await sim.getAttribute('data-playing')) === 'false' && /Simulation paused/i.test(await page.locator('[data-testid="sim-status"]').first().innerText()));
  await page.locator('[data-testid="sim-step"]').first().click();
  await page.waitForTimeout(200);
  ok('reduced motion: and can still be stepped by hand', Number(await sim.getAttribute('data-index')) === Number(i0) + 1 && Number(await page.locator('[data-testid="sim-a"] .sr-only').first().innerText()) + Number(await page.locator('[data-testid="sim-b"] .sr-only').first().innerText()) === Number(i0) + 1);
  await page.evaluate(() => document.getElementById('stats').scrollIntoView());
  await page.waitForTimeout(350);
  ok('reduced motion: figures show their final value at once', /250K\+/i.test((await page.locator('#stats').innerText()).replace(/\s+/g, '')) && /1M\+/i.test((await page.locator('#stats').innerText()).replace(/\s+/g, '')));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('#top button:has-text("Explore tournaments")').click();
  await page.waitForTimeout(350);
  ok('reduced motion: in-page links jump instead of gliding', Math.abs(await page.evaluate(() => document.getElementById('tournaments').getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))) <= 10);
  const t0 = Date.now();
  await page.locator('header a:has-text("Player hub")').first().click();
  await page.waitForFunction(() => location.pathname === '/hub' && !!document.querySelector('[data-testid="hub"]'), null, { timeout: 5000 });
  ok('reduced motion: the hub opens without the slice transition', Date.now() - t0 < 1500, `${Date.now() - t0}ms`);
  await page.waitForTimeout(500);
  ok('reduced motion: hub figures are final at once', (await page.locator('[data-testid="xp"]').innerText()).trim() === '17,640 XP' && (await page.locator('[data-testid="rail-level"]').innerText()).trim() === '18');
  await page.goto(`${base}/hub/stats?demoDate=${DAY}&intro=0`);
  await page.waitForTimeout(700);
  ok('reduced motion: charts are drawn', await page.evaluate(() => { const c = document.querySelector('[data-testid="points-chart"] path, [data-testid="points-chart"] polyline'); const r = document.querySelector('[data-testid="radar"] polygon:last-of-type'); return !!c && c.getBoundingClientRect().width > 200 && !!r && r.getBoundingClientRect().width > 60; }));
  ok('reduced motion: no console errors', errors.length === 0, errors.join(' | ').slice(0, 200));
  await ctx.close();
}

/* ------------------------------------------------------ keyboard and markup */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const { page } = await start(ctx, '/');
  const ring = () => page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return 'end of page'; const s = getComputedStyle(el); const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; return `${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24)}${visible ? '' : ' [NO RING]'}`; });
  const inDialog = () => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));

  await page.keyboard.press('Tab');
  ok('site: the first Tab reaches the skip link', (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Skip to content');
  ok('site: the skip link becomes visible when focused', await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.width > 80 && r.height > 30; }));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const seen = [];
  for (let i = 0; i < 30; i++) { await page.keyboard.press('Tab'); seen.push(await ring()); }
  ok('site: focus is always visible', !seen.some((s) => s.includes('NO RING')), seen.filter((s) => s.includes('NO RING')).join(' | '));
  await scrollThrough(page);
  const m = await page.evaluate(markup);
  ok('site: language is declared', m.lang === 'en');
  ok('site: one h1 and one main', m.h1 === 1 && m.main === 1);
  ok('site: every form control is labelled', m.unlabelled.length === 0, m.unlabelled.join(' | '));
  ok('site: every button and link has a name', m.unnamed.length === 0, m.unnamed.join(' | '));
  ok('site: no dead links, every in-page link has a target', m.dead === 0 && m.orphans.length === 0, `${m.dead} ${m.orphans.join(',')}`);
  ok('site: every image has an alt attribute', m.noAlt === 0, String(m.noAlt));
  ok('site: heading levels never skip', levels(m.headings), m.headings.join(''));
  ok('site: every nav is named', m.navs === 0);
  ok('site: ids are unique', m.ids.length === 0, m.ids.join(','));
  ok('site: no interactive element sits inside another', m.nested.length === 0, m.nested.slice(0, 3).join(' | '));
  ok('site: groups, tab lists, tables and images with a role are named', m.roles.length === 0, m.roles.slice(0, 3).join(' | '));
  ok('site: external links open safely', await page.evaluate(() => [...document.querySelectorAll('a[target="_blank"]')].every((a) => /noopener/.test(a.rel))));
  ok('site: the page title says what this is', /Oblivion/i.test(await page.title()));

  // a game from the keyboard
  await page.locator('#games [data-testid="game"][data-game="titan"]:visible button').first().focus();
  await page.waitForTimeout(900);
  ok('site: focusing a game slat opens it', (await page.locator('#games [data-testid="game"][data-game="titan"]:visible').getAttribute('data-active')) === 'true');
  await page.keyboard.press('Tab');
  ok('site: Tab reaches its "Explore" button', (await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))) === 'explore');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  ok('site: the game dialog takes focus', await inDialog());
  let escaped = false;
  for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); if (!(await inDialog())) escaped = true; }
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+Tab'); if (!(await inDialog())) escaped = true; }
  ok('site: Tab and Shift+Tab stay inside the dialog', !escaped);
  ok('site: the dialog is modal and named', (await page.locator('[role="dialog"]').getAttribute('aria-modal')) === 'true' && !!(await page.locator('[role="dialog"]').getAttribute('aria-label')));
  ok('site: the page behind the dialog cannot scroll', await page.evaluate(() => { const y = window.scrollY; window.scrollBy(0, 300); const moved = window.scrollY !== y; window.scrollTo(0, y); return !moved || getComputedStyle(document.documentElement).overflow === 'hidden' || getComputedStyle(document.body).overflow === 'hidden' || document.documentElement.classList.contains('locked'); }));
  const c0 = await page.evaluate(contrastAudit);
  ok(`site: game dialog contrast (${c0.checked} text runs checked)`, c0.low.length === 0, c0.low.slice(0, 6).join(' ; '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  ok('site: Escape returns focus to the button that opened it', (await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))) === 'explore');
  // the other overlays
  for (const [kind, opener] of [['tournament', '#tournaments [data-tournament="protocol-zero"] h3 button'], ['player', '#players [data-testid="board-row"] button'], ['team', '[data-testid="team-profile"]'], ['match', '#matches [data-testid="schedule"] button']]) {
    await page.locator(opener).first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    const c = await page.evaluate(contrastAudit);
    ok(`site: ${kind} dialog opens from the keyboard, contrast AA (${c.checked} checked)`, (await page.locator('[data-testid="overlay"]').getAttribute('data-kind')) === kind && (await inDialog()) && c.low.length === 0, c.low.slice(0, 6).join(' ; '));
    if (kind === 'tournament') {
      await page.locator('[role="dialog"] [role="radio"]:has-text("Bracket")').focus();
      await page.keyboard.press('Space');
      await page.waitForTimeout(400);
      const cb = await page.evaluate(contrastAudit);
      ok(`site: the bracket is reachable by keyboard, contrast AA (${cb.checked} checked)`, (await page.locator('[data-testid="bracket-match"]').count()) === 7 && cb.low.length === 0, cb.low.slice(0, 6).join(' ; '));
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
  }
  // tabs, filters and the form by keyboard alone
  await page.locator('[data-testid="team-tab"]').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  ok('site: arrow keys move between team tabs', (await page.locator('[data-testid="team-stage"]').getAttribute('data-team')) === 'crimson' && (await page.evaluate(() => document.activeElement?.getAttribute('data-team'))) === 'crimson');
  ok('site: only the selected tab is in the tab order', (await page.locator('[data-testid="team-tab"][tabindex="0"]').count()) === 1);
  await page.locator('#tournaments [role="radio"]:has-text("Void Racing")').focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  ok('site: a filter chip can be chosen with Space', (await page.locator('#tournaments [role="radio"]:has-text("Void Racing")').getAttribute('aria-checked')) === 'true' && (await page.locator('[data-testid="tournament-count"]').innerText()).trim() === '1');
  await page.locator('#players button[data-sort="kd"]').first().focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  ok('site: the ladder can be sorted from the keyboard', (await page.locator('#players [data-testid="board"]').getAttribute('data-sort')) === 'kd' && (await page.locator('#players [role="columnheader"][aria-sort="descending"]').count()) === 1);
  const form = page.locator('[data-testid="join-form"]');
  await form.locator('[name="username"]').focus();
  await page.keyboard.type('Keysonly');
  await page.keyboard.press('Tab');
  await page.keyboard.type('keys@example.com');
  await page.keyboard.press('Tab');
  await form.locator('[name="game"]').selectOption('titan');
  await form.locator('[role="radio"]:has-text("Vanguard")').focus();
  await page.keyboard.press('Space');
  ok('site: a role can be chosen with Space', (await form.locator('[role="radio"]:has-text("Vanguard")').getAttribute('aria-checked')) === 'true');
  await form.locator('button[type="submit"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  ok('site: registration works by keyboard alone', (await page.locator('[data-testid="join-done"]').count()) === 1 && /KEYSONLY/.test(await page.locator('[data-testid="join-done"]').innerText()));
  ok('site: the result is announced', (await page.locator('[data-testid="join-done"]').getAttribute('role')) === 'status' || (await page.locator('[role="status"]').count()) >= 1);
  await page.evaluate(() => window.scrollTo(0, 0));
  const c1 = await page.evaluate(contrastAudit);
  ok(`site: text contrast reaches AA (${c1.checked} text runs checked)`, c1.low.length === 0, c1.low.slice(0, 8).join(' ; '));
  // an error state
  await page.locator('[data-testid="join-edit"]').click();
  await page.waitForTimeout(500);
  await form.locator('[name="username"]').fill('');
  await form.locator('button[type="submit"]').click();
  await page.waitForTimeout(400);
  ok('site: form errors are tied to their fields', await form.evaluate((f) => [...f.querySelectorAll('[aria-invalid="true"]')].length >= 2 && [...f.querySelectorAll('input[aria-invalid="true"]')].every((i) => { const id = i.getAttribute('aria-describedby'); return !!id && id.split(' ').some((x) => document.getElementById(x)?.getAttribute('role') === 'alert'); })));
  await page.mouse.move(2, 2); // a hovered button is mid-change; judge it at rest
  await page.waitForTimeout(400);
  const c1e = await page.evaluate(contrastAudit);
  ok(`site: error messages are readable (${c1e.checked} checked)`, c1e.low.length === 0, c1e.low.slice(0, 6).join(' ; '));

  // the hub
  await page.evaluate(() => localStorage.clear());
  for (const p of PAGES) {
    await page.goto(`${base}/hub${p}?demoDate=${DAY}&intro=0`);
    await page.waitForTimeout(1300);
    const pm = await page.evaluate(markup);
    const current = await page.evaluate(() => document.querySelectorAll('header nav [aria-current="page"]').length);
    ok(`hub${p || '/profile'}: one h1, labelled controls, named buttons, current section marked`, pm.h1 === 1 && pm.main === 1 && pm.unlabelled.length === 0 && pm.unnamed.length === 0 && current === 1 && pm.navs === 0 && pm.noAlt === 0 && pm.ids.length === 0 && pm.nested.length === 0 && pm.roles.length === 0 && /Oblivion/i.test(await page.title()), JSON.stringify({ ...pm, headings: undefined, current }).slice(0, 300));
    ok(`hub${p || '/profile'}: heading levels never skip`, levels(pm.headings), pm.headings.join(''));
    const c = await page.evaluate(contrastAudit);
    ok(`hub${p || '/profile'}: text contrast reaches AA (${c.checked} checked)`, c.low.length === 0, c.low.slice(0, 8).join(' ; '));
  }
  await page.goto(`${base}/hub?demoDate=${DAY}&intro=0`);
  await page.waitForTimeout(1300);
  await page.keyboard.press('Tab');
  ok('hub: skip link first', (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Skip to content');
  const dseen = [];
  for (let i = 0; i < 30; i++) { await page.keyboard.press('Tab'); dseen.push(await ring()); }
  ok('hub: focus is always visible', !dseen.some((s) => s.includes('NO RING')), dseen.filter((s) => s.includes('NO RING')).join(' | '));
  await page.locator('header nav a:has-text("Badges")').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(900);
  ok('hub: moving to a section puts focus on its content', await page.evaluate(() => document.activeElement?.id === 'hub-main' || !!document.activeElement?.closest('#hub-main')));
  await page.locator('[data-testid="badge"][data-badge="standout"] [data-testid="claim"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  ok('hub: a badge can be claimed from the keyboard', (await page.locator('[data-testid="badge"][data-badge="standout"]').getAttribute('data-state')) === 'claimed');
  await page.goto(`${base}/hub?demoDate=${DAY}&intro=0`);
  await page.waitForTimeout(1200);
  await page.locator('[data-testid="edit"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  let out2 = false;
  for (let i = 0; i < 16; i++) { await page.keyboard.press('Tab'); if (!(await inDialog())) out2 = true; }
  ok('hub: the profile editor traps focus', !out2 && (await inDialog()));
  const c3 = await page.evaluate(contrastAudit);
  ok(`hub: editor dialog contrast (${c3.checked} checked)`, c3.low.length === 0, c3.low.slice(0, 6).join(' ; '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  ok('hub: Escape returns focus to "Edit profile"', (await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))) === 'edit');
  await page.goto(`${base}/nowhere?demoDate=${DAY}&intro=0`);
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
  const pm = await page.evaluate(markup);
  ok('site on a phone: heading levels never skip', levels(pm.headings), pm.headings.join(''));
  const c = await page.evaluate(contrastAudit);
  ok(`site on a phone: text contrast (${c.checked} checked)`, c.low.length === 0, c.low.slice(0, 6).join(' ; '));
  ok('site on a phone: form text is 16 px so the page does not zoom', await page.evaluate(() => [...document.querySelectorAll('input, select, textarea')].every((el) => parseFloat(getComputedStyle(el).fontSize) >= 16)));
  for (const p of ['', '/matches', '/leaderboard']) {
    await page.goto(`${base}/hub${p}?demoDate=${DAY}&intro=0`);
    await page.waitForTimeout(1200);
    const ch = await page.evaluate(contrastAudit);
    ok(`hub${p || '/profile'} on a phone: text contrast (${ch.checked} checked)`, ch.low.length === 0, ch.low.slice(0, 6).join(' ; '));
  }
  await ctx.close();
}
for (const width of [320, 768, 1024, 1280, 1920]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const { page } = await start(ctx, '/');
  let worst = 0;
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 800) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); worst = Math.max(worst, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)); }
  ok(`reflow: website at ${width} px has no horizontal overflow`, worst === 0, String(worst));
  const cut = await page.evaluate(() => [...document.querySelectorAll('main h2, main h3, main .btn')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && !el.closest('[aria-hidden="true"], .overflow-x-auto') && (r.left < -1 || r.right > innerWidth + 1); }).map((el) => el.textContent.trim().slice(0, 20)));
  ok(`reflow: website at ${width} px keeps headings and buttons on screen`, cut.length === 0, cut.slice(0, 5).join(' | '));
  const bad = [];
  const clash = [];
  for (const p of PAGES) {
    await page.goto(`${base}/hub${p}?demoDate=${DAY}&intro=0`);
    await page.waitForTimeout(900);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o !== 0) bad.push(`${p || '/profile'} +${o}`);
    // nothing in the top bar may sit on top of anything else
    const hit = await page.evaluate(() => { const items = [...document.querySelectorAll('header a, header button, header p')].filter((el) => el.getBoundingClientRect().width > 0).map((el) => ({ r: el.getBoundingClientRect(), n: (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 14), el })); const out = []; for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j]; if (a.el.contains(b.el) || b.el.contains(a.el)) continue; if (a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) out.push(`${a.n}×${b.n}`); } return out; });
    if (hit.length) clash.push(`${p || '/profile'} ${hit[0]}`);
  }
  ok(`reflow: hub at ${width} px has no horizontal overflow`, bad.length === 0, bad.join(', '));
  ok(`reflow: hub at ${width} px keeps its top bar untangled`, clash.length === 0, clash.slice(0, 3).join(', '));
  await ctx.close();
}

console.log(out.join('\n'));
console.log(`\na11y: ${out.filter((r) => r.startsWith('PASS')).length} passed, ${out.filter((r) => r.startsWith('FAIL')).length} failed`);
await browser.close();
