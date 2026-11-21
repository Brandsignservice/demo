// Phone walk-through of the patient portal. usage: node tests/portal.phone.mjs [base]
import { open, OUT } from './lib.mjs';
const base = process.argv[2] ?? 'http://localhost:4180';
const t = await open({ width: 390, height: 844, mobile: true });
const { page, ok, wait, text, count, dialog, overflow, state, fresh } = t;
const tab = async (label) => { await page.locator(`nav[aria-label="Portal sections"] >> visible=true`).locator(`a[aria-label="${label}"]`).click(); await wait(800); };
const current = () => page.getAttribute('[data-testid="portal"]', 'data-page');

await fresh(base, '/portal');
ok('phone: the sidebar is replaced by a tab bar', !(await page.locator('aside[aria-label="Patient portal"]').isVisible()) && (await page.locator('nav.fixed[aria-label="Portal sections"]').isVisible()));
ok('phone: greeting and demo label', (await text('[data-testid="page-title"]')) === 'Good morning, Jordan.' && /Demo · sample data/.test(await text('header')));
ok('phone: overview has no horizontal overflow', (await overflow()) === 0);
ok('phone: four vitals in a two-column grid', await page.evaluate(() => { const v = [...document.querySelectorAll('[data-testid="vital"]')].map((e) => e.getBoundingClientRect()); return v.length === 4 && Math.abs(v[0].top - v[1].top) < 2 && v[2].top > v[0].bottom - 2; }));
await page.screenshot({ path: `${OUT}/pm-overview.png` });

for (const [label, id] of [['Appointments', 'appointments'], ['Health activity', 'health'], ['Medications', 'medications'], ['Overview', 'overview']]) {
  await tab(label);
  ok(`phone: tab bar → ${label}`, (await current()) === id && (await overflow()) === 0 && (await page.locator(`nav.fixed a[aria-label="${label}"]`).getAttribute('aria-current')) === 'page');
}
await page.click('nav.fixed button[aria-label="More sections"]');
await wait(700);
ok('phone: "More" lists the other three pages', (await dialog().locator('ul > li').count()) === 3 && /Medical records/.test(await dialog().innerText()) && /Lab reports/.test(await dialog().innerText()) && /Profile & settings/.test(await dialog().innerText()));
await dialog().locator('button:has-text("Lab reports")').click();
await wait(1000);
ok('phone: choosing one navigates and closes the sheet', (await current()) === 'labs' && (await count('[role="dialog"]')) === 0 && (await overflow()) === 0);
ok('phone: no report is open until one is chosen', (await count('[data-testid="lab-detail"]')) === 0);
await page.click('[data-testid="labs"] [data-lab="lab-1"]');
await wait(800);
ok('phone: a report opens as a sheet', (await dialog().getAttribute('aria-label')) === 'Lab report' && (await dialog().locator('[data-testid="markers"] > li').count()) === 4);
ok('phone: the sheet fits the screen', await dialog().evaluate((el) => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1; }));
await page.screenshot({ path: `${OUT}/pm-lab.png` });
await dialog().locator('[data-testid="lab-review"]').click();
await wait(400);
await dialog().locator('button[aria-label="Close"]').click();
await wait(700);
ok('phone: reviewing from the sheet updates the list', (await text('[data-testid="labs-to-review"]')) === '1' && /Reviewed/.test(await text('[data-lab="lab-1"]')));

// records
await page.click('nav.fixed button[aria-label="More sections"]');
await wait(600);
await dialog().locator('button:has-text("Medical records")').click();
await wait(1000);
await page.click('[data-record="rec-1"]');
await wait(900);
ok('phone: a record opens full-width', await dialog().evaluate((el) => el.getBoundingClientRect().width >= window.innerWidth - 2) && /Annual check-in summary/.test(await dialog().innerText()));
await page.screenshot({ path: `${OUT}/pm-record.png` });
await dialog().locator('button[aria-label="Close panel"]').click();
await wait(700);
ok('phone: records have no horizontal overflow', (await overflow()) === 0);

// notifications
await page.click('[data-testid="bell"]');
await wait(800);
ok('phone: notifications open full-width', (await dialog().getAttribute('aria-label')) === 'Notifications' && (await dialog().evaluate((el) => el.getBoundingClientRect().width >= window.innerWidth - 2)));
await dialog().locator('button:has-text("Mark all read")').click();
await wait(400);
await dialog().locator('button[aria-label="Close panel"]').click();
await wait(700);
ok('phone: mark all read clears the badge', (await count('[data-testid="unread"]')) === 0);

// booking in a sheet
await page.click('nav.fixed button[aria-label="More sections"]');
await wait(600);
await dialog().locator('button:has-text("Book a visit")').click();
await wait(900);
ok('phone: booking opens from "More"', (await dialog().getAttribute('aria-label')) === 'Book a visit' && (await dialog().locator('[data-testid="booking"]').getAttribute('data-step')) === '0');
await dialog().locator('[role="radio"]:has-text("Dr. Priya Raman")').click();
await dialog().locator('button:has-text("Continue")').click();
await wait(600);
await dialog().locator('[role="radio"]:has-text("In-clinic visit")').click();
await dialog().locator('button:has-text("Continue")').click();
await wait(600);
ok('phone: the date strip scrolls sideways inside the sheet, not the page', (await overflow()) === 0 && (await dialog().locator('[role="radiogroup"][aria-label="Date"]').evaluate((el) => el.scrollWidth > el.clientWidth)));
await dialog().locator('[data-date]:not([disabled])').first().click();
await wait(400);
await dialog().locator('[data-time]').first().click();
await dialog().locator('button:has-text("Continue")').click();
await wait(600);
await dialog().locator('input[name="name"]').fill('Pat Sample');
await dialog().locator('input[name="email"]').fill('pat@example.com');
await dialog().locator('input[name="consent"]').check();
await page.screenshot({ path: `${OUT}/pm-booking.png` });
await dialog().locator('button:has-text("Send request")').click();
await wait(900);
ok('phone: booking confirms', (await dialog().locator('[data-testid="booking-done"]').count()) === 1);
await dialog().locator('button:has-text("See your appointments")').click();
await wait(1100);
ok('phone: the request is listed', (await current()) === 'appointments' && (await count('[data-testid="appointment"][data-status="requested"]')) === 1 && (await overflow()) === 0);
await page.screenshot({ path: `${OUT}/pm-appointments.png` });

// reschedule and cancel on a phone
await page.locator('[data-testid="appointment"][data-id="apt-1"] button:has-text("Reschedule")').click();
await wait(800);
await dialog().locator('[data-date]:not([disabled])').nth(1).click();
await wait(300);
await dialog().locator('[data-time]').first().click();
await dialog().locator('button:has-text("Confirm new time")').click();
await wait(900);
ok('phone: reschedule works', (await count('[role="dialog"]')) === 0 && (await state()).appointments.find((a) => a.id === 'apt-1').date !== '2026-11-23' || (await state()).appointments.find((a) => a.id === 'apt-1').time !== '10:30');

// medications and profile
await tab('Medications');
await page.click('[data-testid="dose"][data-med="med-3"] [role="checkbox"]');
await wait(500);
ok('phone: ticking a dose', (await text('[data-testid="taken-line"]')) === '3 of 4 taken');
ok('phone: medications have no horizontal overflow', (await overflow()) === 0);
await page.click('nav.fixed button[aria-label="More sections"]');
await wait(600);
await dialog().locator('button:has-text("Profile & settings")').click();
await wait(1000);
await page.locator('[role="switch"][aria-label="Larger text"]').click();
await wait(500);
ok('phone: larger text does not break the layout', (await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)) === '18px' && (await overflow()) === 0);
await page.screenshot({ path: `${OUT}/pm-large.png` });
for (const [label, id] of [['Overview', 'overview'], ['Appointments', 'appointments'], ['Health activity', 'health'], ['Medications', 'medications']]) {
  await tab(label);
  ok(`phone: larger text on ${label}`, (await current()) === id && (await overflow()) === 0);
}
await page.goto(`${base}/portal/profile`);
await wait(1200);
await page.locator('[role="switch"][aria-label="Larger text"]').click();
await wait(300);

// tap targets
for (const p of ['', '/appointments', '/records', '/labs', '/health', '/medications', '/profile']) {
  await page.goto(`${base}/portal${p}`);
  await wait(1100);
  const small = await page.evaluate(() => [...document.querySelectorAll('a, button, input, select, [role="switch"], [role="checkbox"], [role="radio"]')].filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !el.closest('.sr-only'); }).map((el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`));
  ok(`phone: tap targets on /portal${p} are at least 24 px`, small.length === 0, small.slice(0, 5).join('; '));
  ok(`phone: /portal${p} has no horizontal overflow`, (await overflow()) === 0);
}
ok('phone: content clears the tab bar at the bottom of the page', await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const main = document.querySelector('main').getBoundingClientRect(); const bar = document.querySelector('nav.fixed').getBoundingClientRect(); const last = [...document.querySelectorAll('main p')].pop().getBoundingClientRect(); return last.bottom <= bar.top + 1 && main.bottom >= bar.top; }));

await t.finish('portal phone');
