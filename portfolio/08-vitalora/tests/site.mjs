// Walk-through of the public website. usage: node tests/site.mjs [base] [phone]
import { open, OUT } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4180';
const phone = process.argv[3] === 'phone';
const t = await open(phone ? { width: 390, height: 844, mobile: true } : {});
const { page, ok, wait, text, sr, count, dialog, overflow, state, fresh } = t;
const P = phone ? 'phone' : 'desktop';
const top = (id) => page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
const pad = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
const landed = async (id) => Math.abs((await top(id)) - (await pad())) <= 8;
const settle = async () => { let a = -1, b = -2; for (let i = 0; i < 30 && a !== b; i++) { b = a; await wait(200); a = await page.evaluate(() => Math.round(window.scrollY)); } await wait(250); };
const goTop = async () => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await wait(300); };
const tap = async (loc) => { await loc.scrollIntoViewIfNeeded(); await wait(250); await loc.click(); };
const reveal = async (id) => { await page.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant', block: 'start' }), id); await wait(900); };

await fresh(base, '/');
await wait(1500);

/* -------------------------------------------------------------------- hero */
ok('hero: headline', (await page.getAttribute('h1', 'aria-label')) === 'Your health. Our priority.');
ok('hero: one h1 on the page', (await count('h1')) === 1);
ok('hero: supporting copy', /Smarter healthcare experiences designed around you\. Discover a better way to manage your wellbeing\./.test(await text('#top')));
ok('hero: both calls to action', (await count('#top button:has-text("Explore Vitalora")')) === 1 && (await count('#top button:has-text("Find a specialist")')) === 1);
ok('hero: the figure is loaded', await page.evaluate(() => { const img = document.querySelector('#top img[alt^="A translucent"]'); return !!img && img.complete && img.naturalWidth > 0; }));
ok('hero: labelled as an illustrative visual with sample data', /Illustrative visual · every figure is sample data/.test(await text('#top')));
ok('hero: live cards use the sample patient', /62\s*bpm/.test((await text('#top')).replace(/\n/g, ' ')) && /Dr\. Elena Marlowe/.test(await text('#top')));
ok('hero: no horizontal overflow', (await overflow()) === 0);
const spot = page.locator('#top [role="group"][aria-label="Explore the visual"] button').nth(3);
await spot.click();
await wait(400);
ok('hero: a point on the figure can be chosen', (await spot.getAttribute('aria-pressed')) === 'true' && /Movement/.test(await spot.getAttribute('aria-label')));
await page.screenshot({ path: `${OUT}/s-${P}-hero.png` });
await page.click('#top button:has-text("Explore Vitalora")');
await settle();
ok('hero: "Explore Vitalora" glides to the platform section', await landed('platform'), `${await top('platform')}`);
await goTop();
await page.click('#top button:has-text("Find a specialist")');
await settle();
ok('hero: "Find a specialist" glides to the finder', await landed('specialists'), `${await top('specialists')}`);
await goTop();

/* -------------------------------------------------------------- navigation */
if (!phone) {
  for (const [label, id] of [['Platform', 'platform'], ['Services', 'services'], ['Specialists', 'specialists'], ['Analytics', 'analytics'], ['Why Vitalora', 'why']]) {
    await page.click(`header nav a:has-text("${label}")`);
    await settle();
    ok(`nav: ${label} lands on its section`, await landed(id), `${await top(id)}`);
    await wait(300);
    ok(`nav: ${label} is marked as current`, (await page.getAttribute(`header nav a:has-text("${label}")`, 'aria-current')) === 'true');
  }
  await page.click('header button:has-text("Book a visit")');
  await settle();
  ok('nav: "Book a visit" lands on the booking section', await landed('booking'), `${await top('booking')}`);
  await page.click('header a[aria-label="Vitalora — back to top"]');
  await settle();
  ok('nav: the logo returns to the top', (await page.evaluate(() => window.scrollY)) < 4);
} else {
  ok('menu: the desktop links are hidden', !(await page.locator('header nav[aria-label="Primary"]').isVisible()));
  await page.click('header button[aria-label="Open menu"]');
  await wait(700);
  ok('menu: opens as a dialog with five links', (await dialog().getAttribute('aria-label')) === 'Menu' && (await dialog().locator('nav a').count()) === 5);
  ok('menu: the page behind is locked', await page.evaluate(() => document.documentElement.classList.contains('locked')));
  await page.keyboard.press('Escape');
  await wait(600);
  ok('menu: Escape closes it', (await count('[role="dialog"]')) === 0 && !(await page.evaluate(() => document.documentElement.classList.contains('locked'))));
  await page.click('header button[aria-label="Open menu"]');
  await wait(600);
  await dialog().locator('nav a:has-text("Analytics")').click();
  await settle();
  ok('menu: a link closes the menu and lands on its section', (await count('[role="dialog"]')) === 0 && (await landed('analytics')), `${await top('analytics')}`);
  await page.click('header button[aria-label="Open menu"]');
  await wait(600);
  await dialog().locator('button:has-text("Book a visit")').click();
  await settle();
  ok('menu: "Book a visit" lands on the booking section', await landed('booking'), `${await top('booking')}`);
  await goTop();
}

/* ---------------------------------------------------------------- platform */
await reveal('platform');
await tap(page.locator('#platform [role="radio"]:has-text("Care professionals")'));
await wait(600);
ok('platform: choosing a part of the ecosystem explains it', (await page.locator('#platform [role="radio"]:has-text("Care professionals")').getAttribute('aria-checked')) === 'true' && /Specialists share summaries/.test(await text('#platform')));
await tap(page.locator('#platform [role="radio"]:has-text("Intelligent tools")'));
await wait(600);
ok('platform: and the third', /Gentle tools turn scattered information/.test(await text('#platform')));
ok('platform: four steps and four figures', (await count('#platform [data-steps] ol > *')) === 4 && (await count('#platform dl > div')) === 4);
ok('platform: figures are described as demonstration', /These figures describe this demonstration, not a real service/.test(await text('#platform')));

/* ---------------------------------------------------------------- services */
await reveal('services');
ok('services: six services', (await count('#services article')) === 6);
for (const name of ['Online doctor consultations', 'Appointment management', 'Digital health records', 'Medical laboratory reports', 'Preventive health insights', 'Personal health management']) ok(`services: ${name}`, (await count(`#services h3:has-text("${name}")`)) === 1);
const week = page.locator('#services article:has-text("Appointment management")');
await tap(week.locator('[aria-label="Move the sample visit to another time"] button:has-text("3:45 pm")'));
await tap(week.locator('[aria-label="Move the sample visit to another day"] button').nth(4));
await wait(400);
ok('services: the sample visit can be moved', /Wednesday · 3:45 pm · In clinic/.test(await week.innerText()) && /Moved/.test(await week.innerText()), (await week.innerText()).replace(/\n/g, ' ').slice(0, 200));
await tap(page.locator('#services button:has-text("Explore analytics")'));
await settle();
ok('services: "Explore analytics" lands on analytics', await landed('analytics'), `${await top('analytics')}`);
await reveal('services');
await tap(page.locator('#services button:has-text("See lab reports")'));
await wait(2200);
ok('services: "See lab reports" opens the portal on that page', (await page.getAttribute('[data-testid="portal"]', 'data-page')) === 'labs');
await page.goBack();
await wait(1800);
ok('services: back returns to the website', (await count('#top')) === 1);

/* ------------------------------------------------------------- specialists */
await reveal('specialists');
const cards = () => count('[data-testid="doctor-card"]');
const shown = async () => (await text('[data-testid="doctor-count"]')).replace(/\s+/g, ' ');
ok('finder: eight specialists', (await cards()) === 8 && (await shown()) === '8 of 8 specialists');
ok('finder: each card shows photo, name, specialty, experience, visit types and availability', await page.evaluate(() => [...document.querySelectorAll('[data-testid="doctor-card"]')].every((c) => c.querySelector('img') && c.querySelector('h3')?.textContent.startsWith('Dr. ') && /years of experience/.test(c.textContent) && c.querySelector('[aria-label="Ways to meet"] li') && /(Available|Next:|Fully booked)/.test(c.textContent))));
await page.fill('#doctor-search', 'cardio');
await wait(700);
ok('finder: search by specialty', (await cards()) === 1 && /Dr\. Elena Marlowe/.test(await text('[data-testid="doctor-card"]')));
await page.fill('#doctor-search', 'portuguese');
await wait(700);
ok('finder: search by language', (await cards()) >= 1 && (await shown()).startsWith(`${await cards()} of 8`));
await page.fill('#doctor-search', 'qqqq');
await wait(700);
ok('finder: empty state', (await cards()) === 0 && /No specialist matches those filters/.test(await text('#specialists')));
await page.click('#specialists button:has-text("Show all specialists")');
await wait(700);
ok('finder: "Show all" restores everyone', (await cards()) === 8 && (await page.inputValue('#doctor-search')) === '');
await tap(page.locator('#specialists [role="radio"]:has-text("Neurology")'));
await wait(700);
ok('finder: filter by specialty', (await cards()) === 1 && /Dr\. Samuel Okonkwo/.test(await text('[data-testid="doctor-card"]')));
await tap(page.locator('#specialists [role="radio"]:has-text("All specialties")'));
await tap(page.locator('#specialists button:has-text("Video visits")'));
await wait(700);
const videoCount = await cards();
const allVideo = await page.evaluate(() => [...document.querySelectorAll('[data-testid="doctor-card"]')].every((c) => /Video/.test(c.querySelector('[aria-label="Ways to meet"]').textContent)));
ok('finder: video-only filter', videoCount > 0 && videoCount < 8 && allVideo, String(videoCount));
await tap(page.locator('#specialists button:has-text("Today or tomorrow")'));
await wait(700);
const allSoon = await page.evaluate(() => [...document.querySelectorAll('[data-testid="doctor-card"]')].every((c) => /Available (today|tomorrow)/.test(c.textContent)));
ok('finder: filters combine', (await cards()) <= videoCount && allSoon);
await page.click('#specialists button:has-text("Clear filters")');
await wait(700);
ok('finder: filters clear', (await cards()) === 8);
await page.selectOption('select[aria-label="Sort specialists"]', 'experience');
await wait(800);
ok('finder: sort by experience', /Dr\. Samuel Okonkwo/.test(await page.locator('[data-testid="doctor-card"]').first().innerText()));
await page.selectOption('select[aria-label="Sort specialists"]', 'name');
await wait(800);
ok('finder: sort by name', /Dr\. Elena Marlowe/.test(await page.locator('[data-testid="doctor-card"]').first().innerText()) && /Dr\. Samuel Okonkwo/.test(await page.locator('[data-testid="doctor-card"]').last().innerText()));
await page.screenshot({ path: `${OUT}/s-${P}-finder.png` });

// profile
await tap(page.locator('[data-doctor="dr-solberg"] button:has-text("View profile")'));
await wait(900);
ok('profile: opens as a dialog', (await dialog().getAttribute('aria-label')) === 'Dr. Ingrid Solberg — profile' && /Endocrinology/.test(await dialog().innerText()) && /12 years of experience/.test(await dialog().innerText()));
ok('profile: says the professional is fictional', /Fictional profile · AI-generated portrait/.test(await dialog().innerText()) && /No real clinician or clinic is represented/.test(await dialog().innerText()));
await page.screenshot({ path: `${OUT}/s-${P}-profile.png` });
await page.keyboard.press('Escape');
await wait(700);
ok('profile: Escape closes and returns focus to the card', (await count('[role="dialog"]')) === 0 && (await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'View the profile of Dr. Ingrid Solberg');
await tap(page.locator('[data-doctor="dr-solberg"] button:has-text("View profile")'));
await wait(800);
const slot = dialog().locator('button[aria-label^="Book "]').nth(1);
const slotLabel = await slot.getAttribute('aria-label');
await slot.click();
await settle();
await wait(500);
const booking = page.locator('#booking [data-testid="booking"]');
ok('profile: choosing a time opens the booking at "Date & time" with it selected', (await count('[role="dialog"]')) === 0 && (await booking.getAttribute('data-step')) === '2' && (await booking.locator('[data-time][aria-checked="true"]').count()) === 1 && /Dr\. Ingrid Solberg/.test(await text('[data-testid="booking-summary"]')), slotLabel);
ok('profile: the booking section is in view', Math.abs((await top('booking')) - (await pad())) < 200, `${await top('booking')}`);

/* ----------------------------------------------------------------- booking */
await reveal('specialists');
await tap(page.locator('[data-doctor="dr-sato"] button:has-text("Book")'));
await settle();
await wait(500);
ok('booking: "Book" on a card starts with that specialist', (await booking.getAttribute('data-step')) === '1' && /How would you like to meet Dr\. Hana Sato/.test(await text('#booking')));
await booking.locator('button:has-text("Continue")').click();
await wait(300);
ok('booking: a visit type is required', /Choose how you would like to meet/.test(await booking.locator('[role="alert"]').innerText()));
await booking.locator('[role="radio"]:has-text("Video visit")').click();
await booking.locator('button:has-text("Continue")').click();
await wait(700);
ok('booking: step three lists fifteen days', (await booking.locator('[data-date]').count()) === 15);
await booking.locator('button:has-text("Continue")').click();
await wait(300);
ok('booking: a date is required', /Choose a date/.test(await booking.locator('[role="alert"]').innerText()));
const d1 = booking.locator('[data-date]:not([disabled])').first();
const pickedDate = await d1.getAttribute('data-date');
await d1.click();
await wait(500);
const t1 = booking.locator('[data-time]').first();
const pickedTime = await t1.getAttribute('data-time');
await t1.click();
await wait(300);
ok('booking: the summary follows each choice', /Video visit/.test(await text('[data-testid="booking-summary"]')) && !/Not chosen yet/.test(await text('[data-testid="booking-summary"]')));
await booking.locator('button:has-text("Continue")').click();
await wait(700);
await booking.locator('button:has-text("Back")').click();
await wait(600);
ok('booking: going back keeps the choices', (await booking.getAttribute('data-step')) === '2' && (await booking.locator(`[data-time="${pickedTime}"]`).getAttribute('aria-checked')) === 'true');
await booking.locator('button:has-text("Continue")').click();
await wait(700);
await booking.locator('button:has-text("Send request")').click();
await wait(400);
ok('booking: empty details are explained', (await booking.locator('[role="alert"]').count()) === 3);
await booking.locator('input[name="name"]').fill('Sam Example');
await booking.locator('input[name="email"]').fill('sam@example.com');
await booking.locator('input[name="phone"]').fill('555');
await wait(200);
ok('booking: a short phone number is explained', /at least seven digits/.test(await booking.innerText()));
await booking.locator('input[name="phone"]').fill('');
await booking.locator('select[name="reason"]').selectOption('Talk through results');
await booking.locator('input[name="consent"]').check();
await page.screenshot({ path: `${OUT}/s-${P}-booking.png` });
await booking.locator('button:has-text("Send request")').click();
await wait(1000);
ok('booking: nothing on the page has been pushed sideways', await page.evaluate(() => [...document.querySelectorAll('section, main, body, html')].every((el) => el.scrollLeft === 0) && document.querySelector('#booking .wrap').getBoundingClientRect().left >= 0));
ok('booking: confirmation state', (await count('#booking [data-testid="booking-done"]')) === 1 && /Request received/.test(await text('#booking')) && /^VT-\d{4}$/.test(await text('#booking [data-testid="booking-ref"]')));
ok('booking: says plainly that nothing was booked', /no clinic was contacted and no real appointment exists/.test(await text('#booking')) && /Your contact details were not saved or sent anywhere/.test(await text('#booking')));
const st = await state();
const last = st.appointments[st.appointments.length - 1];
ok('booking: only the visit is stored', last.doctorId === 'dr-sato' && last.date === pickedDate && last.time === pickedTime && last.reason === 'Talk through results' && !/Sam Example|sam@example/.test(JSON.stringify(st)));
await page.screenshot({ path: `${OUT}/s-${P}-booked.png` });

/* --------------------------------------------------------- portal preview */
await reveal('portal');
await tap(page.locator('#portal [role="tab"]:has-text("Upcoming appointments")'));
await wait(700);
ok('preview: the request shows up in the live preview', (await count('[data-testid="preview-visits"] > li')) === 3 && /Dr\. Hana Sato/.test(await text('[data-testid="preview-visits"]')) && /Requested/.test(await text('[data-testid="preview-visits"]')));
await page.locator('#portal [role="tab"][aria-selected="true"]').focus();
await page.keyboard.press('ArrowDown');
await wait(600);
ok('preview: arrow keys move between tabs', (await page.locator('#portal [role="tab"][aria-selected="true"]').innerText()).includes('Medication reminders') && /Today’s reminders/.test(await text('#pv-panel')));
const ring0 = await text('#pv-panel [data-testid="doses-taken"]');
await tap(page.locator('#pv-panel [data-testid="dose"][data-med="med-4"] [role="checkbox"]'));
await wait(500);
ok('preview: ticking a reminder works here too', ring0 === '2/4' && (await text('#pv-panel [data-testid="doses-taken"]')) === '3/4');
await tap(page.locator('#portal [role="tab"]:has-text("Records and reports")'));
await wait(600);
ok('preview: records tab', (await count('#pv-panel li')) === 5);

/* ---------------------------------------------------------------- analytics */
await reveal('analytics');
const fig = async () => [await sr('avg-steps'), await text('[data-testid="avg-sleep"]'), await sr('avg-hr'), await sr('wellness-index')].join(' | ');
ok('analytics: 7-day figures', (await fig()) === '6,953 | 7h 15m | 62 | 84', await fig());
await tap(page.locator('#analytics [role="radio"]:has-text("90 days")'));
await wait(900);
ok('analytics: 90-day figures', (await fig()) === '6,689 | 7h 08m | 64 | 81', await fig());
await tap(page.locator('#analytics [role="radio"]:has-text("30 days")'));
await wait(900);
ok('analytics: 30-day figures', (await fig()) === '7,005 | 7h 12m | 62 | 83', await fig());
ok('analytics: five visualisations', (await count('#analytics [data-testid="analytics"] section')) === 5);
ok('analytics: labelled as demonstration data', /Demonstration data, not medical measurements or clinical assessments/.test(await text('#analytics')));
const done0 = await text('#analytics [data-testid="goals-done"]');
await tap(page.locator('#analytics [data-goal="mindful"] button'));
await tap(page.locator('#analytics [data-goal="mindful"] button'));
await wait(700);
ok('analytics: logging a goal updates progress', (await page.getAttribute('#analytics [data-goal="mindful"]', 'data-done')) === 'true' && Number((await text('#analytics [data-testid="goals-done"]'))[0]) === Number(done0[0]) + 1);
ok('analytics: no horizontal overflow', (await overflow()) === 0);

/* ------------------------------------------------------------ professionals */
await reveal('professionals');
await tap(page.locator('#pro-dr-okonkwo'));
await wait(900);
ok('professionals: choosing a name changes the portrait and quote', (await page.getAttribute('#pro-dr-okonkwo', 'aria-selected')) === 'true' && /Dr\. Samuel Okonkwo · Neurology/.test((await text('#professionals blockquote[data-active="true"]')).replace(/\n/g, ' ')) && (await count('#professionals img[alt="Portrait of Dr. Samuel Okonkwo (AI-generated, fictional)"]')) >= 1);
const listTop = await page.evaluate(() => Math.round(document.querySelector('#professionals [role="tablist"]').getBoundingClientRect().top + scrollY));
await page.locator('#pro-dr-alvarez').hover();
await wait(700);
await page.locator('#pro-dr-okonkwo').hover();
await wait(700);
ok('professionals: the list stays put while quotes change, and the choice is stable', (await page.evaluate(() => Math.round(document.querySelector('#professionals [role="tablist"]').getBoundingClientRect().top + scrollY))) === listTop && (await page.getAttribute('#pro-dr-okonkwo', 'aria-selected')) === 'true' && (await count('#professionals blockquote[data-active="true"]')) === 1 && (await page.locator('#professionals blockquote[data-active="true"]').evaluate((el) => getComputedStyle(el).opacity)) === '1');
ok('professionals: 19 years shown', /19\s*years of experience/.test((await text('#professionals')).replace(/\n/g, ' ')));
await tap(page.locator('#professionals button:has-text("profile")'));
await wait(800);
ok('professionals: profile opens', (await dialog().getAttribute('aria-label')) === 'Dr. Samuel Okonkwo — profile');
await dialog().locator('button[aria-label="Close"]').click();
await wait(700);
await page.screenshot({ path: `${OUT}/s-${P}-pros.png` });

/* --------------------------------------------------------------------- why */
await reveal('why');
ok('why: heading', /Healthcare that\s*moves with you\./.test((await text('#why-title')).replace(/\n/g, ' ')));
ok('why: four reasons', (await count('#why ol > li')) === 4);
for (const r of ['Accessible healthcare experiences', 'Simplified appointment management', 'Organized health information', 'User-friendly digital tools']) ok(`why: ${r}`, (await count(`#why button:has-text("${r}")`)) === 1);
await tap(page.locator('#why button:has-text("Organized health information")'));
await wait(1300);
ok('why: choosing a reason changes the picture', (await page.locator('#why button:has-text("Organized health information")').getAttribute('aria-pressed')) === 'true' && (await count('#why img[alt^="Pale ice"]')) >= 1 && /One timeline for every record/.test(await text('#why')));

/* ------------------------------------------------------------ testimonials */
await reveal('voices');
const quote = () => text('#voices blockquote');
const q0 = await quote();
await tap(page.locator('#voices button[aria-label="Next testimonial"]'));
await wait(900);
const q1 = await quote();
await page.locator('#voices button[aria-label="Previous testimonial"]').click();
await wait(900);
ok('testimonials: next and previous', q1 !== q0 && (await quote()) === q0);
await page.locator('#voices button[aria-label="Testimonial 4 of 4"]').click();
await wait(900);
ok('testimonials: dots jump to a quote', /ten seconds/.test(await quote()) && (await page.getAttribute('#voices button[aria-label="Testimonial 4 of 4"]', 'aria-current')) === 'true');
ok('testimonials: labelled as demonstration content', /Demonstration testimonials, written for this concept\. Not real patients\./.test(await text('#voices')));
if (!phone) {
  await page.mouse.move(8, 400);
  await page.evaluate(() => document.activeElement?.blur());
  await wait(8300);
  ok('testimonials: advance on their own when left alone', !/ten seconds/.test(await quote()));
}

/* ---------------------------------------------------------- closing + footer */
await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await wait(900);
ok('cta: headline and button', /Take the first step\s*toward better wellbeing\./.test((await text('#cta-title')).replace(/\n/g, ' ')) && (await count('a:has-text("Explore your health journey")')) === 1);
ok('footer: every required group', await page.evaluate(() => ['About Vitalora', 'Healthcare Services', 'Find a Doctor', 'Patient Resources', 'Contact'].every((h) => [...document.querySelectorAll('footer h2')].some((x) => x.textContent === h))));
ok('footer: privacy, terms and social links', (await count('footer button:has-text("Privacy Policy")')) === 1 && (await count('footer button:has-text("Terms and Conditions")')) === 1 && (await count('footer [aria-label="Social media"] button')) === 4);
const foot = await page.locator('footer').last().innerText();
ok('footer: says it is a demonstration, with an emergency note', /This is a portfolio demonstration/.test(foot) && /local emergency number/.test(foot));
await page.screenshot({ path: `${OUT}/s-${P}-footer.png` });
await tap(page.locator('footer button:has-text("Privacy Policy")'));
await wait(700);
ok('footer: privacy opens', /Privacy Policy/.test(await dialog().innerText()) && /does not collect, send or sell personal information/.test(await dialog().innerText()));
await page.keyboard.press('Escape');
await wait(600);
await tap(page.locator('footer button:has-text("Terms and Conditions")'));
await wait(700);
ok('footer: terms open and claim no certification', /holds no medical licence, certification or regulatory approval, and claims none/.test(await dialog().innerText()));
await page.keyboard.press('Escape');
await wait(600);
await tap(page.locator('footer button:has-text("LinkedIn")'));
await wait(700);
ok('footer: social links explain there is no profile', /there is no LinkedIn profile to visit/.test(await dialog().innerText()));
await dialog().locator('button:has-text("Close")').click();
await wait(600);
await tap(page.locator('footer button:has-text("Image credits")'));
await wait(700);
ok('footer: credits list the photographers', (await dialog().locator('a[target="_blank"][rel="noopener noreferrer"]').count()) === 4 && /AI-generated/.test(await dialog().innerText()));
await page.keyboard.press('Escape');
await wait(600);
await tap(page.locator('footer button:has-text("Contact us")'));
await wait(700);
await dialog().locator('button[type="submit"]').click();
await wait(300);
ok('contact: empty form is explained', (await dialog().locator('[role="alert"]').count()) === 3 && (await page.evaluate(() => document.activeElement?.getAttribute('name'))) === 'name');
await dialog().locator('input[name="name"]').fill('Robin Sample');
await dialog().locator('input[name="email"]').fill('robin@example.com');
await dialog().locator('textarea[name="message"]').fill('A general question about the concept.');
await dialog().locator('button[type="submit"]').click();
await wait(700);
ok('contact: success says nothing was sent', /Thank you, Robin/.test(await dialog().innerText()) && /was not sent or stored/.test(await dialog().innerText()));
await dialog().locator('button:has-text("Close")').last().click();
await wait(600);
await tap(page.locator('footer button:has-text("Paediatrics")'));
await settle();
await wait(500);
ok('footer: a specialty link filters the finder', (await page.locator('#specialists [role="radio"]:has-text("Paediatrics")').getAttribute('aria-checked')) === 'true' && (await cards()) === 1 && (await landed('specialists')), `${await top('specialists')}`);
await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await wait(700);
await tap(page.locator('footer a:has-text("Lab reports")'));
await wait(2300);
ok('footer: a patient resource opens the portal', (await page.getAttribute('[data-testid="portal"]', 'data-page')) === 'labs');
await page.goBack();
await wait(1900);
await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await wait(700);
await tap(page.locator('a:has-text("Explore your health journey")'));
await wait(2300);
ok('cta: "Explore your health journey" opens the patient portal', (await page.evaluate(() => location.pathname)) === '/portal' && (await count('[data-testid="portal"]')) === 1);
ok('cta: the visit requested on the website is waiting there', /Appointments\s*3|3/.test(await text(phone ? 'body' : 'aside nav')) && (await state()).appointments.length === 6);

/* ---------------------------------------------------------------- overflow */
await page.goto(`${base}/`);
await wait(1500);
let worst = 0;
const h = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 700) { await page.evaluate((y) => window.scrollTo(0, y), y); await wait(120); worst = Math.max(worst, await overflow()); }
ok('layout: no horizontal overflow anywhere down the page', worst === 0, String(worst));
ok('layout: every image loaded', await page.evaluate(() => [...document.images].every((i) => !i.complete || i.naturalWidth > 0)));

await t.finish(`site ${P}`);
