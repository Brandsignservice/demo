// node scripts/verify-data.mjs [YYYY-MM-DD]
// Recomputes what the site shows a second, independent way and walks the store action by action.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATE = process.argv[2] ?? '2026-11-20';
globalThis.window = { location: { search: `?demoDate=${DATE}` } };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const server = await createServer({ root, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' });
const load = (p) => server.ssrLoadModule(p);

let pass = 0;
const failures = [];
const check = (name, ok, detail = '') => (ok ? (pass += 1) : failures.push(`${name}${detail ? ` — ${detail}` : ''}`));
const eq = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
const unique = (l) => new Set(l).size === l.length;
const sum = (l, f = (x) => x) => l.reduce((n, x) => n + f(x), 0);
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };

try {
  const fmt = await load('/src/lib/format.ts');
  const F = await load('/src/data/festival.ts');
  const T = await load('/src/data/tickets.ts');
  const C = await load('/src/data/content.ts');
  const { IMAGES } = await load('/src/data/images.gen.ts');
  const S = await load('/src/store/demo.tsx');
  const { ARTISTS, SETS, STAGES, DAYS, GENRES } = F;

  /* ------------------------------------------------------------------ dates */
  const year = Number(DATE.slice(0, 4));
  const third = (y) => { const d = new Date(Date.UTC(y, 6, 1)); const off = (5 - d.getUTCDay() + 7) % 7; return new Date(Date.UTC(y, 6, 1 + off + 14)).toISOString().slice(0, 10); };
  const days = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
  const want = days(third(year), DATE) >= 21 ? third(year) : third(year + 1);
  eq('dates: the festival starts on the third Friday of the next July', F.START, want);
  eq('dates: it is a Friday', new Date(F.START + 'T00:00:00Z').getUTCDay(), 5);
  check('dates: always at least three weeks away', F.DAYS_TO_GO >= 21 && F.DAYS_TO_GO <= 400, String(F.DAYS_TO_GO));
  eq('dates: countdown', F.DAYS_TO_GO, days(F.START, DATE));
  eq('dates: three consecutive days', DAYS.map((d) => d.date), [0, 1, 2].map((n) => fmt.addDays(F.START, n)));
  eq('dates: day names', DAYS.map((d) => d.name), ['Friday', 'Saturday', 'Sunday']);

  /* -------------------------------------------------------- stages and line-up */
  eq('stages: four', STAGES.map((s) => s.id), ['tide', 'dunes', 'lantern', 'driftwood']);
  check('stages: three slots each, in order, inside the day', STAGES.every((s) => s.slots.length === 3 && s.slots.every(([a, b], i) => b > a && (i === 0 || a >= s.slots[i - 1][1]))));
  for (const a of STAGES) for (const b of STAGES) check(`walk ${a.id}→${b.id} is symmetric`, F.walk(a.id, b.id) === F.walk(b.id, a.id) && (a.id === b.id ? F.walk(a.id, b.id) === 0 : F.walk(a.id, b.id) > 0));
  eq('line-up: thirty-six artists', ARTISTS.length, 36);
  check('line-up: unique names and ids', unique(ARTISTS.map((a) => a.name)) && unique(ARTISTS.map((a) => a.id)));
  eq('line-up: three headliners, nine second-line acts', [ARTISTS.filter((a) => a.tier === 1).length, ARTISTS.filter((a) => a.tier === 2).length], [3, 9]);
  check('line-up: every artist has a genre, a home and a blurb', ARTISTS.every((a) => GENRES.includes(a.genre) && a.from.length > 1 && a.blurb.length > 30));
  check('line-up: every genre is on the bill', GENRES.every((g) => ARTISTS.some((a) => a.genre === g)));
  eq('line-up: lookup', F.artist('vela-moreau')?.name, 'Vela Moreau');

  /* ---------------------------------------------------------------- timetable */
  eq('timetable: thirty-six sets', SETS.length, 36);
  check('timetable: unique set ids', unique(SETS.map((s) => s.id)));
  eq('timetable: every artist plays exactly once', [...SETS.map((s) => s.artistId)].sort(), [...ARTISTS.map((a) => a.id)].sort());
  for (const d of DAYS) {
    eq(`timetable: twelve sets on ${d.name}`, F.setsOn(d.id).length, 12);
    for (const st of STAGES) {
      const list = SETS.filter((s) => s.day === d.id && s.stage === st.id).sort((a, b) => a.start - b.start);
      check(`timetable: ${d.id}/${st.id} has three sets that never overlap`, list.length === 3 && list.every((s, i) => i === 0 || s.start >= list[i - 1].end));
    }
    const closer = SETS.filter((s) => s.day === d.id && s.stage === 'tide').sort((a, b) => b.start - a.start)[0];
    eq(`timetable: a headliner closes the Tide Stage on ${d.name}`, F.artist(closer.artistId).tier, 1);
    check(`timetable: ${d.name} is listed in time order`, F.setsOn(d.id).every((s, i, l) => i === 0 || l[i - 1].start <= s.start));
  }
  eq('timetable: opens and closes on the hour', [F.OPEN, F.CLOSE], [14 * 60, 24 * 60]);
  check('timetable: every set is inside those hours', SETS.every((s) => s.start >= F.OPEN && s.end <= F.CLOSE));
  eq('timetable: clock and span', [F.clock(14 * 60), F.clock(23 * 60 + 45), F.span({ start: 17 * 60 + 30, end: 18 * 60 + 30 })], ['14:00', '23:45', '17:30–18:30']);
  eq('timetable: slotOf', F.slotOf('the-paper-gulls').id, 'fri-tide-3');

  // filters
  eq('filter: everything', F.lineup().length, 36);
  eq('filter: headliners lead the poster', F.lineup().slice(0, 3).map((a) => a.tier), [1, 1, 1]);
  check('filter: tiers never go backwards', F.lineup().every((a, i, l) => i === 0 || l[i - 1].tier <= a.tier));
  for (const d of DAYS) eq(`filter: ${d.name}`, F.lineup({ day: d.id }).length, 12);
  for (const st of STAGES) eq(`filter: ${st.id}`, F.lineup({ stage: st.id }).length, 9);
  for (const g of GENRES) eq(`filter: ${g}`, F.lineup({ genre: g }).map((a) => a.id).sort(), ARTISTS.filter((a) => a.genre === g).map((a) => a.id).sort());
  eq('filter: genres add up', sum(GENRES, (g) => F.lineup({ genre: g }).length), 36);
  eq('filter: search is case-insensitive', F.lineup({ query: 'MOREAU' }).map((a) => a.id), ['vela-moreau']);
  eq('filter: day and genre together', F.lineup({ day: 'fri', genre: 'Folk' }).map((a) => a.id).sort(), ARTISTS.filter((a) => a.genre === 'Folk' && F.slotOf(a.id).day === 'fri').map((a) => a.id).sort());
  eq('filter: no match', F.lineup({ query: 'zzz' }).length, 0);
  eq('filter: "all" means no filter', F.lineup({ day: 'all', stage: 'all', genre: 'all', query: ' ' }).length, 36);

  /* ------------------------------------------------------------------ planner */
  eq('plan: empty', [F.issues([]).length, F.minutesOf([]), F.plan([]).map((p) => p.sets.length)], [0, 0, [0, 0, 0]]);
  const clash = F.issues(['fri-driftwood-2', 'fri-tide-1']);
  eq('plan: 17:00–18:00 and 17:30–18:30 clash by thirty minutes', clash.map((i) => [i.kind, i.minutes, i.a.id, i.b.id]), [['clash', 30, 'fri-driftwood-2', 'fri-tide-1']]);
  const tight = F.issues(['sat-driftwood-2', 'sat-lantern-2']);
  eq('plan: back-to-back sets seven minutes apart are a tight change', tight.map((i) => [i.kind, i.minutes, i.walk]), [['tight', 7, 7]]);
  eq('plan: the same stage back to back is fine', F.issues(['fri-tide-1', 'fri-tide-2', 'fri-tide-3']).length, 0);
  eq('plan: a comfortable change is fine', F.issues(['sun-lantern-3', 'sun-tide-3']).length, 0);
  eq('plan: sets on different days never clash', F.issues(['fri-tide-3', 'sat-tide-3', 'sun-tide-3']).length, 0);
  eq('plan: order of ids does not matter', F.issues(['fri-tide-1', 'fri-driftwood-2']).map((i) => i.a.id), ['fri-driftwood-2']);
  eq('plan: unknown ids are ignored', [F.issues(['nope']).length, F.minutesOf(['nope'])], [0, 0]);
  // brute force: every pair on a day, checked by hand
  for (const d of DAYS) {
    const all = F.setsOn(d.id).map((s) => s.id);
    const got = F.issues(all);
    let clashes = 0, tights = 0;
    const list = F.setsOn(d.id);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [a, b] = list[i].start <= list[j].start ? [list[i], list[j]] : [list[j], list[i]];
      if (b.start < a.end) clashes++;
      else if (b.start - a.end < F.walk(a.stage, b.stage)) tights++;
    }
    eq(`plan: every clash and tight change on ${d.name} is found`, [got.filter((x) => x.kind === 'clash').length, got.filter((x) => x.kind === 'tight').length], [clashes, tights]);
  }
  eq('plan: minutes of music, no overlap', F.minutesOf(['fri-tide-1', 'fri-tide-3']), 60 + 90);
  eq('plan: overlapping time is counted once', F.minutesOf(['fri-driftwood-2', 'fri-tide-1']), 90);
  eq('plan: listed day by day in time order', F.plan(['sun-tide-3', 'fri-tide-3', 'fri-tide-1']).map((p) => p.sets.map((s) => s.id)), [['fri-tide-1', 'fri-tide-3'], [], ['sun-tide-3']]);
  // suggestions
  const sample = S.SAMPLE;
  for (const d of DAYS) {
    const ideas = F.suggestions(sample, d.id, 12);
    check(`suggest: nothing already saved on ${d.name}`, ideas.every((s) => !sample.includes(s.id) && s.day === d.id));
    check(`suggest: nothing that would clash or rush on ${d.name}`, ideas.every((s) => F.issues([...sample, s.id]).length === F.issues(sample).length));
    check(`suggest: best-billed first on ${d.name}`, ideas.every((s, i) => i === 0 || F.artist(ideas[i - 1].artistId).tier <= F.artist(s.artistId).tier));
  }
  eq('suggest: an empty day starts with its headliner', F.artist(F.suggestions([], 'sat')[0].artistId).tier, 1);
  eq('suggest: at most two by default', F.suggestions([], 'fri').length, 2);
  // exports
  const ics = F.toCalendar(['fri-tide-3', 'sat-tide-3']);
  check('calendar: a valid envelope with one event per set', ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0') && ics.endsWith('END:VCALENDAR') && (ics.match(/BEGIN:VEVENT/g) ?? []).length === 2 && (ics.match(/END:VEVENT/g) ?? []).length === 2);
  check('calendar: local start and end on the right day', ics.includes(`DTSTART:${F.START.replace(/-/g, '')}T214500`) && ics.includes(`DTEND:${F.START.replace(/-/g, '')}T231500`));
  check('calendar: says the events are demonstration content', /SUMMARY:The Paper Gulls · Tide Stage/.test(ics) && /concept festival/i.test(ics) && /\(fictional\)/.test(ics));
  check('calendar: lines end with CRLF and none is blank', ics.split('\r\n').every((l) => l.length > 0));
  eq('text: plain-text plan', F.toText(['sat-tide-3', 'fri-tide-3']), 'FRIDAY\n21:45–23:15  The Paper Gulls (Tide Stage)\n\nSATURDAY\n21:45–23:15  Vela Moreau (Tide Stage)');

  /* ------------------------------------------------------------------ tickets */
  eq('tickets: four types and their prices', T.TIERS.map((t) => [t.id, t.price, t.admits]), [['day', 79, 1], ['weekend', 189, 1], ['camping', 229, 1], ['belltent', 640, 2]]);
  eq('tickets: three extras', T.ADDONS.map((a) => [a.id, a.price]), [['parking', 25], ['shuttle', 12], ['locker', 15]]);
  const order = (qty = {}, addons = {}, promo = '') => ({ ...T.emptyOrder(), qty: { ...T.emptyOrder().qty, ...qty }, addons: { ...T.emptyOrder().addons, ...addons }, promo });
  eq('quote: empty order', T.quote(T.emptyOrder()), { lines: [], people: 0, tickets: 0, extras: 0, discount: 0, rate: 0, fee: 0, total: 0 });
  const q1 = T.quote(order({ weekend: 2 }));
  eq('quote: two weekend tickets', [q1.tickets, q1.fee, q1.total, q1.people], [378, 22.68, 400.68, 2]);
  const q2 = T.quote(order({ weekend: 2, belltent: 1 }, { parking: 1, shuttle: 2 }));
  eq('quote: tickets and extras', [q2.tickets, q2.extras, q2.fee, q2.total, q2.people], [1018, 49, 64.02, 1131.02, 4]);
  const q3 = T.quote(order({ camping: 2 }, { locker: 1 }, 'demo10'));
  eq('quote: a code takes 10% off tickets only', [q3.tickets, q3.discount, q3.extras, q3.fee, q3.total], [458, 45.8, 15, 25.63, 452.83]);
  eq('quote: the fee is charged on what is left after the code', q3.fee, Math.round((458 - 45.8 + 15) * 0.06 * 100) / 100);
  eq('quote: a second code', T.quote(order({ day: 1 }, {}, 'EARLYTIDE')).discount, 11.85);
  eq('quote: an unknown code does nothing', T.quote(order({ day: 1 }, {}, 'FREE')).discount, 0);
  eq('quote: a code with no tickets does nothing', T.quote(order({}, { parking: 1 }, 'DEMO10')).rate, 0);
  eq('quote: the day ticket names its day', T.quote(order({ day: 2 }), 'Saturday').lines[0].label, 'Day ticket · Saturday');
  check('quote: line totals add up', q2.lines.every((l) => l.total === l.qty * l.unit) && sum(q2.lines, (l) => l.total) === q2.tickets + q2.extras);
  eq('room: an empty order', T.TIERS.map((t) => T.room(T.emptyOrder(), t.id)), [8, 8, 8, 2]);
  eq('room: eight people is the limit', T.TIERS.map((t) => T.room(order({ weekend: 7 }), t.id)), [1, 1, 1, 0]);
  eq('room: a bell tent takes two places', T.TIERS.map((t) => T.room(order({ belltent: 2 }), t.id)), [4, 4, 4, 0]);
  eq('room: full', T.TIERS.map((t) => T.room(order({ weekend: 8 }), t.id)), [0, 0, 0, 0]);
  eq('money: whole pounds and pence', [T.gbp(189), T.gbp(22.68), T.gbp(1131.02), T.gbp(45.8)], ['£189', '£22.68', '£1,131.02', '£45.80']);
  check('reference: stable, and different for different orders', T.reference('a') === T.reference('a') && T.reference('a') !== T.reference('b') && /^AT-[0-9A-Z]{3}-[0-9A-Z]{4}$/.test(T.reference('Sam|x')), T.reference('Sam|x'));
  const good = { name: 'Sam Rivers', email: 'sam@example.com', agree: true };
  eq('buyer: complete details pass', T.validateBuyer(good), {});
  eq('buyer: everything missing', Object.keys(T.validateBuyer({ name: '', email: '', agree: false })).sort(), ['agree', 'email', 'name']);
  for (const bad of ['sam', 'sam@', '@example.com', 'sam@example', 'sa m@example.com']) check(`buyer: "${bad}" is not an email`, !!T.validateBuyer({ ...good, email: bad }).email);
  check('buyer: the demonstration box must be ticked', !!T.validateBuyer({ ...good, agree: false }).agree);

  /* -------------------------------------------------------------------- store */
  const { reducer, initialState } = S;
  const s0 = freeze(initialState());
  eq('store: starts empty', [s0.saved, s0.booking, s0.subscribed, T.quote(s0.order).total], [[], null, false, 0]);
  let s = freeze(reducer(s0, { type: 'set/toggle', id: 'fri-tide-3' }));
  eq('store: save a set', s.saved, ['fri-tide-3']);
  eq('store: save it again removes it', reducer(s, { type: 'set/toggle', id: 'fri-tide-3' }).saved, []);
  check('store: an unknown set is ignored', reducer(s0, { type: 'set/toggle', id: 'nope' }) === s0);
  s = freeze(reducer(s, { type: 'plan/sample' }));
  eq('store: the sample weekend merges without duplicates', [s.saved.length, unique(s.saved), s.saved.includes('fri-tide-3')], [S.SAMPLE.length, true, true]);
  eq('store: the sample has one clash and one tight change', [F.issues(S.SAMPLE).filter((i) => i.kind === 'clash').length, F.issues(S.SAMPLE).filter((i) => i.kind === 'tight').length], [1, 1]);
  check('store: every sample set exists', S.SAMPLE.every((id) => SETS.some((x) => x.id === id)));
  eq('store: clear', reducer(s, { type: 'plan/clear' }).saved, []);
  check('store: clearing an empty plan changes nothing', reducer(s0, { type: 'plan/clear' }) === s0);
  let o = freeze(reducer(s0, { type: 'order/qty', id: 'weekend', n: 3 }));
  eq('order: add three weekend tickets', o.order.qty.weekend, 3);
  o = freeze(reducer(o, { type: 'order/qty', id: 'belltent', n: 5 }));
  eq('order: bell tents stop at two', o.order.qty.belltent, 2);
  o = freeze(reducer(o, { type: 'order/qty', id: 'day', n: 9 }));
  eq('order: the order stops at eight people', [o.order.qty.day, T.people(o.order)], [1, 8]);
  check('order: nothing more fits', reducer(o, { type: 'order/qty', id: 'camping', n: 1 }) === o);
  eq('order: quantities never go below zero', reducer(o, { type: 'order/qty', id: 'day', n: -4 }).order.qty.day, 0);
  eq('order: choose the day', reducer(o, { type: 'order/day', day: 'sun' }).order.day, 'sun');
  eq('order: extras stop at their limit', reducer(o, { type: 'order/addon', id: 'parking', n: 9 }).order.addons.parking, 3);
  const withCode = freeze(reducer(reducer(s0, { type: 'order/qty', id: 'camping', n: 2 }), { type: 'order/promo', code: 'DEMO10' }));
  check('order: confirming an empty order is refused', reducer(s0, { type: 'order/confirm', name: 'Sam' }) === s0);
  check('order: confirming without a name is refused', reducer(withCode, { type: 'order/confirm', name: ' ' }) === withCode);
  const done = freeze(reducer(withCode, { type: 'order/confirm', name: '  Sam Rivers ' }));
  eq('order: a confirmed booking keeps the name, the lines and the total', [done.booking.name, done.booking.lines.map((l) => `${l.qty}×${l.id}`), done.booking.total, done.booking.people], ['Sam Rivers', ['2×camping'], 436.93, 2]);
  eq('order: the total is tickets less the code, plus the fee', done.booking.total, Math.round((458 - 45.8) * 1.06 * 100) / 100);
  check('order: a reference is issued and the basket is emptied', /^AT-/.test(done.booking.ref) && T.quote(done.order).total === 0);
  check('order: no email is kept anywhere', !/@/.test(JSON.stringify(done)));
  eq('order: start another', [reducer(done, { type: 'order/new' }).booking, reducer(done, { type: 'order/new' }).saved], [null, done.saved]);
  eq('store: subscribe', reducer(s0, { type: 'subscribe' }).subscribed, true);
  eq('store: reset', reducer(done, { type: 'reset' }), initialState());

  /* ------------------------------------------------------------------ content */
  eq('content: six experiences with images', C.EXPERIENCES.map((x) => !!IMAGES[x.image.replace('/images/', '')] && x.alt.length > 20), Array(6).fill(true));
  eq('content: eight places on the map, four of them stages', [C.ZONES.length, C.ZONES.filter((z) => z.kind === 'stage').map((z) => z.stage)], [8, ['tide', 'dunes', 'lantern', 'driftwood']]);
  check('content: every pin is on the map', C.ZONES.every((z) => z.x > 20 && z.x < 980 && z.y > 20 && z.y < 600) && unique(C.ZONES.map((z) => z.id)));
  check('content: the first question says the festival is not real', /Is Ambertide a real festival/.test(C.FAQ[0].q) && /^No\./.test(C.FAQ[0].a) && C.FAQ.length >= 6);
  check('content: ten photographers credited with links', C.PHOTO_CREDITS.length === 10 && unique(C.PHOTO_CREDITS.map((c) => c.page)) && C.PHOTO_CREDITS.every((c) => c.page.startsWith('https://unsplash.com/photos/')));
  eq('images: ten processed', Object.keys(IMAGES).length, 10);
  check('images: every size is on disk', Object.entries(IMAGES).every(([n, i]) => i.widths.every((w) => existsSync(path.join(root, 'public/images', `${n}-${w}.webp`)))));
} catch (err) {
  failures.push(`crashed: ${err?.stack ?? err}`);
}

await server.close();
const total = pass + failures.length;
if (failures.length) {
  console.log(failures.map((f) => `  ✗ ${f}`).join('\n'));
  console.log(`\n${pass} / ${total} checks passed (demo date ${DATE})`);
  process.exit(1);
}
console.log(`✓ ${pass} / ${total} checks passed (demo date ${DATE})`);
