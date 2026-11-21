// Walk-through of the public website. usage: node tests/site.mjs [base] [phone]
import { open, OUT, DAY } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4181';
const phone = process.argv[3] === 'phone';
const t = await open(phone ? { width: 390, height: 844, mobile: true } : {});
const { page, ctx, ok, wait, text, count, tid, dialog, overflow, state, fresh, settle, top, landed, reveal, tap, closeDialog } = t;
const P = phone ? 'phone' : 'desktop';
const goTop = async () => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await wait(350); };
const sr = async (id) => Number(await tid(id).first().locator('.sr-only').first().innerText());
const overlay = () => tid('overlay');
const toastText = async () => (await page.locator('[role="status"]').allInnerTexts()).join(' | ');
const ttab = async (label) => { const b = dialog().locator('[role="radiogroup"][aria-label="Tournament sections"] [role="radio"]').filter({ hasText: label }); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(500); };

/* ----------------------------------------------------------------- boot sequence */
{
  const p2 = await ctx.newPage();
  await p2.goto(`${base}/?demoDate=${DAY}`);
  await p2.waitForTimeout(350);
  const boot = p2.locator('[data-testid="preloader"]');
  ok('boot: the loading sequence covers the first visit', (await boot.count()) === 1 && (await boot.getAttribute('aria-label')) === 'Loading Oblivion');
  ok('boot: the page behind it is already there', (await p2.locator('h1').count()) === 1);
  await p2.screenshot({ path: `${OUT}/s-${P}-boot.png` });
  await p2.waitForFunction(() => !document.querySelector('[data-testid="preloader"]'), null, { timeout: 12000 }).catch(() => {});
  ok('boot: it clears by itself', (await boot.count()) === 0);
  await p2.waitForTimeout(2600);
  ok('boot: the hero has arrived', await p2.evaluate(() => { const r = document.querySelector('#top h1').getBoundingClientRect(); const b = document.querySelector('#top .btn'); return r.height > 60 && parseFloat(getComputedStyle(b).opacity) > 0.95; }));
  await p2.reload();
  await p2.waitForTimeout(500);
  ok('boot: it plays once per session', (await boot.count()) === 0);
  await p2.close();
}

try {
await fresh(base, '/');
ok('boot: "?intro=0" skips it', (await count('[data-testid="preloader"]')) === 0);

/* -------------------------------------------------------------------------- hero */
ok('hero: headline', (await page.getAttribute('h1', 'aria-label')) === 'Play without limits.');
ok('hero: one h1 on the page', (await count('h1')) === 1);
ok('hero: supporting copy', /Discover the universe of competitive gaming\. Compete harder\. Play smarter\. Rise above\./.test(await text('#top')));
ok('hero: both calls to action', (await count('#top button:has-text("Enter the universe")')) === 1 && (await count('#top button:has-text("Explore tournaments")')) === 1);
ok('hero: the tagline is there', /Enter the next level/i.test(await text('#top')));
ok('hero: the character artwork is loaded', await page.evaluate(() => { const img = document.querySelector('#top img[alt]:not([alt=""])'); return !!img && img.complete && img.naturalWidth > 0; }));
ok('hero: the particle field is running', await page.evaluate(() => { const c = document.querySelector('#top [data-testid="particles"]'); return !!c && c.width > 0 && c.height > 0; }));
ok('hero: says up front that everything is fictional', /All games, teams, players and results are fictional/i.test(await text('#top')));
ok('hero: no horizontal overflow', (await overflow()) === 0);
await page.screenshot({ path: `${OUT}/s-${P}-hero.png` });
await page.click('#top button:has-text("Enter the universe")');
await settle();
ok('hero: "Enter the universe" glides to the universe section', await landed('universe'), `${await top('universe')}`);
await goTop();
await page.click('#top button:has-text("Explore tournaments")');
await settle();
ok('hero: "Explore tournaments" glides to the tournaments', await landed('tournaments'), `${await top('tournaments')}`);
await goTop();

/* -------------------------------------------------------------------- navigation */
if (!phone) {
  for (const [label, id] of [['Universe', 'universe'], ['Games', 'games'], ['Tournaments', 'tournaments'], ['Matches', 'matches'], ['Rankings', 'players'], ['Teams', 'teams'], ['Community', 'community']]) {
    await page.click(`header nav[aria-label="Primary"] a:has-text("${label}")`);
    await settle();
    ok(`nav: ${label} lands on its section`, await landed(id), `${await top(id)}`);
    await wait(300);
    ok(`nav: ${label} is marked as current`, (await page.getAttribute(`header nav[aria-label="Primary"] a:has-text("${label}")`, 'aria-current')) === 'true');
  }
  await page.click('header button:has-text("Join")');
  await settle();
  ok('nav: "Join" lands on the registration', await landed('join'), `${await top('join')}`);
  await page.click('header a[aria-label="Oblivion, back to the start"]');
  await settle();
  ok('nav: the logo returns to the top', (await page.evaluate(() => window.scrollY)) < 4);
  // the level read-out needs a wider bar
  await page.setViewportSize({ width: 1600, height: 900 });
  await reveal('teams');
  await wait(500);
  ok('nav: the level read-out follows the page', /LV\.06/.test(await text('[data-testid="level"]')) && /Teams/i.test(await text('[data-testid="level"]')), await text('[data-testid="level"]'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await goTop();
} else {
  ok('menu: the desktop links are hidden', !(await page.locator('header nav[aria-label="Primary"]').isVisible()));
  await page.click('header button[aria-label="Open menu"]');
  await wait(800);
  ok('menu: opens as a dialog', (await dialog().getAttribute('aria-label')) === 'Menu' && (await dialog().getAttribute('aria-modal')) === 'true');
  ok('menu: lists every section', (await dialog().locator('nav a').count()) === 7);
  ok('menu: focus is inside', await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')));
  ok('menu: the page behind is locked', await page.evaluate(() => document.documentElement.classList.contains('locked')));
  await page.screenshot({ path: `${OUT}/s-${P}-menu.png` });
  await dialog().locator('nav a:has-text("Teams")').click();
  await settle();
  await wait(500);
  ok('menu: a link closes it and lands on the section', (await count('[role="dialog"]')) === 0 && (await landed('teams')), `${await top('teams')}`);
  await page.click('header button[aria-label="Open menu"]');
  await wait(700);
  await page.keyboard.press('Escape');
  await wait(900);
  ok('menu: Escape closes it and unlocks the page', (await count('[role="dialog"]')) === 0 && !(await page.evaluate(() => document.documentElement.classList.contains('locked'))));
  await goTop();
}

/* ---------------------------------------------------------------------- universe */
await reveal('universe');
ok('universe: section heading', /One universe\.\s*Every arena\./i.test(await text('#universe h2')));
ok('universe: three ways in', (await count('#universe button:has-text("Compete"), #universe button:has-text("Connect"), #universe button:has-text("Ascend")')) === 3);
ok('universe: says the figures are fictional', /All of it fictional/i.test(await text('#universe')));
for (const [label, id] of [['Compete', 'tournaments'], ['Connect', 'teams'], ['Ascend', 'players']]) {
  await reveal('universe');
  await tap(page.locator(`#universe button:has-text("${label}")`));
  await settle();
  ok(`universe: ${label} leads to ${id}`, await landed(id), `${await top(id)}`);
}

/* ------------------------------------------------------------------------- games */
await reveal('games');
const games = page.locator('#games [data-testid="game"]:visible');
ok('games: six titles', (await games.count()) === 6);
ok('games: the six names and genres', await (async () => { const all = (await text('#games')).toUpperCase(); return ['SHADOW PROTOCOL', 'NEON RIFT', 'TITANFRONT ZERO', 'VOID RACING', 'ECLIPSE ARENA', 'LAST FRONTIER'].every((n) => all.includes(n)) && (phone ? ['TACTICAL FPS', 'CYBERPUNK ACTION', 'SCI-FI COMBAT', 'FUTURISTIC RACING', 'MULTIPLAYER BATTLE ARENA', 'SURVIVAL ADVENTURE'].every((n) => all.includes(n)) : true); })());
ok('games: says none of them can be played', /None of them can be downloaded or played/i.test(await text('#games')));
ok('games: every cover is loaded', await page.evaluate(() => [...document.querySelectorAll('#games [data-testid="game"] img')].filter((i) => i.offsetParent !== null).every((i) => i.complete && i.naturalWidth > 0)));
if (!phone) {
  const active = () => games.evaluateAll((els) => els.filter((e) => e.getAttribute('data-active') === 'true').map((e) => e.getAttribute('data-game')));
  ok('games: exactly one slat is open', (await active()).length === 1, (await active()).join(','));
  await games.nth(5).hover();
  await wait(1000);
  ok('games: pointing at a slat opens it', (await active()).join(',') === 'frontier');
  const w0 = await games.nth(3).evaluate((el) => el.getBoundingClientRect().width);
  await games.nth(3).locator('button').first().focus();
  await wait(1000);
  const w1 = await games.nth(3).evaluate((el) => el.getBoundingClientRect().width);
  ok('games: so does keyboard focus, and the last one closes', (await active()).join(',') === 'void' && w1 > w0 * 2.5, `${Math.round(w0)} → ${Math.round(w1)}`);
  ok('games: the open slat shows its description', /Twelve pilots, zero margin/.test(await games.nth(3).innerText()));
  await page.screenshot({ path: `${OUT}/s-${P}-games.png` });
  await games.nth(3).locator('[data-testid="explore"]').click();
} else {
  await page.screenshot({ path: `${OUT}/s-${P}-games.png` });
  await tap(games.nth(3).locator('[data-testid="explore"]'));
}
await wait(900);
ok('game detail: opens for the chosen title', (await overlay().getAttribute('data-kind')) === 'game' && (await tid('game-view').getAttribute('data-game')) === 'void');
ok('game detail: title, genre and concept label', /Void Racing/i.test(await dialog().innerText()) && /Futuristic Racing/i.test(await dialog().innerText()) && /concept|fictional|invented/i.test(await dialog().innerText()));
await tid('set-main').scrollIntoViewIfNeeded();
await tid('set-main').click();
await wait(400);
ok('game detail: can be set as your main title', (await state()).profile.game === 'void' && (await tid('set-main').getAttribute('aria-pressed')) === 'true');
await page.screenshot({ path: `${OUT}/s-${P}-game-detail.png` });
await closeDialog();
ok('game detail: Escape closes it', (await count('[role="dialog"]')) === 0);

/* ------------------------------------------------------------------- tournaments */
await reveal('tournaments');
const rows = page.locator('#tournaments [data-testid="tournament"]');
ok('tournaments: all eight listed', (await rows.count()) === 8 && (await text('[data-testid="tournament-count"]')) === '8');
ok('tournaments: labelled as concept data', /Tournament names, prize pools, dates and entries are fictional/i.test(await text('#tournaments')));
ok('tournaments: combined prize pool', /\$740,000/.test(await text('#tournaments')));
ok('tournaments: in-progress ones come first and say they are simulated', (await rows.nth(0).getAttribute('data-status')) === 'live' && /In progress · simulated/i.test(await rows.nth(0).innerText()));
const one = page.locator('[data-tournament="rift-runners"]').first();
ok('tournaments: a row shows title, prize, status, date and field', await (async () => { const s = (await one.innerText()).replace(/\s+/g, ' '); return /Rift Runners Open/.test(s) && /Neon Rift/i.test(s) && /\$60,000/.test(s) && /Registration open/i.test(s) && /11\/16/.test(s) && /Dec/i.test(s); })(), (await one.innerText()).replace(/\s+/g, ' '));
ok('tournaments: the one you are in is marked', /Entered/i.test(await page.locator('[data-tournament="midnight-12"]').first().innerText()));
const chip = (label) => page.locator(`#tournaments [role="radiogroup"][aria-label="Filter tournaments by title"] [role="radio"]:has-text("${label}")`);
const seg = (label) => page.locator(`#tournaments [role="radiogroup"][aria-label="Filter tournaments by status"] [role="radio"]`).filter({ hasText: new RegExp(`^${label}$`, 'i') });
await tap(chip('Shadow Protocol'));
await wait(500);
ok('tournaments: filter by title', (await rows.count()) === 2 && (await chip('Shadow Protocol').getAttribute('aria-checked')) === 'true');
await tap(seg('Completed'));
await wait(500);
ok('tournaments: a filter with no results explains itself', (await rows.count()) === 0 && /Nothing matches those filters/i.test(await text('#tournaments')));
await page.click('#tournaments button:has-text("Show every tournament")');
await wait(500);
ok('tournaments: and offers a way back', (await rows.count()) === 8);
for (const [label, n] of [['Open', 4], ['In progress', 2], ['Completed', 1], ['All', 8]]) {
  await tap(seg(label));
  await wait(500);
  ok(`tournaments: status "${label}" shows ${n}`, (await rows.count()) === n, String(await rows.count()));
}
await page.screenshot({ path: `${OUT}/s-${P}-tournaments.png` });
// details and a simulated entry
await tap(one.locator('h3 button'));
await wait(900);
ok('tournament detail: opens', (await overlay().getAttribute('data-kind')) === 'tournament' && (await tid('tournament-view').getAttribute('data-tournament')) === 'rift-runners');
ok('tournament detail: status and field', /Registration open/i.test(await text('[data-testid="t-status"]')) && (await text('[data-testid="t-teams"]')) === '11/16');
await ttab('Prize split');
ok('tournament detail: prize split by place', (await tid('prizes').locator('li').count()) >= 3 && /\$/.test(await tid('prizes').innerText()));
await ttab('Bracket');
ok('tournament detail: no bracket before the draw', (await count('[data-testid="bracket-empty"]')) === 1);
await ttab('Rules');
ok('tournament detail: rules are marked as a concept', /Concept ruleset/i.test(await dialog().innerText()));
await ttab('Overview');
await tid('t-enter').scrollIntoViewIfNeeded();
await tid('t-enter').click();
await wait(600);
ok('tournament detail: entering is counted and stored', (await text('[data-testid="t-teams"]')) === '12/16' && (await state()).entries.includes('rift-runners') && (await tid('tournament-view').getAttribute('data-entered')) === 'true');
ok('tournament detail: the confirmation says it is simulated', /simulated/i.test(await toastText()), await toastText());
await page.screenshot({ path: `${OUT}/s-${P}-tournament-detail.png` });
await closeDialog();
ok('tournaments: the list shows the new entry', /Entered/i.test(await one.innerText()) && /12\/16/.test(await one.innerText()));
await tap(one.locator('h3 button'));
await wait(900);
await tid('t-leave').scrollIntoViewIfNeeded();
await tid('t-leave').click();
await wait(600);
ok('tournament detail: withdrawing puts it back', (await text('[data-testid="t-teams"]')) === '11/16' && !(await state()).entries.includes('rift-runners'));
await closeDialog();
// the last place in a field
await tap(page.locator('[data-tournament="void-gp-7"] h3 button').first());
await wait(900);
await tid('t-enter').scrollIntoViewIfNeeded();
await tid('t-enter').click();
await wait(600);
ok('tournament detail: taking the last place fills the field', (await text('[data-testid="t-teams"]')) === '12/12' && /Field set/i.test(await text('[data-testid="t-status"]')) && (await count('[data-testid="t-leave"]')) === 1);
await tid('t-leave').click();
await wait(600);
ok('tournament detail: and you can still withdraw', (await text('[data-testid="t-teams"]')) === '11/12' && /Closing soon/i.test(await text('[data-testid="t-status"]')));
await closeDialog();
// a drawn bracket
await tap(page.locator('[data-tournament="protocol-zero"] h3 button').first());
await wait(900);
await ttab('Bracket');
ok('bracket: seven matches, no entry button for a tournament in progress', (await tid('bracket-match').count()) === 7 && (await count('[data-testid="t-enter"]')) === 0);
await tid('bracket-match').first().scrollIntoViewIfNeeded();
await tid('bracket-match').first().click();
await wait(800);
ok('bracket: a match opens on top, with a way back', (await overlay().getAttribute('data-kind')) === 'match' && (await overlay().getAttribute('data-depth')) === '2' && (await count('[data-testid="overlay-back"]')) === 1);
ok('match detail: says the result is simulated', /simulated|scripted|invented/i.test(await dialog().innerText()));
await tid('overlay-back').click();
await wait(700);
ok('bracket: back returns to the tournament', (await overlay().getAttribute('data-kind')) === 'tournament' && (await overlay().getAttribute('data-depth')) === '1');
await closeDialog();

/* ------------------------------------------------------------------ match center */
await reveal('matches');
await wait(600);
const sim = page.locator('#matches [data-testid="sim"]');
ok('match center: labelled as simulated, not live', /Match center · simulated/i.test(await text('#matches')) && /scripted simulations that replay on a timer\. They are not live/i.test(await text('#matches')));
ok('match center: nothing claims to be live', !/\blive now\b|\blive\b(?! broadcast)/i.test((await text('#matches')).replace(/not live|not a live broadcast/gi, '')));
ok('match center: two simulated matches to choose from', (await count('#matches [role="tab"]')) === 2);
ok('match center: team names, crests and score', /Voidborn/i.test(await sim.innerText()) && /Iron Lotus/i.test(await sim.innerText()) && (await sim.locator('svg').count()) >= 2);
const i0 = Number(await sim.getAttribute('data-index'));
ok('match center: joins the match part-way', i0 >= 7 && i0 <= 9 && (await sr('sim-a')) + (await sr('sim-b')) === i0, `index ${i0}`);
ok('match center: status reads "simulation running"', /Simulation running/i.test(await text('[data-testid="sim-status"]')));
await wait(3700);
const i1 = Number(await sim.getAttribute('data-index'));
ok('match center: the score moves on by itself', i1 > i0 && (await sr('sim-a')) + (await sr('sim-b')) === i1, `${i0} → ${i1}`);
await tid('sim-toggle').first().click();
await wait(300);
const i2 = Number(await sim.getAttribute('data-index'));
await wait(3900);
ok('match center: pause holds the score', Number(await sim.getAttribute('data-index')) === i2 && /Simulation paused/i.test(await text('[data-testid="sim-status"]')) && (await sim.getAttribute('data-playing')) === 'false');
await tid('sim-step').first().click();
await wait(500);
ok('match center: "next round" advances one round', Number(await sim.getAttribute('data-index')) === i2 + 1 && (await sr('sim-a')) + (await sr('sim-b')) === i2 + 1);
ok('match center: the feed describes the latest round', (await tid('sim-feed').first().locator('li').count()) >= 1 && (await tid('sim-feed').first().locator('li').first().innerText()).includes(`#${String(i2 + 1).padStart(2, '0')}`));
await page.screenshot({ path: `${OUT}/s-${P}-match.png` });
await page.locator('#matches [role="radiogroup"][aria-label="Simulation speed"] [role="radio"]:has-text("4×")').click();
await tid('sim-toggle').first().click();
await page.waitForFunction(() => document.querySelector('#matches [data-testid="sim"]').getAttribute('data-done') === 'true', null, { timeout: 30000 }).catch(() => {});
ok('match center: plays to a finish at 4×', (await sim.getAttribute('data-done')) === 'true' && (await sr('sim-a')) === 13 && (await sr('sim-b')) === 6 && /Final · simulated/i.test(await text('[data-testid="sim-status"]')), `${await sr('sim-a')}:${await sr('sim-b')}`);
ok('match center: offers to run it again', /Run again/i.test(await tid('sim-toggle').first().innerText()) && (await tid('sim-step').first().isDisabled()));
await tid('sim-restart').first().click();
await wait(500);
ok('match center: restart goes back to the first round', Number(await sim.getAttribute('data-index')) <= 1 && (await sim.getAttribute('data-done')) === 'false');
await page.locator('#matches [role="tab"]').nth(1).click();
await wait(900);
ok('match center: the second match can be chosen', (await sim.getAttribute('data-match')) === 'eclipse-crown-sf2' && /Pale Comet/i.test(await sim.innerText()) && /Crimson Hex/i.test(await sim.innerText()) && (await page.locator('#matches [role="tab"]').nth(1).getAttribute('aria-selected')) === 'true');
const sched = page.locator('#matches [data-testid="schedule"]');
await sched.scrollIntoViewIfNeeded();
ok('schedule: upcoming fixtures', (await sched.getAttribute('data-tab')) === 'upcoming' && (await sched.locator('button').count()) >= 5 && /Upcoming · 10/i.test(await text('#matches')));
ok('schedule: undecided sides name the match that feeds them', /Winner of SF1/i.test(await sched.innerText()));
await page.locator('#matches [role="radiogroup"] [role="radio"]:has-text("Results")').click();
await wait(600);
ok('schedule: results tab', (await sched.getAttribute('data-tab')) === 'results' && /13\s*:\s*\d+|\d+\s*:\s*13/.test((await sched.innerText()).replace(/\n/g, ' ')));
await sched.locator('button').first().click();
await wait(900);
ok('schedule: a result opens its match details', (await overlay().getAttribute('data-kind')) === 'match' && (await count('[data-testid="match-view"]')) === 1);
await dialog().locator('button[aria-label^="Open "]').first().click();
await wait(800);
ok('match detail: a team opens from the match', (await overlay().getAttribute('data-kind')) === 'team' && (await overlay().getAttribute('data-depth')) === '2');
await closeDialog();

/* ----------------------------------------------------------------------- players */
await reveal('players');
const board = page.locator('#players [data-testid="board"]');
const brow = page.locator('#players [data-testid="board-row"]');
ok('players: the whole ladder is counted', (await text('#players [data-testid="board-count"]')) === '32' && (await board.getAttribute('data-count')) === '32');
ok('players: labelled as fictional', /Fictional players and rankings/i.test(await text('#players')));
ok('players: podium of three', (await page.locator('#players [data-testid="podium"] li').count()) === 3 && /VANTA/.test(await text('#players [data-testid="podium"]')));
ok('players: twelve rows to start', (await brow.count()) === 12 && (await brow.first().getAttribute('data-player')) === 'vanta');
ok('players: a row shows avatar, nickname, team, rank and points', await (async () => { const s = (await brow.first().innerText()).replace(/\s+/g, ' '); return /01/.test(s) && /VANTA/.test(s) && /Voidborn/i.test(s) && /5,041/.test(s) && (await brow.first().locator('svg').count()) >= 1; })());
if (!phone) ok('players: win rate is shown on wide screens', /67\.8%/.test(await brow.first().innerText()));
await tap(tid('board-more'));
await wait(700);
ok('players: "show all" lists all thirty-two', (await brow.count()) === 32);
await tap(tid('board-more'));
await wait(600);
const sortBy = (key) => page.locator(`#players button[data-sort="${key}"]`).first();
if (!phone) {
  await tap(sortBy('winRate'));
  await wait(900);
  ok('players: sort by win rate, best first', (await board.getAttribute('data-sort')) === 'winRate' && (await brow.first().getAttribute('data-player')) === 'vanta' && (await brow.nth(1).getAttribute('data-player')) === 'kyro' && (await page.locator('#players [role="columnheader"][aria-sort="descending"]').count()) === 1);
  await tap(sortBy('winRate'));
  await wait(900);
  ok('players: the same header again reverses it', (await board.getAttribute('data-asc')) === 'true' && (await brow.first().getAttribute('data-player')) === 'brine' && (await page.locator('#players [role="columnheader"][aria-sort="ascending"]').count()) === 1);
}
await tap(sortBy('points'));
await wait(900);
ok('players: sort by points', (await board.getAttribute('data-sort')) === 'points' && (await brow.first().getAttribute('data-player')) === 'vanta');
await tap(sortBy('points'));
await wait(900);
ok('players: points reversed puts the last place first', (await brow.first().getAttribute('data-player')) === 'mako');
await tap(sortBy('rank'));
await wait(700);
const pchip = (label) => page.locator(`#players [role="radiogroup"][aria-label="Filter by title"] [role="radio"]:has-text("${label}")`);
await tap(pchip('Shadow Protocol'));
await wait(700);
ok('players: filter by title', (await text('#players [data-testid="board-count"]')) === '8' && (await brow.first().getAttribute('data-player')) === 'vanta' && (await brow.nth(1).getAttribute('data-player')) === 'moth');
await tid('board-team').selectOption('crimson');
await wait(700);
ok('players: add a team filter', (await text('#players [data-testid="board-count"]')) === '2' && (await count('#players [data-testid="podium"]')) === 0);
await tid('board-role').selectOption('Vanguard');
await wait(700);
ok('players: filters with no match explain themselves', (await brow.count()) === 0 && /No players match/i.test(await text('#players')));
await page.click('#players button:has-text("Clear filters")');
await wait(700);
ok('players: clearing brings everyone back', (await text('#players [data-testid="board-count"]')) === '32');
await tid('board-search').fill('va');
await wait(700);
ok('players: search by callsign', (await brow.count()) === 1 && (await brow.first().getAttribute('data-player')) === 'vanta');
await tid('board-search').fill('');
await wait(600);
await page.screenshot({ path: `${OUT}/s-${P}-players.png` });
await tap(brow.nth(1).locator('button').first());
await wait(900);
ok('player profile: opens from a row', (await overlay().getAttribute('data-kind')) === 'player' && (await tid('player-view').getAttribute('data-player')) === 'lumen');
ok('player profile: nickname, team, ranking, win rate and points', await (async () => { const s = (await dialog().innerText()).replace(/\s+/g, ' '); return /LUMEN/.test(s) && /Ghost Signal/i.test(s) && /#?0?2\b/.test(s) && /66\.8%/.test(s) && /4,923/.test(s); })(), (await dialog().innerText()).replace(/\s+/g, ' ').slice(0, 260));
await page.screenshot({ path: `${OUT}/s-${P}-player.png` });
await dialog().locator('button:has-text("Ghost Signal")').first().click();
await wait(800);
ok('player profile: the team opens from it', (await overlay().getAttribute('data-kind')) === 'team' && (await tid('team-view').getAttribute('data-team')) === 'ghost' && (await overlay().getAttribute('data-depth')) === '2');
await tid('follow').scrollIntoViewIfNeeded();
await tid('follow').click();
await wait(400);
ok('team profile: follow is stored', (await state()).following.includes('ghost') && (await tid('follow').getAttribute('aria-pressed')) === 'true');
await tid('overlay-back').click();
await wait(700);
ok('team profile: back returns to the player', (await overlay().getAttribute('data-kind')) === 'player');
await closeDialog();

/* ------------------------------------------------------------------------- teams */
await reveal('teams');
const tabs = page.locator('#teams [data-testid="team-tab"]');
const stage = tid('team-stage');
ok('teams: four featured teams', (await tabs.count()) === 4 && ['Voidborn', 'Crimson Hex', 'Acid Reign', 'Ghost Signal'].every(async (n) => (await text('#teams')).includes(n)));
ok('teams: labelled as fictional', /Fictional organisations with original identities/i.test(await text('#teams')));
ok('teams: the first is on stage', (await stage.getAttribute('data-team')) === 'voidborn' && (await tabs.nth(0).getAttribute('aria-selected')) === 'true');
const looks = [];
for (let i = 0; i < 4; i++) {
  await tap(tabs.nth(i));
  await wait(1000);
  looks.push(await stage.evaluate((el) => `${el.getAttribute('data-team')}|${el.getAttribute('data-layout') ?? ''}|${getComputedStyle(el).getPropertyValue('--edge').trim()}`));
  if (i === 1) await page.screenshot({ path: `${OUT}/s-${P}-team.png` });
}
ok('teams: each tab puts a different team on stage', new Set(looks.map((l) => l.split('|')[0])).size === 4 && new Set(looks.map((l) => l.split('|')[2])).size === 4, looks.join(' '));
ok('teams: each team has its own layout', new Set(looks.map((l) => l.split('|')[1])).size === 4, looks.join(' '));
ok('teams: roster of four on stage', (await stage.locator('button:has(svg)').filter({ hasText: /#\d+/ }).count()) === 4, String(await stage.locator('button').count()));
if (!phone) {
  await tabs.nth(3).focus();
  await page.keyboard.press('ArrowLeft');
  await wait(900);
  ok('teams: arrow keys move between tabs', (await stage.getAttribute('data-team')) === 'acid' && (await page.evaluate(() => document.activeElement?.getAttribute('aria-selected'))) === 'true');
}
await tap(tabs.nth(1));
await wait(900);
const f0 = (await state()).following.includes('crimson');
await tap(tid('team-follow'));
await wait(400);
ok('teams: follow toggles and is stored', (await state()).following.includes('crimson') === !f0 && (await tid('team-follow').getAttribute('aria-pressed')) === String(!f0));
await tap(tid('team-profile'));
await wait(900);
ok('teams: the full profile opens', (await overlay().getAttribute('data-kind')) === 'team' && (await tid('team-view').getAttribute('data-team')) === 'crimson' && /Six sides\. No mercy\./i.test(await dialog().innerText()));
await closeDialog();
await tap(stage.locator('button').filter({ hasText: /#\d+/ }).first());
await wait(900);
ok('teams: a roster card opens the player', (await overlay().getAttribute('data-kind')) === 'player');
await closeDialog();

/* -------------------------------------------------------------------- statistics */
await reveal('stats');
await wait(2600);
ok('statistics: clearly labelled', /Fictional demonstration statistics/i.test(await text('[data-testid="stats-note"]')));
ok('statistics: the four figures', await (async () => { const s = (await text('#stats')).replace(/\s+/g, ''); return /250K\+/i.test(s) && /120\+/.test(s) && /85\+/.test(s) && /1M\+/i.test(s) && /CommunityMembers/i.test(s) && /CompetitiveTeams/i.test(s) && /Tournaments/i.test(s) && /MatchesPlayed/i.test(s); })(), (await text('#stats')).slice(0, 200));
ok('statistics: says Oblivion has no members, teams or matches', /These figures are invented/i.test(await text('#stats')));
await page.screenshot({ path: `${OUT}/s-${P}-stats.png` });

/* --------------------------------------------------------------------- community */
await reveal('community');
ok('community: headline', /This is more\s*than a game\./i.test(await text('#community h2')));
ok('community: discussions, events, achievements and rankings', (await tid('threads').locator('li').count()) === 6 && (await tid('events').locator('li').count()) === 4 && (await tid('feats').locator('li').count()) === 4 && (await tid('rising').locator('li').count()) === 5);
ok('community: labelled as written for the concept', /written for the concept/i.test(await text('#community')));
const vote = tid('threads').locator('li').first().locator('button[aria-pressed]');
await tap(vote);
await wait(400);
ok('community: an upvote counts once and is stored', (await vote.locator('[data-testid="votes"]').innerText()).trim() === '613' && (await vote.getAttribute('aria-pressed')) === 'true' && (await state()).votes.includes('th-1'));
await vote.click();
await wait(400);
ok('community: and can be taken back', (await vote.locator('[data-testid="votes"]').innerText()).trim() === '612' && !(await state()).votes.includes('th-1'));
const ev = tid('events').locator('li[data-event="ev-2"]');
await tap(ev.locator('button'));
await wait(400);
ok('community: RSVP adds you to the count', (await ev.locator('[data-testid="going"]').innerText()).trim() === '321' && /Going/i.test(await ev.locator('button').innerText()) && (await state()).rsvps.includes('ev-2'));
ok('community: the RSVP confirmation says it is simulated', /simulated/i.test(await toastText()));
ok('community: the event row fits its panel', await ev.evaluate((el) => el.getBoundingClientRect().right <= el.closest('ul').getBoundingClientRect().right + 1 && el.querySelector('button').getBoundingClientRect().right <= el.getBoundingClientRect().right + 1));
await ev.locator('button').click();
await wait(400);
ok('community: and can be cancelled', (await ev.locator('[data-testid="going"]').innerText()).trim() === '320' && !(await state()).rsvps.includes('ev-2'));
ok('community: the feed agrees with the ladder', /NOXA climbed four places/i.test(await text('[data-testid="feats"]')) && /NOXA/.test(await tid('rising').locator('li').first().innerText()));
await tap(tid('rising').locator('li').first().locator('button'));
await wait(900);
ok('community: a rising player opens their profile', (await tid('player-view').getAttribute('data-player')) === 'noxa');
await closeDialog();
await page.screenshot({ path: `${OUT}/s-${P}-community.png` });

/* -------------------------------------------------------------------------- join */
await reveal('join');
const form = tid('join-form');
const field = (name) => form.locator(`[name="${name}"]`);
ok('join: four fields', (await field('username').count()) === 1 && (await field('email').count()) === 1 && (await field('game').count()) === 1 && (await form.locator('[role="radiogroup"][aria-label="Gaming role"] [role="radio"]').count()) === 6);
ok('join: says it is a demo registration', /demo registration/i.test(await text('#join')) && /Never stored or sent/i.test(await text('#join')));
await tap(form.locator('button[type="submit"]'));
await wait(500);
ok('join: an empty form explains what is missing', (await form.locator('[role="alert"]').count()) === 4 && /Choose a callsign/.test(await form.innerText()) && /Enter an email address/.test(await form.innerText()) && /Pick the title/.test(await form.innerText()) && /Pick the role/.test(await form.innerText()));
ok('join: focus goes to the first problem', (await page.evaluate(() => document.activeElement?.getAttribute('name'))) === 'username' && (await field('username').getAttribute('aria-invalid')) === 'true');
await field('username').fill('vanta');
await wait(250);
ok('join: a callsign already on the ladder is refused', /VANTA is already on the ladder/.test(await form.innerText()));
await field('username').fill('Riftwalker');
await wait(250);
ok('join: the card previews the callsign as you type', (await text('[data-testid="card-handle"]')) === 'RIFTWALKER' && (await tid('player-card').getAttribute('data-live')) === 'false');
await field('email').fill('player@example');
await wait(250);
ok('join: a malformed email is explained', /missing an @ or a domain/.test(await form.innerText()));
await field('email').fill('player@example.com');
await field('game').selectOption('neon');
await form.locator('[role="radio"]:has-text("Striker")').click();
await wait(300);
ok('join: errors clear as the fields are fixed', (await form.locator('[role="alert"]').count()) === 0);
ok('join: the card follows title and role', /Neon Rift/i.test(await text('[data-testid="card-game"]')) && /Striker/i.test(await text('[data-testid="card-role"]')));
await page.screenshot({ path: `${OUT}/s-${P}-join.png` });
await form.locator('button[type="submit"]').click();
await wait(1200);
ok('join: success state', (await count('[data-testid="join-done"]')) === 1 && /Welcome,\s*RIFTWALKER/i.test(await text('[data-testid="join-done"]')) && /no account was created, no email was sent/i.test(await text('[data-testid="join-done"]')));
ok('join: the card goes live', (await tid('player-card').getAttribute('data-live')) === 'true' && (await text('[data-testid="card-handle"]')) === 'RIFTWALKER');
const st = await state();
ok('join: the profile is stored, the email is not', st.profile.handle === 'RIFTWALKER' && st.profile.game === 'neon' && st.profile.role === 'Striker' && st.profile.registered === true && !(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).includes('@'));
await page.screenshot({ path: `${OUT}/s-${P}-join-done.png` });
await tap(tid('join-edit'));
await wait(900);
ok('join: "change details" brings the form back with your choices', (await field('username').inputValue()) === 'RIFTWALKER' && (await field('email').inputValue()) === '' && (await field('game').inputValue()) === 'neon');
await field('email').fill('player@example.com');
await form.locator('button[type="submit"]').click();
await wait(1200);
ok('join: saving again returns to the success state', (await count('[data-testid="join-done"]')) === 1);

/* ------------------------------------------------------------------------ footer */
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await wait(900);
const foot = page.locator('body > div footer, #root footer').last();
ok('footer: closing tagline', /Enter the\s*next level\./i.test(await foot.innerText()));
ok('footer: seven groups of links', await (async () => { const s = await foot.locator('nav[aria-label="Footer"]').innerText(); return ['Games', 'Tournaments', 'Players', 'Teams', 'Community', 'About', 'Contact'].every((h) => new RegExp(h, 'i').test(s)); })());
ok('footer: says Oblivion is a fictional brand', /Oblivion is a fictional brand created for a design portfolio/i.test(await foot.innerText()) && /scripted simulations rather than live play/i.test(await foot.innerText()));
ok('footer: no dead links', await foot.evaluate((el) => [...el.querySelectorAll('a')].every((a) => a.getAttribute('href') && a.getAttribute('href') !== '#')));
await tap(foot.locator('nav button:has-text("Neon Rift")'));
await wait(900);
ok('footer: a game link opens the game', (await tid('game-view').getAttribute('data-game')) === 'neon');
await closeDialog();
await tap(foot.locator('nav button:has-text("Eclipse Crown")'));
await wait(900);
ok('footer: a tournament link opens the tournament', (await tid('tournament-view').getAttribute('data-tournament')) === 'eclipse-crown');
await closeDialog();
await tap(foot.locator('nav button:has-text("Ghost Signal")'));
await wait(900);
ok('footer: a team link opens the team', (await tid('team-view').getAttribute('data-team')) === 'ghost');
await closeDialog();
for (const [label, title, proof] of [['About Oblivion', /About/i, /fictional|concept/i], ['Image credits', /credits/i, /Unsplash/i], ['Privacy', /Privacy/i, /browser|stored/i], ['Terms', /Terms/i, /demonstration|invented/i]]) {
  await tap(foot.locator(`nav button:has-text("${label}")`).first());
  await wait(800);
  ok(`footer: "${label}" opens a dialog that says what this is`, title.test((await dialog().getAttribute('aria-label')) ?? '') && proof.test(await dialog().innerText()), (await dialog().getAttribute('aria-label')) ?? 'none');
  if (label === 'Image credits') ok('footer: credits list the photographers and the AI-generated artwork', (await dialog().locator('a[href^="https://unsplash.com/photos/"]').count()) === 11 && /AI-generated/i.test(await dialog().innerText()) && (await dialog().locator('a[target="_blank"]:not([rel*="noopener"])').count()) === 0);
  await closeDialog();
}
await tap(foot.locator('nav button:has-text("Contact us")'));
await wait(800);
await dialog().locator('button[type="submit"]').click();
await wait(400);
ok('contact: an empty message is explained', (await dialog().locator('[role="alert"]').count()) === 3);
await dialog().locator('[name="name"]').fill('Sam Rivers');
await dialog().locator('[name="email"]').fill('sam@example.com');
await dialog().locator('[name="message"]').fill('Is the bracket format open to trios?');
await dialog().locator('button[type="submit"]').click();
await wait(600);
ok('contact: a valid message is acknowledged without being sent', /Received, Sam\./i.test(await dialog().innerText()) && /was not sent or stored/i.test(await dialog().innerText()));
await closeDialog();
await tap(foot.locator('ul[aria-label="Social links"] button').first());
await wait(800);
ok('footer: social links explain there is no account', /no .*account|does not exist|fictional|concept/i.test(await dialog().innerText()), (await dialog().innerText()).slice(0, 120));
await closeDialog();
await tap(foot.locator('button:has-text("Back to the top"), a:has-text("Back to the top")').first());
await settle();
ok('footer: "back to the top" returns', (await page.evaluate(() => window.scrollY)) < 4);

/* ------------------------------------------------------- website → hub and back */
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await wait(700);
await tap(foot.locator('a:has-text("Open the player hub")').first());
await page.waitForFunction(() => location.pathname === '/hub' && !!document.querySelector('[data-testid="hub"]'), null, { timeout: 8000 }).catch(() => {});
await wait(1600);
ok('hub link: the player hub opens', (await page.evaluate(() => location.pathname)) === '/hub' && (await count('[data-testid="hub"]')) === 1);
ok('hub link: it carries the registered callsign', /RIFTWALKER/.test(await text('[data-testid="handle"]')));
ok('hub link: the page transition has cleared', await page.evaluate(() => { const el = document.querySelector('[data-testid="transition"]'); return !el || [...el.children].every((c) => c.getBoundingClientRect().width < 2 || c.getBoundingClientRect().height < 2 || getComputedStyle(c).opacity === '0'); }));
await page.goBack();
await wait(1800);
ok('hub link: the browser back button returns to the website', (await page.evaluate(() => location.pathname)) === '/' && (await count('#top h1')) === 1);

/* --------------------------------------------------------------------------- 404 */
await page.goto(`${base}/nowhere?demoDate=${DAY}`);
await wait(1200);
ok('404: an unknown address gets its own page', /You left the map\./i.test(await text('h1')) && (await count('a:has-text("Back to the start"), a:has-text("start"), a[href="/"]')) >= 1);
await page.screenshot({ path: `${OUT}/s-${P}-404.png` });

ok('no horizontal overflow anywhere along the way', (await overflow()) === 0);
} catch (err) {
  ok('the walk-through ran to the end', false, String(err?.message ?? err).split('\n').slice(0, 3).join(' '));
  await page.screenshot({ path: `${OUT}/s-${P}-crash.png` }).catch(() => {});
}
await t.finish(`website (${P})`);
