// Walk-through of the player hub on a phone. usage: node tests/hub.phone.mjs [base]
import { open, OUT } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4181';
const t = await open({ width: 390, height: 844, mobile: true });
const { page, ok, wait, text, count, tid, dialog, overflow, state, fresh, tap, closeDialog } = t;
const hubPage = () => tid('hub').getAttribute('data-page');
const bar = page.locator('nav[aria-label="Hub sections"]:visible');
const tab = async (label, slug) => { await bar.locator(`a[aria-label="${label}"]`).click(); await page.waitForFunction((s) => document.querySelector('[data-testid="hub"]')?.getAttribute('data-page') === s, slug, { timeout: 5000 }).catch(() => {}); await wait(900); };
const more = async (label, slug) => { await bar.locator('button[aria-label="More sections"]').click(); await wait(700); await dialog().locator(`button:has-text("${label}")`).click(); await page.waitForFunction((s) => document.querySelector('[data-testid="hub"]')?.getAttribute('data-page') === s, slug, { timeout: 5000 }).catch(() => {}); await wait(1000); };
const seg = (group, label) => page.locator(`[role="radiogroup"][aria-label="${group}"] [role="radio"]`).filter({ hasText: label }).first();
const fits = () => page.evaluate(() => [...document.querySelectorAll('main *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !el.closest('.overflow-x-auto, .no-scrollbar, [aria-hidden="true"]'); }).length);

try {
await fresh(base, '/hub');

/* ------------------------------------------------------------------------- shell */
ok('hub on a phone: profile first, one h1', (await hubPage()) === 'profile' && (await count('h1')) === 1);
ok('hub on a phone: the desktop bar and the rail are hidden', !(await page.locator('header nav[aria-label="Hub sections"]').isVisible()) && !(await page.locator('aside[aria-label="Your player card"]').isVisible()));
ok('hub on a phone: tab bar with four sections and "more"', (await bar.locator('a').count()) === 4 && (await bar.locator('button[aria-label="More sections"]').count()) === 1 && (await bar.locator('a[aria-current="page"]').getAttribute('aria-label')) === 'Profile');
ok('hub on a phone: the tab bar stays at the bottom', await bar.evaluate((el) => { const r = el.getBoundingClientRect(); return getComputedStyle(el).position === 'fixed' && Math.abs(r.bottom - innerHeight) <= 1 && r.width === innerWidth; }));
ok('hub on a phone: bell with the unread count', /3 unread/.test((await tid('bell').getAttribute('aria-label')) ?? '') && /3/.test(await tid('bell').innerText()));
ok('hub on a phone: labelled as simulated and concept data', /simulated/i.test(await text('header')) && /Everything in the hub is simulated data for a made-up player/i.test(await text('main')));
ok('hub on a phone: no horizontal overflow', (await overflow()) === 0 && (await fits()) === 0);
await page.screenshot({ path: `${OUT}/hp-profile.png` });

/* ----------------------------------------------------------------------- profile */
ok('profile: card', (await text('[data-testid="handle"]')) === 'NIGHTJAR' && (await text('[data-testid="xp"]')) === '17,640 XP');
await tap(tid('edit'));
await wait(800);
ok('editor: opens as a sheet from the bottom', await dialog().evaluate((el) => Math.abs(el.getBoundingClientRect().bottom - innerHeight) <= 2 && el.getBoundingClientRect().width === innerWidth));
ok('editor: text fields are 16 px so the page does not zoom', await tid('editor').locator('[name="handle"]').evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16));
await tid('editor').locator('[name="handle"]').fill('Pocketace');
await tid('editor').locator('button[type="submit"]').click();
await wait(1000);
ok('editor: saving renames the player', (await text('[data-testid="handle"]')) === 'POCKETACE' && (await state()).profile.handle === 'POCKETACE');
await tap(tid('invite-accept'));
await wait(700);
ok('profile: the invite can be accepted', (await state()).teamId === 'orchard' && /Night Orchard/i.test(await text('[data-testid="my-team"]')));

/* -------------------------------------------------------------------- statistics */
await tab('Statistics', 'stats');
ok('statistics: opens from the tab bar', (await bar.locator('a[aria-current="page"]').getAttribute('aria-label')) === 'Statistics' && (await text('[data-testid="points-now"]')) === '2,404');
await tap(seg('Matches shown', 'Last 10'));
await wait(800);
ok('statistics: range switch', /\+52/.test(await text('[data-testid="points-change"]')) && (await text('[data-testid="span-winrate"]')) === '60.0%');
ok('statistics: the chart fits the screen', await tid('points-chart').evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 250 && r.right <= innerWidth; }));
ok('statistics: skill labels are not clipped', await tid('radar').evaluate((svg) => { const b = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].every((n) => { const r = n.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1; }); }));
ok('statistics: long titles wrap instead of being cut', await page.locator('[data-title="shadow"] [role="cell"]').first().evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && /Shadow Protocol/i.test(el.textContent)));
ok('statistics: fits', (await overflow()) === 0 && (await fits()) === 0);
await page.screenshot({ path: `${OUT}/hp-stats.png` });

/* ----------------------------------------------------------------- match history */
await tab('Match history', 'matches');
ok('history: season summary', (await text('[data-testid="h-count"]')) === '48' && (await text('[data-testid="h-record"]')) === '28–20');
await tid('f-game').selectOption('eclipse');
await wait(700);
ok('history: filter by title', (await text('[data-testid="h-count"]')) === '8' && (await text('[data-testid="h-record"]')) === '3–5');
await tap(seg('Filter by result', 'Wins'));
await wait(700);
ok('history: filter by result', (await text('[data-testid="h-count"]')) === '3' && (await page.locator('[data-testid="history-row"]').count()) === 3);
await tap(page.locator('[data-testid="history-row"]').first().locator('button').first());
await wait(600);
ok('history: details open in place', (await count('[data-testid="history-detail"]')) === 1 && (await overflow()) === 0);
ok('history: fits', (await fits()) === 0);
await page.screenshot({ path: `${OUT}/hp-matches.png` });

/* ------------------------------------------------------------------- tournaments */
await tab('Tournaments', 'tournaments');
ok('tournaments: your entry and the open ones', (await tid('events-mine').locator('[data-testid="event"]').count()) === 1 && (await tid('events-open').locator('[data-testid="event"]').count()) === 3);
await tap(page.locator('[data-testid="event"][data-tournament="rift-runners"] [data-testid="enter"]'));
await wait(900);
ok('tournaments: enter from a phone', (await state()).entries.includes('rift-runners') && (await tid('events-mine').locator('[data-testid="event"]').count()) === 2);
await tap(page.locator('[data-testid="event"][data-tournament="rift-runners"] [data-testid="details"]'));
await wait(900);
await dialog().locator('[role="radiogroup"][aria-label="Tournament sections"] [role="radio"]').filter({ hasText: 'Overview' }).scrollIntoViewIfNeeded();
ok('tournaments: details as a sheet, without widening the page', (await tid('tournament-view').getAttribute('data-entered')) === 'true' && (await overflow()) === 0 && await dialog().evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
await closeDialog();
ok('tournaments: fits', (await fits()) === 0);

/* ----------------------------------------------------------------- more sections */
await bar.locator('button[aria-label="More sections"]').click();
await wait(700);
ok('more: lists the other three sections with their counts', (await dialog().locator('li').count()) === 3 && /Achievements/i.test(await dialog().innerText()) && /Leaderboard/i.test(await dialog().innerText()) && /Notifications/i.test(await dialog().innerText()));
await page.screenshot({ path: `${OUT}/hp-more.png` });
await closeDialog();
await more('Achievements', 'achievements');
ok('achievements: opens from "more", which is then marked as current', (await hubPage()) === 'achievements' && (await bar.locator('button[aria-label="More sections"]').getAttribute('aria-current')) === 'page' && (await count('[role="dialog"]')) === 0);
await tap(page.locator('[data-testid="badge"][data-badge="six-worlds"] [data-testid="claim"]'));
await wait(800);
ok('achievements: claim', (await text('[data-testid="b-xp"]')) === '18,340' && (await text('[data-testid="b-level"]')) === '19' && (await text('[data-testid="b-claimed"]')) === '4/12');
ok('achievements: fits', (await overflow()) === 0 && (await fits()) === 0);
await page.screenshot({ path: `${OUT}/hp-achievements.png` });
await more('Leaderboard', 'leaderboard');
const brow = page.locator('[data-testid="board-row"]');
ok('leaderboard: all thirty-two and your own row', (await brow.count()) === 32 && /POCKETACE/.test(await text('[data-testid="board-me"]')) && /Night Orchard \(trial\)/i.test(await text('[data-testid="board-me"]')));
ok('leaderboard: rank, player and points fit; the rest is left to wider screens', await brow.first().evaluate((row) => { const cells = [...row.querySelectorAll('[role="cell"]')].filter((c) => c.getBoundingClientRect().width > 0); return cells.length === 3 && cells.every((c) => c.getBoundingClientRect().right <= innerWidth); }));
ok('leaderboard: team names are not cut short', await page.evaluate(() => [...document.querySelectorAll('[data-testid="board-row"] .truncate')].filter((el) => el.getBoundingClientRect().width > 0 && el.scrollWidth > el.clientWidth + 1).length === 0));
await page.locator('button[data-sort="points"]').first().click();
await wait(900);
await page.locator('button[data-sort="points"]').first().click();
await wait(900);
ok('leaderboard: sorting works by touch', (await brow.first().getAttribute('data-player')) === 'mako');
await tap(brow.first().locator('button').first());
await wait(900);
ok('leaderboard: a player opens as a sheet', (await tid('player-view').getAttribute('data-player')) === 'mako' && (await overflow()) === 0 && await dialog().evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
await page.screenshot({ path: `${OUT}/hp-player.png` });
await closeDialog();
await page.screenshot({ path: `${OUT}/hp-leaderboard.png` });
await tap(tid('bell'));
await wait(1000);
ok('notifications: the bell opens them', (await hubPage()) === 'notifications' && (await page.locator('[data-testid="notice"]').count()) >= 6);
await tid('read-all').click();
await wait(700);
ok('notifications: mark all read clears the bell', /0 unread/.test((await tid('bell').getAttribute('aria-label')) ?? '') && !/\d/.test(await tid('bell').innerText()));
ok('notifications: fits', (await overflow()) === 0 && (await fits()) === 0);
await page.screenshot({ path: `${OUT}/hp-notifications.png` });

/* ----------------------------------------------------------------- touch targets */
for (const [label, slug, viaMore] of [['Profile', 'profile', false], ['Statistics', 'stats', false], ['Match history', 'matches', false], ['Tournaments', 'tournaments', false], ['Achievements', 'achievements', true], ['Leaderboard', 'leaderboard', true]]) {
  if (viaMore) await more(label, slug);
  else await tab(label, slug);
  const small = await page.evaluate(() => [...document.querySelectorAll('a, button, input, select, textarea, [role="radio"], [role="tab"], [role="switch"]')].filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && s.visibility !== 'hidden' && !el.classList.contains('sr-only') && (r.width < 24 || r.height < 24); }).map((el) => `${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 20)} ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`));
  ok(`${label}: touch targets are at least 24 px`, small.length === 0, small.slice(0, 5).join('; '));
  ok(`${label}: content clears the tab bar`, await page.evaluate(() => { const main = document.querySelector('main'); return parseFloat(getComputedStyle(main.parentElement).paddingBottom) >= 70; }));
}
} catch (err) {
  ok('the walk-through ran to the end', false, String(err?.message ?? err).split('\n').slice(0, 3).join(' '));
  await page.screenshot({ path: `${OUT}/hp-crash.png` }).catch(() => {});
}
await t.finish('player hub (phone)');
