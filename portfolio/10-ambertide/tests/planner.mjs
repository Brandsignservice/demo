// Walk-through of the weekend planner. usage: node tests/planner.mjs [base] [phone]
import { open, OUT, DAY } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4182';
const phone = process.argv[3] === 'phone';
const t = await open(phone ? { width: 390, height: 844, mobile: true } : {});
const { page, ok, wait, text, count, tid, dialog, overflow, state, fresh, tap, closeDialog } = t;
const P = phone ? 'phone' : 'desktop';
const toastText = async () => (await page.locator('[role="status"]').allInnerTexts()).join(' | ');
const dayCard = (d) => page.locator(`[data-testid="p-day"][data-day="${d}"]`);

try {
await fresh(base, '/weekend');
ok('planner: opens at its own address with one heading', (await count('[data-testid="planner"]')) === 1 && (await count('h1')) === 1 && /My\s*weekend/i.test(await text('h1')) && /My weekend/i.test(await page.title()));
ok('planner: empty to start', (await text('[data-testid="p-count"]')) === '0' && (await count('[data-testid="p-empty"]')) === 1 && (await tid('p-download').isDisabled()) && (await tid('p-clear').isDisabled()));
ok('planner: an empty day suggests its headliner', /The Paper Gulls/.test(await dayCard('fri').locator('[data-testid="p-idea"]').first().innerText()));
ok('planner: labelled as a demonstration', /planner for an invented festival/i.test(await text('main')));
ok('planner: no horizontal overflow', (await overflow()) === 0);
await page.screenshot({ path: `${OUT}/p-${P}-empty.png` });

await tap(tid('p-sample'));
await wait(1000);
ok('sample: eight sets across three days', (await text('[data-testid="p-count"]')) === '8' && (await dayCard('fri').getAttribute('data-sets')) === '3' && (await dayCard('sat').getAttribute('data-sets')) === '3' && (await dayCard('sun').getAttribute('data-sets')) === '2' && (await count('[data-testid="p-empty"]')) === 0);
ok('sample: music time counts overlap once', (await text('[data-testid="p-music"]')).toLowerCase() === '9h 00m', await text('[data-testid="p-music"]'));
ok('sample: one clash and one tight change', (await text('[data-testid="p-clashes"]')) === '1' && (await text('[data-testid="p-tight"]')) === '1' && (await page.locator('[data-testid="issue"][data-kind="clash"]').count()) === 1 && (await page.locator('[data-testid="issue"][data-kind="tight"]').count()) === 1);
ok('sample: each day is in time order', await page.evaluate(() => [...document.querySelectorAll('[data-testid="p-day"]')].every((d) => { const ids = [...d.querySelectorAll('[data-testid="p-set"]')].map((x) => x.textContent.match(/\d\d:\d\d/)[0]); return ids.every((v, i) => i === 0 || ids[i - 1] <= v); })));
ok('sample: the clash says by how much', /overlap by 30 minutes/i.test(await page.locator('[data-kind="clash"]').innerText()));
ok('sample: the tight change says what you will miss', /7 minute walk to Lantern Tent and only 0 to do it/i.test(await page.locator('[data-kind="tight"]').innerText()) && /miss the first 7 minutes/i.test(await page.locator('[data-kind="tight"]').innerText()));
ok('sample: easy changes show the walk and the time to spare', /5 min walk to Tide Stage · 10 min spare/i.test(await dayCard('sun').innerText()) && /Stay put · 3h 15m break/i.test(await dayCard('fri').innerText()));
ok('sample: suggestions never include a saved set', await page.evaluate(() => { const saved = new Set([...document.querySelectorAll('[data-testid="p-set"]')].map((x) => x.getAttribute('data-set'))); return [...document.querySelectorAll('[data-testid="p-idea"]')].every((x) => !saved.has(x.getAttribute('data-set'))); }));
await page.screenshot({ path: `${OUT}/p-${P}-sample.png`, fullPage: true });

await page.locator('[data-kind="clash"] button:has-text("Keep Tin Kite")').click();
await wait(900);
ok('clash: "keep" removes the other set', (await text('[data-testid="p-clashes"]')) === '0' && (await text('[data-testid="p-count"]')) === '7' && !(await state()).saved.includes('fri-driftwood-2') && (await count('[data-kind="clash"]')) === 0);
ok('clash: the square turns calm again', await tid('p-clashes').evaluate((el) => !el.closest('div').className.includes('bg-tomato')));
await tap(dayCard('sat').locator('[data-testid="p-set"][data-set="sat-driftwood-2"] [data-testid="p-remove"]'));
await wait(900);
ok('remove: taking a set out clears the tight change', (await text('[data-testid="p-tight"]')) === '0' && (await text('[data-testid="p-count"]')) === '6' && /removed from your weekend/i.test(await toastText()));
const idea = dayCard('sun').locator('[data-testid="p-idea"]').first();
const ideaId = await idea.getAttribute('data-set');
await tap(idea.locator('button'));
await wait(900);
ok('suggestion: adding one keeps the plan clean', (await state()).saved.includes(ideaId) && (await text('[data-testid="p-clashes"]')) === '0' && (await text('[data-testid="p-tight"]')) === '0' && (await dayCard('sun').getAttribute('data-sets')) === '3');
await tap(dayCard('fri').locator('[data-testid="p-set"] button').first());
await wait(900);
ok('planner: a saved set opens its artist', (await count('[data-testid="artist-view"]')) === 1 && (await tid('artist-save').getAttribute('aria-pressed')) === 'true');
await closeDialog();

const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), tap(tid('p-download'))]);
const file = dl ? await (async () => { const p = await dl.path(); return (await import('node:fs/promises')).readFile(p, 'utf8'); })() : '';
ok('calendar: a file is saved with one event per set', !!dl && dl.suggestedFilename() === 'ambertide-weekend.ics' && (file.match(/BEGIN:VEVENT/g) ?? []).length === 7 && /BEGIN:VCALENDAR/.test(file) && /demonstration content/.test(file), dl?.suggestedFilename() ?? 'no download');
await t.ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
await tap(tid('p-copy'));
await wait(500);
const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
ok('copy: the plan as text', /copied as text|blocked/i.test(await toastText()) && (clip === '' || (/FRIDAY\n/.test(clip) && /Tide Stage/.test(clip))), clip.slice(0, 60));

await page.reload();
await wait(1400);
ok('planner: the plan survives a reload', (await text('[data-testid="p-count"]')) === '7');
await tap(tid('p-clear'));
await wait(700);
ok('clear: asks first', (await count('[data-testid="p-clear-confirm"]')) === 1 && /removes all 7 saved sets/i.test(await dialog().innerText()));
await dialog().locator('button:has-text("Keep it")').click();
await wait(800);
ok('clear: "keep it" changes nothing', (await text('[data-testid="p-count"]')) === '7');
await tap(tid('p-clear'));
await wait(700);
await tid('p-clear-confirm').click();
await wait(900);
ok('clear: empties the weekend', (await text('[data-testid="p-count"]')) === '0' && (await state()).saved.length === 0 && (await count('[data-testid="p-empty"]')) === 1);

// ticket status, and the way back to the site
ok('ticket: no booking yet', (await count('[data-testid="p-noticket"]')) === 1);
await page.evaluate(() => { const k = 'ambertide:demo:v1'; const s = JSON.parse(localStorage.getItem(k)); s.booking = { ref: 'AT-ABC-1234', name: 'Sam Rivers', lines: [{ id: 'weekend', label: 'Weekend', qty: 2, unit: 189, total: 378 }], people: 2, total: 400.68 }; localStorage.setItem(k, JSON.stringify(s)); });
await page.reload();
await wait(1400);
ok('ticket: a demo booking shows its stub here', (await count('[data-testid="stub"]')) === 1 && (await text('[data-testid="stub-ref"]')) === 'AT-ABC-1234' && (await text('[data-testid="stub-total"]')) === '£400.68');
await page.screenshot({ path: `${OUT}/p-${P}-ticket.png` });
await tap(page.locator('[data-testid="p-empty"] a:has-text("Browse the timetable")'));
await page.waitForFunction(() => location.pathname === '/' && !!document.querySelector('#timetable'), null, { timeout: 8000 }).catch(() => {});
await wait(2600);
ok('planner: "browse the timetable" returns to the site at the timetable', (await page.evaluate(() => location.pathname)) === '/' && Math.abs(await page.evaluate(() => document.getElementById('timetable').getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))) <= 12, String(await page.evaluate(() => Math.round(document.getElementById('timetable').getBoundingClientRect().top))));

// staying fresh and honest
await page.evaluate(() => { const k = 'ambertide:demo:v1'; const s = JSON.parse(localStorage.getItem(k)); s.seedDay = '2026-10-01'; s.saved = ['fri-tide-3']; localStorage.setItem(k, JSON.stringify(s)); });
await page.goto(`${base}/weekend?demoDate=${DAY}`);
await wait(1300);
ok('demo: a stale demo quietly starts again', (await text('[data-testid="p-count"]')) === '0' && (await count('[data-testid="stub"]')) === 0);
await page.evaluate(() => localStorage.setItem('ambertide:demo:v1', '{broken'));
await page.goto(`${base}/weekend?demoDate=${DAY}`);
await wait(1300);
ok('demo: damaged saved data is ignored', (await text('[data-testid="p-count"]')) === '0');
const requests = [];
page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) requests.push(r.url()); });
await tap(tid('p-sample'));
await wait(600);
await page.locator('header a[aria-label="Ambertide, back to the festival"]').click();
await page.waitForFunction(() => location.pathname === '/', null, { timeout: 8000 }).catch(() => {});
await wait(1500);
ok('demo: the site talks to no other server', requests.length === 0, requests.slice(0, 2).join(' '));
ok('planner: the logo returns to the festival', (await count('#top h1')) === 1);
ok('no horizontal overflow along the way', (await overflow()) === 0);
} catch (err) {
  ok('the walk-through ran to the end', false, String(err?.message ?? err).split('\n').slice(0, 3).join(' '));
  await page.screenshot({ path: `${OUT}/p-${P}-crash.png` }).catch(() => {});
}
await t.finish(`weekend planner (${P})`);
