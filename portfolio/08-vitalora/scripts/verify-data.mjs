// Checks the numbers and rules behind the demo. Every figure the site shows is recomputed here a second,
// independent way, and the store is exercised action by action. Run with `npm run verify`.
import { access } from 'node:fs/promises';
import { createServer } from 'vite';

// pin the demo to one day so the run is repeatable
const DAY = process.argv[2] ?? '2026-11-20';
globalThis.window = { location: { search: `?demoDate=${DAY}` } };
globalThis.sessionStorage = { getItem: () => null, setItem: () => {} };

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent' });
const load = (p) => server.ssrLoadModule(p);
const clock = await load('/src/lib/clock.ts');
const f = await load('/src/lib/format.ts');
const docs = await load('/src/data/doctors.ts');
const health = await load('/src/data/health.ts');
const patient = await load('/src/data/patient.ts');
const store = await load('/src/store/demo.tsx');
const { IMAGES } = await load('/src/data/images.gen.ts');
const { TODAY, HOUR } = clock;

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}  ${detail}`);
  }
};
const exists = (file) => access(file).then(() => true, () => false);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const mean = (list) => sum(list) / list.length;
const utc = (iso) => new Date(`${iso}T00:00:00Z`);
const plus = (iso, n) => new Date(utc(iso).getTime() + n * 86400000).toISOString().slice(0, 10);

/* ---- the clock and date helpers */
check('the demo day is pinned', TODAY === DAY && HOUR === 9, `${TODAY} ${HOUR}`);
check('addDays crosses a month', f.addDays('2026-11-30', 1) === '2026-12-01');
check('addDays crosses a year', f.addDays('2026-12-31', 1) === '2027-01-01');
check('addDays handles a leap day', f.addDays('2028-02-28', 1) === '2028-02-29' && f.addDays('2028-02-29', 1) === '2028-03-01');
check('addDays goes backwards', f.addDays('2026-03-01', -1) === '2026-02-28');
check('diffDays is the inverse of addDays', [-400, -31, -1, 0, 1, 45, 366].every((n) => f.diffDays(f.addDays(DAY, n), DAY) === n));
for (let i = -40; i <= 40; i += 8) check(`addDays matches the calendar (${i})`, f.addDays(DAY, i) === plus(DAY, i));
check('weekdayIndex matches the calendar', [0, 1, 2, 3, 4, 5, 6, 30, 200].every((n) => f.weekdayIndex(plus(DAY, n)) === utc(plus(DAY, n)).getUTCDay()));
check('20 Nov 2026 is a Friday', f.weekday('2026-11-20') === 'Friday' && f.weekdayShort('2026-11-20') === 'Fri');
check('dateShort', f.dateShort('2026-11-23') === 'Mon 23 Nov');
check('dateLong', f.dateLong('2026-12-01') === 'Tuesday 1 December');
check('dateFull', f.dateFull('2026-11-05') === '5 Nov 2026');
check('dateFriendly', f.dateFriendly(TODAY) === 'Today' && f.dateFriendly(plus(TODAY, 1)) === 'Tomorrow' && f.dateFriendly(plus(TODAY, -1)) === 'Yesterday' && f.dateFriendly(plus(TODAY, 3)) === f.dateShort(plus(TODAY, 3)));
check('dateInSentence', f.dateInSentence(TODAY) === 'today' && f.dateInSentence(plus(TODAY, 1)) === 'tomorrow' && f.dateInSentence(plus(TODAY, 2)) === `on ${f.dateShort(plus(TODAY, 2))}`);
check('fromNow', f.fromNow(plus(TODAY, 3)) === 'in 3 days' && f.fromNow(plus(TODAY, -21)) === '3 weeks ago' && f.fromNow(TODAY) === 'today' && f.fromNow(plus(TODAY, -90)) === '3 months ago');
check('time12', f.time12('00:05') === '12:05 am' && f.time12('12:00') === '12:00 pm' && f.time12('14:30') === '2:30 pm' && f.time12('09:00') === '9:00 am');
check('duration', f.duration(455) === '7h 35m' && f.duration(60) === '1h 00m' && f.duration(9) === '0h 09m');
check('number', f.number(6953.4) === '6,953');
check('hash01 is stable and in range', f.hash01('a|b') === f.hash01('a|b') && [...'abcdefghij'].every((c) => f.hash01(c) >= 0 && f.hash01(c) < 1));

/* ---- the professionals */
const { DOCTORS, SPECIALTIES, VISIT_TYPES, HORIZON, slotsFor, nextAvailable, availabilityLabel } = docs;
check('eight professionals', DOCTORS.length === 8);
check('ids are unique', new Set(DOCTORS.map((d) => d.id)).size === 8);
check('every specialty has exactly one professional', SPECIALTIES.every((s) => DOCTORS.filter((d) => d.specialty === s).length === 1));
check('every professional offers a known visit type', DOCTORS.every((d) => d.visitTypes.length > 0 && d.visitTypes.every((v) => v in VISIT_TYPES)));
check('working days and hours are valid', DOCTORS.every((d) => d.days.length > 0 && d.days.every((x) => x >= 0 && x <= 6) && d.hours[0] < d.hours[1] && d.hours[0] >= 6 && d.hours[1] <= 21));
check('every profile is filled in', DOCTORS.every((d) => d.bio.length > 40 && d.quote.length > 20 && d.focus.length >= 2 && d.languages.length >= 1 && d.years > 0));
for (const d of DOCTORS) {
  for (const kind of ['face', 'tall']) {
    const info = IMAGES[`${d.id}-${kind}`];
    const files = info ? await Promise.all(info.widths.map((w) => exists(`public/images/${d.id}-${kind}-${w}.webp`))) : [false];
    check(`${d.id} ${kind} portrait is indexed and on disk`, !!info && files.every(Boolean));
  }
}
for (const [name, info] of Object.entries(IMAGES)) {
  const files = await Promise.all(info.widths.map((w) => exists(`public/images/${name}-${w}.webp`)));
  check(`image ${name} exists at every width`, files.every(Boolean));
}

const horizon = Array.from({ length: HORIZON + 1 }, (_, i) => plus(TODAY, i));
for (const d of DOCTORS) {
  const all = horizon.map((date) => [date, slotsFor(d, date)]);
  check(`${d.id}: no times on days off`, all.every(([date, slots]) => d.days.includes(utc(date).getUTCDay()) || slots.length === 0));
  check(`${d.id}: times stay inside working hours`, all.every(([, slots]) => slots.every((t) => Number(t.slice(0, 2)) >= d.hours[0] && Number(t.slice(0, 2)) < d.hours[1] && /^\d\d:(00|30)$/.test(t))));
  check(`${d.id}: times are sorted and unique`, all.every(([, slots]) => slots.every((t, i) => i === 0 || slots[i - 1] < t)));
  check(`${d.id}: availability is repeatable`, all.every(([date, slots]) => JSON.stringify(slotsFor(d, date)) === JSON.stringify(slots)));
  check(`${d.id}: nothing in the past or beyond two weeks`, slotsFor(d, plus(TODAY, -1)).length === 0 && slotsFor(d, plus(TODAY, HORIZON + 1)).length === 0);
  check(`${d.id}: today only offers later times`, slotsFor(d, TODAY).every((t) => Number(t.slice(0, 2)) > HOUR + 1));
  const open = all.filter(([, slots]) => slots.length > 0);
  check(`${d.id}: has open days to book`, open.length >= 3, String(open.length));
  const next = nextAvailable(d);
  check(`${d.id}: next available is the first open time`, !!next && next.date === open[0][0] && next.time === open[0][1][0] && next.ahead === f.diffDays(open[0][0], TODAY));
  const [date, slots] = open[0];
  check(`${d.id}: a requested time is no longer offered`, !slotsFor(d, date, [slots[0]]).includes(slots[0]) && slotsFor(d, date, [slots[0]]).length === slots.length - 1);
}
check('availability labels', availabilityLabel(null) === 'Fully booked' && availabilityLabel({ date: TODAY, time: '12:00', ahead: 0 }) === 'Available today' && availabilityLabel({ date: plus(TODAY, 1), time: '12:00', ahead: 1 }) === 'Available tomorrow' && availabilityLabel({ date: plus(TODAY, 3), time: '12:00', ahead: 3 }) === `Next: ${f.dateShort(plus(TODAY, 3))}`);

/* ---- ninety days of sample health data */
const { GOALS, GOAL_IDS, WELLNESS_WEIGHTS, series, dayMetrics, sleepTotal, goalShares, goalsMet, wellness, wellnessParts, average, buckets, hypnogram } = health;
const days = series(90);
check('ninety consecutive days ending today', days.length === 90 && days[89].date === TODAY && days.every((d, i) => d.date === plus(TODAY, i - 89)));
check('the generator is repeatable', JSON.stringify(series(90)) === JSON.stringify(days) && JSON.stringify(dayMetrics(TODAY)) === JSON.stringify(days[89]));
check('steps are plausible', days.every((d) => d.steps >= 2200 && d.steps <= 15500 && d.steps % 10 === 0));
check('heart rates are ordered and plausible', days.every((d) => d.hrMin < d.restingHr && d.restingHr < d.hrMax && d.restingHr >= 52 && d.restingHr <= 76 && d.hrMax <= 178));
check('sleep stages are positive and total 5–10 hours', days.every((d) => d.sleep.deep > 0 && d.sleep.rem > 0 && d.sleep.light > 0 && d.sleep.awake > 0 && sleepTotal(d.sleep) >= 300 && sleepTotal(d.sleep) <= 600));
check('sleepTotal leaves out time awake', days.every((d) => sleepTotal(d.sleep) === d.sleep.deep + d.sleep.rem + d.sleep.light));
check('water, mindful and active minutes are plausible', days.every((d) => d.water >= 2 && d.water <= 11 && d.mindful >= 0 && d.mindful <= 25 && d.activeMin >= 6 && d.activeMin <= 95));
check('wellness weights add up to one', Math.abs(sum(Object.values(WELLNESS_WEIGHTS)) - 1) < 1e-9);
check('five goals', GOAL_IDS.length === 5 && GOAL_IDS.every((id) => GOALS[id].target > 0));
const cap = (v) => Math.min(1, Math.max(0, v));
for (const d of [days[0], days[30], days[60], days[83], days[89]]) {
  const shares = { steps: cap(d.steps / 8000), sleep: cap((d.sleep.deep + d.sleep.rem + d.sleep.light) / 450), water: cap(d.water / 8), mindful: cap(d.mindful / 10), active: cap(d.activeMin / 30) };
  const got = goalShares(d);
  check(`${d.date}: goal shares`, GOAL_IDS.every((id) => Math.abs(got[id] - shares[id]) < 1e-9));
  check(`${d.date}: goals met`, goalsMet(d) === Object.values(shares).filter((v) => v >= 1).length);
  const restful = Math.min(1, Math.max(0.7, 1 - Math.max(0, d.sleep.awake - 20) / 80));
  const index = Math.round(100 * ((shares.steps * 0.7 + shares.active * 0.3) * 0.4 + shares.sleep * restful * 0.35 + shares.water * 0.15 + shares.mindful * 0.1));
  check(`${d.date}: wellness index`, wellness(d) === index, `${wellness(d)} vs ${index}`);
  const parts = wellnessParts(d);
  check(`${d.date}: wellness parts stay between 0 and 1`, Object.values(parts).every((v) => v >= 0 && v <= 1));
}
check('wellness is always 0–100', days.every((d) => wellness(d) >= 0 && wellness(d) <= 100));
check('average', average([2, 4, 9]) === 5 && average([]) === 0);
check('seven and thirty days use daily buckets', buckets(7).length === 7 && buckets(30).length === 30 && buckets(7).every((b) => b.days.length === 1 && b.from === b.to));
const weekly = buckets(90);
check('ninety days fold into weeks without gaps or overlap', sum(weekly.map((b) => b.days.length)) === 90 && weekly.every((b, i) => i === 0 || b.from === plus(weekly[i - 1].to, 1)) && weekly[weekly.length - 1].to === TODAY && weekly.slice(1).every((b) => b.days.length === 7));
check('each night adds up in the hypnogram', days.every((d) => sum(hypnogram(d).map((s) => s.minutes)) === d.sleep.deep + d.sleep.rem + d.sleep.light + d.sleep.awake));
check('hypnogram stages are known', days.slice(-7).every((d) => hypnogram(d).every((s) => ['awake', 'rem', 'light', 'deep'].includes(s.stage) && s.minutes > 0)));

/* ---- the sample patient */
const { RECORDS, RECORD_CATEGORIES, LABS, inRange, markerPosition, seedAppointments, seedMedications, seedNotices, dueOn, partOfDay } = patient;
const seeded = seedAppointments();
check('five seeded visits', seeded.length === 5 && new Set(seeded.map((a) => a.id)).size === 5);
check('seeded visits fall on working days', seeded.every((a) => docs.doctor(a.doctorId).days.includes(utc(a.date).getUTCDay())));
check('seeded visits use a type the professional offers', seeded.every((a) => docs.doctor(a.doctorId).visitTypes.includes(a.type)));
check('two visits ahead, three behind', seeded.filter((a) => a.date > TODAY && a.status === 'confirmed').length === 2 && seeded.filter((a) => a.date < TODAY && a.status === 'completed').length === 3);
check('completed visits link to a record', seeded.filter((a) => a.status === 'completed').every((a) => RECORDS.some((r) => r.id === a.recordId && r.date === a.date && r.doctorId === a.doctorId)));
check('nine records, newest first', RECORDS.length === 9 && RECORDS.every((r, i) => i === 0 || RECORDS[i - 1].date >= r.date));
check('records are in the past and complete', RECORDS.every((r) => r.date < TODAY && RECORD_CATEGORIES.includes(r.category) && !!docs.doctor(r.doctorId) && r.summary.length > 0 && r.pages > 0));
check('every category is used', RECORD_CATEGORIES.every((c) => RECORDS.some((r) => r.category === c)));
check('five lab reports, one pending', LABS.length === 5 && LABS.filter((l) => l.pending).length === 1 && LABS[0].pending && LABS[0].date > TODAY);
const markers = LABS.flatMap((l) => l.markers);
check('finished reports have values and are in the past', LABS.filter((l) => !l.pending).every((l) => l.markers.length > 0 && l.date < TODAY));
check('ranges are valid', markers.every((m) => m.low < m.high && m.value > 0));
check('inRange agrees with the numbers', markers.every((m) => inRange(m) === (m.value >= m.low && m.value <= m.high)));
check('the dot sits inside the range band exactly when the value is in range', markers.every((m) => { const p = markerPosition(m); return p >= 0.03 && p <= 0.97 && inRange(m) === (p >= 0.2 - 1e-9 && p <= 0.8 + 1e-9); }));
check('the sample contains both in-range and out-of-range values', markers.some(inRange) && markers.some((m) => !inRange(m)));
const meds = seedMedications();
check('four sample reminders', meds.length === 4 && meds.every((m) => /^\d\d:\d\d$/.test(m.time)));
check('weekday reminders skip the weekend', dueOn(meds[2], '2026-11-21') === false && dueOn(meds[2], '2026-11-22') === false && dueOn(meds[2], '2026-11-23') === true && dueOn(meds[0], '2026-11-22') === true);
check('parts of the day', partOfDay('08:00') === 'Morning' && partOfDay('12:00') === 'Afternoon' && partOfDay('16:59') === 'Afternoon' && partOfDay('17:00') === 'Evening');
check('the sample profile uses reserved example details', /@example\.com$/.test(patient.seedProfile().email) && /555/.test(patient.seedProfile().phone));
check('seeded notices: three unread, newest first', seedNotices().filter((n) => !n.read).length === 3 && seedNotices().every((n, i, a) => i === 0 || a[i - 1].at >= n.at));

/* ---- the store */
const { reducer, initialState, todayProgress, todayWellness, upcoming, past, takenTimes, dosesOn, adherenceWeek, unreadCount, newLabs } = store;
let s = initialState();
check('initial: two upcoming, three past', upcoming(s).length === 2 && past(s).length === 3);
check('initial: upcoming sorted soonest first', upcoming(s)[0].id === 'apt-1' && upcoming(s)[0].date <= upcoming(s)[1].date);
check('initial: three unread notices', unreadCount(s) === 3);
check('initial: two reports to review', newLabs(s).length === 2 && newLabs(s).every((l) => !l.pending));
check('initial: three unopened records', RECORDS.filter((r) => !s.viewedRecords.includes(r.id)).length === 3);
const dueToday = meds.filter((m) => dueOn(m, TODAY)).length;
check('initial: two doses taken today', dosesOn(s).length === dueToday && dosesOn(s).filter((d) => d.state === 'taken').length === 2);

// booking
const doc = DOCTORS[2];
const open = horizon.map((date) => [date, slotsFor(doc, date)]).find(([, slots]) => slots.length > 1);
let next = reducer(s, { type: 'appointment/create', doctorId: doc.id, visit: doc.visitTypes[0], date: open[0], time: open[1][0], reason: 'General check-in' });
const made = next.appointments[next.appointments.length - 1];
check('booking: adds a requested visit', next.appointments.length === 6 && made.status === 'requested' && made.doctorId === doc.id && made.date === open[0] && made.time === open[1][0]);
check('booking: stores only the visit, no contact details', JSON.stringify(Object.keys(made).sort()) === JSON.stringify(['date', 'doctorId', 'id', 'reason', 'status', 'time', 'type']));
check('booking: shows as upcoming', upcoming(next).length === 3 && upcoming(next).some((a) => a.id === made.id));
check('booking: adds one unread notice that says it is simulated', unreadCount(next) === 4 && /simulated/.test(next.notices[0].body) && next.notices[0].to === 'appointments');
check('booking: that time is taken for the same professional', takenTimes(next, doc.id, open[0]).includes(open[1][0]) && !slotsFor(doc, open[0], takenTimes(next, doc.id, open[0])).includes(open[1][0]));
check('booking: an unknown professional changes nothing', reducer(s, { type: 'appointment/create', doctorId: 'nobody', visit: 'video', date: open[0], time: '10:00', reason: '' }) === s);
check('booking: the original state is untouched', s.appointments.length === 5 && unreadCount(s) === 3);

// rescheduling
const moved = reducer(next, { type: 'appointment/reschedule', id: made.id, date: open[0], time: open[1][1] });
check('reschedule: new time, same visit', moved.appointments.find((a) => a.id === made.id).time === open[1][1] && moved.appointments.length === 6);
check('reschedule: frees the old time and takes the new one', !takenTimes(moved, doc.id, open[0]).includes(open[1][0]) && takenTimes(moved, doc.id, open[0]).includes(open[1][1]));
check('reschedule: a visit does not block its own time', !takenTimes(moved, doc.id, open[0], made.id).includes(open[1][1]));
check('reschedule: adds a notice', unreadCount(moved) === 5 && /rescheduled/i.test(moved.notices[0].title));
check('reschedule: an unknown visit changes nothing', reducer(next, { type: 'appointment/reschedule', id: 'nope', date: open[0], time: '10:00' }) === next);

// cancelling
const gone = reducer(moved, { type: 'appointment/cancel', id: made.id });
check('cancel: leaves upcoming, joins past as cancelled', upcoming(gone).length === 2 && past(gone).some((a) => a.id === made.id && a.status === 'cancelled'));
check('cancel: frees the time', !takenTimes(gone, doc.id, open[0]).includes(open[1][1]));
check('cancel: twice changes nothing more', reducer(gone, { type: 'appointment/cancel', id: made.id }) === gone);
check('cancel: ids never repeat', new Set(reducer(gone, { type: 'appointment/create', doctorId: doc.id, visit: doc.visitTypes[0], date: open[0], time: open[1][0], reason: '' }).appointments.map((a) => a.id)).size === 7);

// reminders and doses
let m = reducer(s, { type: 'medication/add', name: 'Vitamin C', dose: '1 tablet', time: '07:15', schedule: 'daily' });
check('medication: added and sorted by time', m.medications.length === 5 && m.medications[0].name === 'Vitamin C' && m.medications.every((x, i, a) => i === 0 || a[i - 1].time <= x.time));
check('medication: appears in today’s doses', dosesOn(m).length === dueToday + 1);
const newId = m.medications[0].id;
m = reducer(m, { type: 'medication/reminders', id: newId, value: false });
check('medication: reminders can be paused', m.medications[0].reminders === false);
m = reducer(m, { type: 'dose', id: newId, state: 'taken' });
check('dose: marked as taken', dosesOn(m).find((d) => d.med.id === newId).state === 'taken' && dosesOn(m).filter((d) => d.state === 'taken').length === 3);
m = reducer(m, { type: 'dose', id: newId, state: 'skipped' });
check('dose: can be skipped instead', dosesOn(m).find((d) => d.med.id === newId).state === 'skipped');
m = reducer(m, { type: 'dose', id: newId, state: null });
check('dose: can be cleared', dosesOn(m).find((d) => d.med.id === newId).state === null);
m = reducer(m, { type: 'medication/remove', id: newId });
check('medication: removed', m.medications.length === 4 && !m.medications.some((x) => x.id === newId));
const week = adherenceWeek(s);
check('adherence: seven days ending today', week.length === 7 && week[6].date === TODAY && week[0].date === plus(TODAY, -6));
check('adherence: taken never exceeds due', week.every((d) => d.taken >= 0 && d.taken <= d.due));
check('adherence: due counts follow the schedule', week.every((d) => d.due === meds.filter((x) => dueOn(x, d.date)).length));
check('adherence: today follows the ticks', week[6].taken === 2 && adherenceWeek(reducer(s, { type: 'dose', id: 'med-4', state: 'taken' }))[6].taken === 3);

// goals
const p0 = todayProgress(s);
const today = dayMetrics(TODAY);
check('goals: today starts part-way through the sample day', p0.steps.value === Math.round((today.steps * 0.58) / 10) * 10 && p0.sleep.value === sleepTotal(today.sleep) && p0.water.value === Math.min(4, today.water));
check('goals: shares follow value over target', GOAL_IDS.every((id) => Math.abs(p0[id].share - Math.min(1, p0[id].value / GOALS[id].target)) < 1e-9 && p0[id].done === p0[id].share >= 1));
let g = reducer(s, { type: 'goal/log', goal: 'water', amount: 1 });
check('goals: logging adds to today', todayProgress(g).water.value === p0.water.value + 1);
check('goals: the wellness index never falls when logging', todayWellness(g) >= todayWellness(s));
const before = unreadCount(g);
while (!todayProgress(g).water.done) g = reducer(g, { type: 'goal/log', goal: 'water', amount: 1 });
check('goals: reaching a goal sends one notice', unreadCount(g) === before + 1 && /Water/.test(g.notices[0].title));
const extra = reducer(g, { type: 'goal/log', goal: 'water', amount: 1 });
check('goals: going past the goal sends no second notice', unreadCount(extra) === unreadCount(g) && todayProgress(extra).water.share === 1);
let all = s;
for (const id of ['steps', 'water', 'mindful', 'active']) while (!todayProgress(all)[id].done) all = reducer(all, { type: 'goal/log', goal: id, amount: GOALS[id].step });
const doneCount = Object.values(todayProgress(all)).filter((x) => x.done).length;
check('goals: every loggable goal can be completed', ['steps', 'water', 'mindful', 'active'].every((id) => todayProgress(all)[id].done) && doneCount >= 4);
check('goals: the index rises with them', todayWellness(all) > todayWellness(s) && todayWellness(all) <= 100);

// records, labs, notices, preferences, profile
let r = reducer(s, { type: 'record/viewed', id: 'rec-1' });
check('record: opening marks it as seen, once', r.viewedRecords.includes('rec-1') && reducer(r, { type: 'record/viewed', id: 'rec-1' }) === r);
r = reducer(r, { type: 'lab/reviewed', id: 'lab-1', value: true });
check('lab: reviewed', newLabs(r).length === 1 && !newLabs(r).some((l) => l.id === 'lab-1'));
check('lab: can be un-reviewed', newLabs(reducer(r, { type: 'lab/reviewed', id: 'lab-1', value: false })).length === 2);
check('lab: reviewing twice keeps one entry', reducer(r, { type: 'lab/reviewed', id: 'lab-1', value: true }).reviewedLabs.filter((x) => x === 'lab-1').length === 1);
r = reducer(r, { type: 'notice/read', id: 'n-1' });
check('notice: read one', unreadCount(r) === 2);
check('notice: read all', unreadCount(reducer(r, { type: 'notice/readAll' })) === 0);
check('notice: dismiss removes it', reducer(r, { type: 'notice/dismiss', id: 'n-2' }).notices.length === 4);
r = reducer(r, { type: 'pref', key: 'largeText', value: true });
check('preference: saved', r.prefs.largeText === true && r.prefs.hideValues === false);
r = reducer(r, { type: 'profile', profile: { ...r.profile, preferred: 'Jo' } });
check('profile: saved', r.profile.preferred === 'Jo' && r.profile.name === 'Jordan Avery');
check('reset: back to the sample patient', JSON.stringify(reducer(r, { type: 'reset' })) === JSON.stringify(initialState()));
check('the state survives a save and reload', JSON.stringify(JSON.parse(JSON.stringify(gone))) === JSON.stringify(gone));

/* ---- figures the interface shows, printed for the browser tests */
const expected = {};
for (const period of [7, 30, 90]) {
  const d = series(period);
  expected[period] = {
    steps: f.number(mean(d.map((x) => x.steps))),
    sleep: f.duration(mean(d.map((x) => x.sleep.deep + x.sleep.rem + x.sleep.light))),
    hr: String(Math.round(mean(d.map((x) => x.restingHr)))),
    wellness: String(Math.round(mean(d.map(wellness)))),
  };
}
console.log('EXPECT ' + JSON.stringify({ today: TODAY, periods: expected, todayIndex: todayWellness(initialState()), stepsToday: todayProgress(initialState()).steps.value, restingHr: today.restingHr, sleep: f.duration(sleepTotal(today.sleep)), next: upcoming(initialState()).map((a) => `${a.doctorId} ${a.date} ${a.time}`), dueToday }));

console.log(`\n${pass} passed, ${fail} failed`);
await server.close();
process.exit(fail ? 1 : 0);
