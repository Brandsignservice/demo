// Walk-through of the festival website. usage: node tests/site.mjs [base] [phone]
import { open, OUT, DAY } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4182';
const phone = process.argv[3] === 'phone';
const t = await open(phone ? { width: 390, height: 844, mobile: true } : {});
const { page, ok, wait, text, count, tid, dialog, overflow, state, fresh, settle, top, landed, reveal, tap, closeDialog } = t;
const P = phone ? 'phone' : 'desktop';
const goTop = async () => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await wait(350); };
const toastText = async () => (await page.locator('[role="status"]').allInnerTexts()).join(' | ');
const sets = () => page.locator('#timetable [data-testid="set"]:visible');

try {
await fresh(base, '/');

/* -------------------------------------------------------------------------- hero */
ok('hero: the name is the headline', (await page.getAttribute('h1', 'aria-label')) === 'Ambertide' && (await count('h1')) === 1);
ok('hero: line, dates and place', /Three days\. Four stages\. One coast\./i.test(await text('#top')) && /16–18 July 2027/i.test(await text('[data-testid="hero-dates"]')) && /Saltmarsh Bay/i.test(await text('#top')));
ok('hero: marked as a concept festival', /Concept festival/i.test(await text('#top')) && /All artists are invented/i.test(await page.locator('#top').innerHTML()));
ok('hero: countdown follows the calendar', (await text('[data-testid="countdown"]')) === '238');
ok('hero: both calls to action', (await count('#top button:has-text("Get tickets")')) === 1 && (await count('#top button:has-text("See the line-up")')) === 1);
ok('hero: the photograph is loaded', await page.evaluate(() => { const i = document.querySelector('#top img'); return !!i && i.complete && i.naturalWidth > 0; }));
if (!phone) {
  const before = await page.locator('#top [data-letter]').nth(4).evaluate((el) => el.style.fontVariationSettings);
  await page.mouse.move(700, 260);
  await wait(900);
  const after = await page.locator('#top [data-letter]').nth(4).evaluate((el) => el.style.fontVariationSettings);
  ok('hero: the letters widen under the pointer', before !== after && /wdth["'] (9\d|100)/.test(after), `${before} → ${after}`);
}
ok('hero: no horizontal overflow', (await overflow()) === 0);
await page.screenshot({ path: `${OUT}/s-${P}-hero.png` });
await page.click('#top button:has-text("See the line-up")');
await settle();
ok('hero: "See the line-up" glides to the line-up', await landed('lineup'), `${await top('lineup')}`);
await goTop();
await page.click('#top button:has-text("Get tickets")');
await settle();
ok('hero: "Get tickets" glides to tickets', await landed('tickets'), `${await top('tickets')}`);
await goTop();

/* -------------------------------------------------------------------- navigation */
if (!phone) {
  for (const [label, id] of [['Line-up', 'lineup'], ['Timetable', 'timetable'], ['Experience', 'experience'], ['Map', 'map'], ['Tickets', 'tickets'], ['Info', 'info']]) {
    await page.click(`header nav[aria-label="Primary"] a:has-text("${label}")`);
    await settle();
    ok(`nav: ${label} lands on its section`, await landed(id), `${await top(id)}`);
    await wait(300);
    ok(`nav: ${label} is marked as current`, (await page.getAttribute(`header nav[aria-label="Primary"] a:has-text("${label}")`, 'aria-current')) === 'true');
  }
  await page.click('header a[aria-label="Ambertide, back to the top"]');
  await settle();
  ok('nav: the logo returns to the top', (await page.evaluate(() => window.scrollY)) < 4);
} else {
  await page.click('header button[aria-label="Open menu"]');
  await wait(800);
  ok('menu: opens as a dialog with six sections', (await dialog().getAttribute('aria-label')) === 'Menu' && (await dialog().locator('nav a').count()) === 6 && await page.evaluate(() => document.documentElement.classList.contains('locked')));
  await page.screenshot({ path: `${OUT}/s-${P}-menu.png` });
  await dialog().locator('nav a:has-text("Map")').click();
  await settle();
  await wait(500);
  ok('menu: a link closes it and lands on the section', (await count('[role="dialog"]')) === 0 && (await landed('map')), `${await top('map')}`);
  await page.click('header button[aria-label="Open menu"]');
  await wait(700);
  await page.keyboard.press('Escape');
  await wait(900);
  ok('menu: Escape closes it', (await count('[role="dialog"]')) === 0 && !(await page.evaluate(() => document.documentElement.classList.contains('locked'))));
  await goTop();
}

/* ----------------------------------------------------------------------- line-up */
await reveal('lineup');
const names = page.locator('#lineup [data-testid="lineup"] li');
ok('line-up: thirty-six acts, headliners first', (await names.count()) === 36 && (await text('[data-testid="lineup-count"]')) === '36' && (await names.nth(0).getAttribute('data-tier')) === '1' && (await names.nth(2).getAttribute('data-tier')) === '1' && (await names.nth(3).getAttribute('data-tier')) === '2');
ok('line-up: headliners are set largest', await page.evaluate(() => { const f = (n) => parseFloat(getComputedStyle(document.querySelector(`#lineup li[data-tier="${n}"] button`)).fontSize); return f(1) > f(2) && f(2) > f(3); }));
ok('line-up: says every act is invented', /Every act on this poster is invented/i.test(await text('#lineup')));
const chip = (group, label) => page.locator(`#lineup [role="radiogroup"][aria-label="${group}"] [role="radio"]`).filter({ hasText: new RegExp(`^${label}$`) });
await tap(chip('Filter by day', 'Saturday'));
await wait(600);
ok('line-up: filter by day', (await names.count()) === 12 && (await names.first().getAttribute('data-artist')) === 'vela-moreau');
await tap(chip('Filter by genre', 'Folk'));
await wait(600);
ok('line-up: add a genre', (await names.count()) === 2 && (await text('[data-testid="lineup-count"]')) === '2');
await tid('lineup-search').fill('zzz');
await wait(500);
ok('line-up: no match explains itself', (await names.count()) === 0 && /Nobody by that name/i.test(await text('#lineup')));
await page.click('#lineup button:has-text("Show the whole line-up")');
await wait(600);
ok('line-up: and offers the whole bill back', (await names.count()) === 36);
await tid('lineup-search').fill('gull');
await wait(500);
ok('line-up: search', (await names.count()) === 1 && (await names.first().getAttribute('data-artist')) === 'the-paper-gulls');
await tid('lineup-search').fill('');
await wait(500);
await page.screenshot({ path: `${OUT}/s-${P}-lineup.png` });
await tap(page.locator('#lineup li[data-artist="okapi-radio"] button'));
await wait(900);
ok('artist: opens from the poster', (await tid('artist-view').getAttribute('data-artist')) === 'okapi-radio' && /Okapi Radio/i.test(await dialog().innerText()));
ok('artist: day, time and stage', /Sun 18 Jul/i.test(await text('[data-testid="artist-day"]')) && (await text('[data-testid="artist-time"]')) === '21:45–23:15' && /Tide Stage/i.test(await text('[data-testid="artist-stage"]')));
ok('artist: says the act is invented', /invented act/i.test(await dialog().innerText()));
await tid('artist-save').click();
await wait(500);
ok('artist: can be added to the weekend', (await state()).saved.includes('sun-tide-3') && (await tid('artist-save').getAttribute('aria-pressed')) === 'true' && /added to your weekend/i.test(await toastText()));
await page.screenshot({ path: `${OUT}/s-${P}-artist.png` });
await dialog().locator('button:has-text("Lowlight Parade")').click();
await wait(600);
ok('artist: others on the same stage open in place', (await tid('artist-view').getAttribute('data-artist')) === 'lowlight-parade');
await closeDialog();
ok('line-up: saved acts are marked on the poster', (await page.locator('#lineup li[data-artist="okapi-radio"]').getAttribute('data-saved')) === 'true');
if (!phone) ok('nav: the weekend counter follows', (await text('[data-testid="nav-count"]')) === '1');

/* --------------------------------------------------------------------- timetable */
await reveal('timetable');
ok('timetable: Friday first, twelve sets', (await tid('timetable').getAttribute('data-day')) === 'fri' && (await sets().count()) === 12);
ok('timetable: says the sets are invented', /36 invented sets/i.test(await text('#timetable')));
if (!phone) {
  const geo = await page.evaluate(() => { const b = (id) => document.querySelector(`#timetable [data-set="${id}"]`).getBoundingClientRect(); const a = b('fri-driftwood-1'), c = b('fri-tide-3'), d = b('fri-tide-1'); return { order: a.left < d.left && d.left < c.left, longer: c.width > d.width * 1.3, rows: a.top > c.top }; });
  ok('timetable: blocks sit on the clock and are as long as their sets', geo.order && geo.longer && geo.rows, JSON.stringify(geo));
  ok('timetable: names are not cut off', await page.evaluate(() => [...document.querySelectorAll('#timetable [data-testid="set"] .title')].filter((el) => el.offsetParent && el.scrollHeight > el.clientHeight + 2).length === 0));
}
await tap(page.locator('#timetable [data-testid="day-tab"]').nth(1));
await wait(900);
ok('timetable: switch to Saturday', (await tid('timetable').getAttribute('data-day')) === 'sat' && (await page.locator('#timetable [data-set="sat-tide-3"]:visible').count()) === 1 && /Vela Moreau/.test(await page.locator('#timetable [data-set="sat-tide-3"]:visible').innerText()));
const heart = (id) => page.locator(`#timetable [data-set="${id}"]:visible [data-testid="save"]`);
await tap(heart('sat-driftwood-2'));
await wait(400);
await tap(heart('sat-lantern-2'));
await wait(400);
ok('timetable: hearts save sets', (await state()).saved.length === 3 && (await heart('sat-lantern-2').getAttribute('aria-pressed')) === 'true' && (await page.locator('#timetable [data-set="sat-lantern-2"]:visible').getAttribute('data-saved')) === 'true');
ok('timetable: the summary counts them', /3\s*sets in your weekend/i.test(await text('[data-testid="plan-summary"]')) && /no clashes/i.test(await text('[data-testid="plan-summary"]')));
await tap(heart('sat-tide-2'));
await wait(300);
await tap(heart('sat-dunes-2'));
await wait(500);
ok('timetable: overlapping choices are counted as clashes', /5\s*sets/i.test(await text('[data-testid="plan-summary"]')) && /2 clashes to sort out/i.test(await text('[data-testid="plan-summary"]')), await text('[data-testid="plan-summary"]'));
await tap(heart('sat-dunes-2'));
await wait(300);
await tap(heart('sat-tide-2'));
await wait(400);
ok('timetable: a heart again removes the set', (await state()).saved.length === 3);
await page.screenshot({ path: `${OUT}/s-${P}-timetable.png` });
await tap(page.locator('#timetable [data-set="sat-tide-3"]:visible button').first());
await wait(900);
ok('timetable: a set opens its artist', (await tid('artist-view').getAttribute('data-artist')) === 'vela-moreau');
await closeDialog();

/* -------------------------------------------------------------------- experience */
await reveal('experience');
ok('experience: six things to do, pictures loaded', (await tid('experience').count()) === 6 && await page.evaluate(() => [...document.querySelectorAll('#experience img')].every((i) => i.complete && i.naturalWidth > 0)));
ok('experience: labelled as invented', /Activities, times and places are invented/i.test(await text('#experience')));
await page.screenshot({ path: `${OUT}/s-${P}-experience.png` });

/* --------------------------------------------------------------------------- map */
await reveal('map');
ok('map: eight places, the main stage chosen', (await tid('pin').count()) === 8 && (await tid('zone').getAttribute('data-zone')) === 'tide' && /Tide Stage/i.test(await text('[data-testid="zone"]')));
ok('map: the stage panel lists who closes each night', /The Paper Gulls/.test(await text('[data-testid="zone"]')) && /Vela Moreau/.test(await text('[data-testid="zone"]')) && /Okapi Radio/.test(await text('[data-testid="zone"]')));
await tap(page.locator('[data-testid="pin"][data-zone="dunes"]'));
await wait(700);
ok('map: a pin chooses its place', (await tid('zone').getAttribute('data-zone')) === 'dunes' && /8 min from Tide Stage/i.test(await text('[data-testid="zone"]')) && (await page.locator('[data-testid="pin"][data-zone="dunes"]').getAttribute('aria-pressed')) === 'true');
await tap(page.locator('#map [role="group"][aria-label="Places on the map"] button:has-text("The Long Table")'));
await wait(700);
ok('map: the list below chooses places too', (await tid('zone').getAttribute('data-zone')) === 'table' && /Thirty kitchens/i.test(await text('[data-testid="zone"]')));
await tap(page.locator('[data-testid="pin"][data-zone="lantern"]'));
await wait(700);
await tap(tid('zone').locator('button').first());
await wait(900);
ok('map: a closing act opens its artist', (await tid('artist-view').getAttribute('data-artist')) === 'salt-hymnal');
await closeDialog();
ok('map: says the place does not exist', /Saltmarsh Bay does not exist/i.test(await text('#map')));
await page.screenshot({ path: `${OUT}/s-${P}-map.png` });

/* ----------------------------------------------------------------------- tickets */
await reveal('tickets');
const tierEl = (id) => page.locator(`#tickets [data-testid="tier"][data-tier="${id}"]`);
const plus = (id) => tierEl(id).locator('button[aria-label^="One more"]');
const minus = (id) => tierEl(id).locator('button[aria-label^="One fewer"]');
ok('tickets: four types with prices', (await tid('tier').count()) === 4 && /£79/.test(await tierEl('day').innerText()) && /£189/.test(await tierEl('weekend').innerText()) && /£229/.test(await tierEl('camping').innerText()) && /£640/.test(await tierEl('belltent').innerText()));
ok('tickets: says nothing can be bought', /Nothing can be bought here/i.test(await text('#tickets')) && /No payment is taken/i.test(await text('[data-testid="summary"]')));
ok('tickets: an empty order', (await text('[data-testid="total"]')) === '£0' && /Up to 8 people/i.test(await text('[data-testid="people"]')));
await tid('checkout-open').scrollIntoViewIfNeeded();
await tid('checkout-open').click({ force: true }); // it is aria-disabled, and says why when pressed
await wait(500);
ok('tickets: continuing with nothing explains what is missing', (await count('[data-testid="checkout"]')) === 0 && /Add at least one ticket/i.test(await toastText()));
await tap(plus('weekend'));
await plus('weekend').click();
await wait(500);
ok('tickets: two weekend tickets', (await tierEl('weekend').getAttribute('data-qty')) === '2' && (await text('[data-testid="fee"]')) === '£22.68' && (await text('[data-testid="total"]')) === '£400.68' && /Admits 2 of 8/i.test(await text('[data-testid="people"]')));
await tap(plus('belltent'));
await tap(page.locator('#tickets [data-addon="parking"] button[aria-label^="One more"]'));
await page.locator('#tickets [data-addon="shuttle"] button[aria-label^="One more"]').click();
await page.locator('#tickets [data-addon="shuttle"] button[aria-label^="One more"]').click();
await wait(500);
ok('tickets: a bell tent and extras', (await text('[data-testid="total"]')) === '£1,131.02' && (await text('[data-testid="fee"]')) === '£64.02' && /Admits 4 of 8/i.test(await text('[data-testid="people"]')));
await tap(plus('day'));
await wait(400);
ok('tickets: a day ticket asks which day', (await tierEl('day').locator('[role="radiogroup"][aria-label="Which day"] [role="radio"]').count()) === 3 && /Day ticket · Saturday/.test(await text('[data-testid="summary"]')));
await tierEl('day').locator('[role="radio"]:has-text("Sun")').click();
await wait(400);
ok('tickets: the chosen day shows in the order', /Day ticket · Sunday/.test(await text('[data-testid="summary"]')));
await tap(minus('day'));
for (let i = 0; i < 6; i++) await plus('camping').click({ timeout: 2000 }).catch(() => {});
await wait(500);
ok('tickets: the order stops at eight people', (await tierEl('camping').getAttribute('data-qty')) === '4' && (await plus('camping').isDisabled()) && (await plus('belltent').isDisabled()) && /Admits 8 of 8 · order full/i.test(await text('[data-testid="people"]')));
for (let i = 0; i < 4; i++) await minus('camping').click();
await tap(minus('belltent'));
await page.locator('#tickets [data-addon="parking"] button[aria-label^="One fewer"]').click();
await page.locator('#tickets [data-addon="shuttle"] button[aria-label^="One fewer"]').click();
await page.locator('#tickets [data-addon="shuttle"] button[aria-label^="One fewer"]').click();
await wait(400);
await tid('code').scrollIntoViewIfNeeded();
await tid('code').fill('freebie');
await page.click('[data-testid="summary"] button:has-text("Apply")');
await wait(400);
ok('tickets: an unknown code is explained', /not one of the demo codes/i.test(await text('[data-testid="summary"]')) && (await count('[data-testid="discount"]')) === 0);
await tid('code').fill('demo10');
await page.click('[data-testid="summary"] button:has-text("Apply")');
await wait(500);
ok('tickets: a demo code takes ten per cent off the tickets', /−£37\.80/.test(await text('[data-testid="discount"]')) && (await text('[data-testid="fee"]')) === '£20.41' && (await text('[data-testid="total"]')) === '£360.61', `${await text('[data-testid="total"]')}`);
await page.screenshot({ path: `${OUT}/s-${P}-tickets.png` });
await tap(tid('checkout-open'));
await wait(800);
const co = tid('checkout');
ok('checkout: opens and takes no card', (await co.count()) === 1 && /No card is asked for and nothing is charged/i.test(await co.innerText()) && (await co.locator('input').count()) === 3 && /£360\.61/.test(await co.innerText()));
await co.locator('button[type="submit"]').click();
await wait(400);
ok('checkout: missing details are explained', (await co.locator('[role="alert"]').count()) === 3 && (await page.evaluate(() => document.activeElement?.getAttribute('name'))) === 'name');
await co.locator('[name="name"]').fill('Sam Rivers');
await co.locator('[name="email"]').fill('sam@example');
await wait(300);
ok('checkout: a malformed email is explained', /missing an @ or a domain/.test(await co.innerText()));
await co.locator('[name="email"]').fill('sam@example.com');
await co.locator('[name="agree"]').check();
await wait(300);
ok('checkout: errors clear as they are fixed', (await co.locator('[role="alert"]').count()) === 0);
await page.screenshot({ path: `${OUT}/s-${P}-checkout.png` });
await co.locator('button[type="submit"]').click();
await wait(1500);
ok('checkout: the booking is confirmed on the page', (await count('[data-testid="booked"]')) === 1 && (await count('[role="dialog"]')) === 0 && /No money moved, no ticket exists/i.test(await text('[data-testid="booked"]')));
ok('checkout: the stub shows name, reference and total', (await text('[data-testid="stub-name"]')).toUpperCase() === 'SAM RIVERS' && /^AT-[0-9A-Z]{3}-[0-9A-Z]{4}$/.test(await text('[data-testid="stub-ref"]')) && (await text('[data-testid="stub-total"]')) === '£360.61' && /2 × Weekend/.test(await text('[data-testid="stub"]')) && /not charged/i.test(await text('[data-testid="stub"]')));
const st = await state();
ok('checkout: the booking is stored, the email is not', st.booking?.name === 'Sam Rivers' && st.booking.total === 360.61 && !(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).includes('@'));
await page.screenshot({ path: `${OUT}/s-${P}-booked.png` });
await page.reload();
await wait(1500);
await reveal('tickets');
ok('checkout: the booking survives a reload', (await count('[data-testid="stub"]')) === 1);
await tap(tid('order-new'));
await wait(800);
ok('checkout: another order can be started', (await count('[data-testid="booked"]')) === 0 && (await text('[data-testid="total"]')) === '£0');

/* -------------------------------------------------------------------------- info */
await reveal('info');
ok('info: three pledges, labelled as part of the story', (await tid('pledge').count()) === 3 && /not measurements/i.test(await text('#info')));
const faq = tid('faq').locator('li');
ok('info: the first question is open and says the festival is not real', (await faq.count()) === 7 && (await faq.first().locator('button').getAttribute('aria-expanded')) === 'true' && /Nothing can be booked and no event will take place/i.test(await faq.first().innerText()));
await tap(faq.nth(2).locator('button'));
await wait(600);
ok('info: one answer open at a time', (await faq.nth(2).locator('button').getAttribute('aria-expanded')) === 'true' && (await faq.first().locator('button').getAttribute('aria-expanded')) === 'false' && /Gates open at noon/i.test(await faq.nth(2).innerText()));
await faq.nth(2).locator('button').click();
await wait(600);
ok('info: an answer closes again', (await tid('faq').locator('[role="region"]').count()) === 0);
const news = tid('newsletter');
await tap(news.locator('button[type="submit"]'));
await wait(300);
ok('newsletter: an empty address is explained', /Enter an email address/.test(await news.innerText()));
await news.locator('[name="email"]').fill('nope@nowhere');
await news.locator('button[type="submit"]').click();
await wait(300);
ok('newsletter: a malformed address is explained', /missing an @ or a domain/.test(await news.innerText()) && (await news.locator('[name="email"]').getAttribute('aria-invalid')) === 'true');
await news.locator('[name="email"]').fill('me@example.com');
await news.locator('button[type="submit"]').click();
await wait(800);
ok('newsletter: success says nothing was sent', (await count('[data-testid="subscribed"]')) === 1 && /pretend list/i.test(await text('[data-testid="subscribed"]')) && (await state()).subscribed === true && !(await page.evaluate(() => JSON.stringify({ ...localStorage }))).includes('@'));
await page.screenshot({ path: `${OUT}/s-${P}-info.png` });

/* ------------------------------------------------------------------------ footer */
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await wait(900);
const foot = page.locator('footer').last();
ok('footer: says Ambertide is fictional', /Ambertide is a fictional festival created for a design portfolio/i.test(await foot.innerText()) && /a concept, not a company/i.test(await foot.innerText()));
ok('footer: no dead links', await foot.evaluate((el) => [...el.querySelectorAll('a')].every((a) => a.getAttribute('href') && a.getAttribute('href') !== '#')));
for (const [label, proof] of [['About this concept', /no festival, no Saltmarsh Bay/i], ['Privacy', /saved in this browser only/i], ['Image credits', /Unsplash License/i]]) {
  await tap(foot.locator(`nav button:has-text("${label}")`));
  await wait(800);
  ok(`footer: "${label}" opens and says what this is`, (await dialog().getAttribute('aria-label')) === label && proof.test(await dialog().innerText()));
  if (label === 'Image credits') ok('footer: ten photographers credited, links open safely', (await tid('credits').locator('a[href^="https://unsplash.com/photos/"]').count()) === 10 && (await dialog().locator('a[target="_blank"]:not([rel*="noopener"])').count()) === 0);
  await closeDialog();
}
await tap(foot.locator('nav button:has-text("Timetable")').first());
await settle();
ok('footer: section links work', await landed('timetable'), `${await top('timetable')}`);
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await wait(700);
await tap(foot.locator('button:has-text("Back to the top")'));
await settle();
ok('footer: back to the top', (await page.evaluate(() => window.scrollY)) < 4);

/* ---------------------------------------------------------------- to the planner */
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await wait(700);
await tap(foot.locator('a:has-text("Weekend planner")'));
await page.waitForFunction(() => location.pathname === '/weekend' && !!document.querySelector('[data-testid="planner"]'), null, { timeout: 8000 }).catch(() => {});
await wait(1500);
ok('planner link: the planner opens with the sets saved on the site', (await page.evaluate(() => location.pathname)) === '/weekend' && (await text('[data-testid="p-count"]')) === '3' && (await count('[data-testid="transition"]')) === 0);
await page.goBack();
await wait(1500);
ok('planner link: the back button returns to the site', (await page.evaluate(() => location.pathname)) === '/' && (await count('#top h1')) === 1);
await page.goto(`${base}/nowhere?demoDate=${DAY}`);
await wait(1200);
ok('404: an unknown address gets its own page', /Lost at sea\./i.test(await text('h1')) && (await count('a[href="/"]')) === 1);
ok('no horizontal overflow along the way', (await overflow()) === 0);
} catch (err) {
  ok('the walk-through ran to the end', false, String(err?.message ?? err).split('\n').slice(0, 3).join(' '));
  await page.screenshot({ path: `${OUT}/s-${P}-crash.png` }).catch(() => {});
}
await t.finish(`website (${P})`);
