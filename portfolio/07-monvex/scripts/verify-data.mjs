// Checks the numbers behind the demo: every figure the dashboard shows is recomputed here a second,
// independent way and compared. Run with `npm run verify`.
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent' });
const load = (p) => server.ssrLoadModule(p);
const { BASE_TXNS, MONTH_KEYS, CURRENT_MONTH, OPENING_BALANCE, DEMO_TODAY } = await load('/src/data/seed.ts');
const sel = await load('/src/data/selectors.ts');
const { SPEND_CATEGORIES } = await load('/src/data/categories.ts');
const { PLANS, annualTotal, perMonth } = await load('/src/data/plans.ts');
const { reducer, initialState } = await load('/src/store/demo.tsx');
const fmt = await load('/src/lib/format.ts');
const { parseAmount, validateGoal } = await load('/src/components/bank/GoalDialogs.tsx');

let pass = 0;
let fail = 0;
const near = (a, b) => Math.abs(a - b) < 0.005;
const check = (name, ok, detail = '') => {
  if (ok) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}  ${detail}`);
  }
};
// integer cents, so the second calculation shares no rounding with the first
const cents = (n) => Math.round(n * 100);

/* ---- the seed itself */
check('transactions exist', BASE_TXNS.length > 200, String(BASE_TXNS.length));
check('ids are unique', new Set(BASE_TXNS.map((t) => t.id)).size === BASE_TXNS.length);
check('sorted newest first', BASE_TXNS.every((t, i) => i === 0 || BASE_TXNS[i - 1].date >= t.date));
check('nothing dated after the demo day', BASE_TXNS.every((t) => t.date <= DEMO_TODAY));
check('amounts have at most two decimals', BASE_TXNS.every((t) => near(t.amount * 100, Math.round(t.amount * 100))));
check('income is positive, spending negative', BASE_TXNS.every((t) => (t.category === 'income' ? t.amount > 0 : t.amount < 0)));
check('card payments name a card', BASE_TXNS.every((t) => (t.method === 'Card') === !!t.card));
const again = (await load('/src/data/seed.ts')).BASE_TXNS;
check('the generator is deterministic', JSON.stringify(again) === JSON.stringify(BASE_TXNS));

/* ---- month summaries */
const summaries = sel.summarise(BASE_TXNS);
for (const key of MONTH_KEYS) {
  const mine = BASE_TXNS.filter((t) => t.date.startsWith(key));
  const income = mine.filter((t) => t.amount > 0).reduce((s, t) => s + cents(t.amount), 0);
  const spending = mine.filter((t) => t.amount < 0).reduce((s, t) => s - cents(t.amount), 0);
  const s = summaries[key];
  check(`${key} income`, cents(s.income) === income, `${s.income} vs ${income / 100}`);
  check(`${key} spending`, cents(s.spending) === spending, `${s.spending} vs ${spending / 100}`);
  check(`${key} net`, cents(s.net) === income - spending);
  check(`${key} categories add up to spending`, SPEND_CATEGORIES.reduce((sum, c) => sum + cents(s.byCategory[c]), 0) === spending);
  check(`${key} days add up to spending`, s.daily.reduce((sum, v) => sum + cents(v), 0) === spending);
  check(`${key} has the right number of days`, s.daily.length === fmt.daysInMonth(key));
  check(`${key} transaction count`, s.count === mine.length);
  for (const c of SPEND_CATEGORIES) {
    const want = mine.filter((t) => t.category === c).reduce((sum, t) => sum - cents(t.amount), 0);
    check(`${key} ${c}`, cents(s.byCategory[c]) === want);
  }
  const ranked = sel.rankedCategories(s);
  check(`${key} shares total 100%`, near(ranked.reduce((sum, r) => sum + r.share, 0), 100) || spending === 0);
  check(`${key} ranking is descending`, ranked.every((r, i) => i === 0 || ranked[i - 1].amount >= r.amount));
  check(`${key} plausible month`, s.income > 4000 && s.income < 8000 && (key === CURRENT_MONTH || (s.spending > 2800 && s.spending < 5200)), `${s.income} / ${s.spending}`);
}

/* ---- balance */
const balance = sel.balanceOf(BASE_TXNS);
check('balance = opening + every amount', cents(balance) === cents(OPENING_BALANCE) + BASE_TXNS.reduce((s, t) => s + cents(t.amount), 0));
check('balance = opening + sum of monthly nets', cents(balance) === cents(OPENING_BALANCE) + MONTH_KEYS.reduce((s, k) => s + cents(summaries[k].net), 0));
const series = sel.balanceSeries(BASE_TXNS, 30);
check('balance series has 30 points', series.length === 30);
check('series ends on the balance', near(series[29], balance));
const today = fmt.dayNumber(DEMO_TODAY);
for (const back of [1, 7, 29]) {
  const moved = BASE_TXNS.filter((t) => fmt.dayNumber(t.date) > today - back).reduce((s, t) => s + cents(t.amount), 0);
  check(`series ${back} days back`, cents(series[29 - back]) === cents(balance) - moved, `${series[29 - back]}`);
}

/* ---- partial-month comparisons */
const day = sel.elapsedDays(CURRENT_MONTH);
check('elapsed days in the current month', day === Number(DEMO_TODAY.slice(8, 10)));
check('elapsed days in a past month', sel.elapsedDays('2026-09') === 30);
check('spentThrough the full current month = spending', near(sel.spentThrough(BASE_TXNS, CURRENT_MONTH, day), summaries[CURRENT_MONTH].spending));
check('incomeThrough the full current month = income', near(sel.incomeThrough(BASE_TXNS, CURRENT_MONTH, day), summaries[CURRENT_MONTH].income));
const octPart = BASE_TXNS.filter((t) => t.date.startsWith('2026-10') && Number(t.date.slice(8)) <= 18 && t.amount < 0).reduce((s, t) => s - cents(t.amount), 0);
check('spentThrough 18 October', cents(sel.spentThrough(BASE_TXNS, '2026-10', 18)) === octPart);
check('change: +50%', near(sel.change(150, 100), 50));
check('change: nothing to compare', sel.change(10, 0) === null);

/* ---- merchants, cards */
const merchants = sel.topMerchants(BASE_TXNS, '2026-10', 5);
check('top merchants are descending', merchants.every((m, i) => i === 0 || merchants[i - 1].amount >= m.amount) && merchants.length === 5);
check('rent leads October', merchants[0].merchant === 'Alder Court Residences' && near(merchants[0].amount, 1650));
const cardTotal = ['flow', 'onyx', 'atlas'].reduce((s, c) => s + cents(sel.cardSpend(BASE_TXNS, c, '2026-10')), 0);
const cardWant = BASE_TXNS.filter((t) => t.card && t.amount < 0 && t.date.startsWith('2026-10')).reduce((s, t) => s - cents(t.amount), 0);
check('card spend adds up across the three cards', cardTotal === cardWant);

/* ---- goals */
const g = { id: 'x', name: 'Test', target: 2000, saved: 500, due: fmt.addMonths(CURRENT_MONTH, 5), icon: 'spark' };
check('goal progress', near(sel.goalProgress(g), 25));
check('goal remaining', near(sel.goalRemaining(g), 1500));
check('monthly needed over 5 months', near(sel.monthlyNeeded(g), 300));
check('progress is capped at 100', sel.goalProgress({ ...g, saved: 2600 }) === 100);
check('nothing needed once reached', sel.monthlyNeeded({ ...g, saved: 2000 }) === null);
check('no monthly figure without a deadline', sel.monthlyNeeded({ ...g, due: undefined }) === null);
check('no monthly figure for a past deadline', sel.monthlyNeeded({ ...g, due: '2026-08' }) === null);
check('zero target does not divide by zero', sel.goalProgress({ ...g, target: 0 }) === 0);

/* ---- budgets and insights */
const suggested = sel.suggestedBudgets(summaries);
for (const c of SPEND_CATEGORIES) {
  const avg = ['2026-08', '2026-09', '2026-10'].reduce((s, k) => s + summaries[k].byCategory[c], 0) / 3;
  check(`suggested budget: ${c}`, suggested[c] === Math.ceil(avg / 10) * 10 && suggested[c] >= avg, `${suggested[c]} vs ${avg}`);
}
const base = initialState();
const tips = sel.insights(BASE_TXNS, summaries, base.budgets, base.goals, CURRENT_MONTH);
check('insights are produced', tips.length >= 3 && tips.every((t) => t.title && t.body), String(tips.length));
check('insights never print NaN or undefined', tips.every((t) => !/NaN|undefined|Infinity/.test(t.title + t.body)));
for (const key of MONTH_KEYS) check(`insights for ${key} are clean`, sel.insights(BASE_TXNS, summaries, base.budgets, base.goals, key).every((t) => !/NaN|undefined|Infinity/.test(t.title + t.body)));

/* ---- plans */
const [essential, premium, business] = PLANS;
check('plan prices', essential.monthly === 0 && premium.monthly === 9 && business.monthly === 29);
check('annual = ten months', annualTotal(premium) === 90 && annualTotal(business) === 290);
check('annual per month', near(perMonth(premium, 'annual'), 7.5) && near(perMonth(business, 'annual'), 290 / 12));
check('monthly per month', perMonth(premium, 'monthly') === 9 && perMonth(essential, 'annual') === 0);

/* ---- the store */
const all = (s) => [...s.extra, ...BASE_TXNS].map((t) => ({ ...t, category: s.recategorised[t.id] ?? t.category }));
const saved = (s) => s.goals.reduce((sum, x) => sum + x.saved, 0);
let s = initialState();
const worth0 = cents(sel.balanceOf(all(s))) + cents(saved(s));

s = reducer(s, { type: 'goal/create', name: 'Bike', target: 1200, saved: 0, icon: 'spark' });
const bike = s.goals[s.goals.length - 1];
check('create: goal added', s.goals.length === 4 && bike.name === 'Bike' && bike.target === 1200 && bike.saved === 0);
check('create: a notification arrives', s.notices[0].title === 'Goal created: Bike' && !s.notices[0].read);
check('create: balance untouched', cents(sel.balanceOf(all(s))) === cents(balance));

s = reducer(s, { type: 'goal/fund', id: bike.id, amount: 300 });
check('fund: goal grows', near(s.goals.find((x) => x.id === bike.id).saved, 300));
check('fund: balance falls by the same amount', cents(sel.balanceOf(all(s))) === cents(balance) - 30000);
check('fund: recorded as a savings transfer', s.extra[0].category === 'savings' && near(s.extra[0].amount, -300));
check('fund: not counted as spending', near(sel.summarise(all(s))[CURRENT_MONTH].spending, summaries[CURRENT_MONTH].spending));
check('fund: not counted as income', near(sel.summarise(all(s))[CURRENT_MONTH].income, summaries[CURRENT_MONTH].income));

s = reducer(s, { type: 'goal/fund', id: bike.id, amount: -120.5 });
check('withdraw: goal shrinks', near(s.goals.find((x) => x.id === bike.id).saved, 179.5));
check('withdraw: balance recovers', cents(sel.balanceOf(all(s))) === cents(balance) - 17950);
const before = s;
s = reducer(s, { type: 'goal/fund', id: bike.id, amount: -500 });
check('withdraw: more than the goal holds is refused', s === before);
s = reducer(s, { type: 'goal/fund', id: bike.id, amount: 1020.5 });
check('reaching the target raises a notification', s.notices[0].title === 'Goal reached: Bike' && near(s.goals.find((x) => x.id === bike.id).saved, 1200));
check('net worth is conserved through every move', cents(sel.balanceOf(all(s))) + cents(saved(s)) === worth0);

s = reducer(s, { type: 'goal/edit', id: bike.id, name: 'Road bike', target: 1500, due: '2027-04', icon: 'gift' });
check('edit: fields change, savings stay', s.goals.find((x) => x.id === bike.id).name === 'Road bike' && near(s.goals.find((x) => x.id === bike.id).saved, 1200));
s = reducer(s, { type: 'goal/delete', id: bike.id });
check('delete: goal removed', !s.goals.some((x) => x.id === bike.id) && s.goals.length === 3);
check('delete: its money returns to the account', cents(sel.balanceOf(all(s))) === cents(balance));
check('delete: net worth still conserved', cents(sel.balanceOf(all(s))) + cents(saved(s)) === worth0);

const coffee = BASE_TXNS.find((t) => t.category === 'dining' && t.date.startsWith(CURRENT_MONTH));
s = reducer(s, { type: 'recategorise', id: coffee.id, category: 'groceries' });
const moved = sel.summarise(all(s))[CURRENT_MONTH];
check('recategorise: moves between categories', cents(moved.byCategory.dining) === cents(summaries[CURRENT_MONTH].byCategory.dining) + cents(coffee.amount) && cents(moved.byCategory.groceries) === cents(summaries[CURRENT_MONTH].byCategory.groceries) - cents(coffee.amount));
check('recategorise: total spending unchanged', cents(moved.spending) === cents(summaries[CURRENT_MONTH].spending));

s = reducer(s, { type: 'card', id: 'onyx', patch: { frozen: true }, notice: { title: 'Onyx card frozen', body: 'x' } });
check('freeze: card frozen and noted', s.cards.onyx.frozen && s.notices[0].title === 'Onyx card frozen');
s = reducer(s, { type: 'card', id: 'onyx', patch: { limit: 4200 } });
check('limit: changed without a notification', s.cards.onyx.limit === 4200 && s.notices[0].title === 'Onyx card frozen');
s = reducer(s, { type: 'budget', category: 'dining', amount: 412.6 });
check('budget: stored as whole dollars', s.budgets.dining === 413);
s = reducer(s, { type: 'budget', category: 'dining', amount: -50 });
check('budget: never negative', s.budgets.dining === 0);
const unread = s.notices.filter((n) => !n.read).length;
s = reducer(s, { type: 'notice/read', id: s.notices[0].id });
check('notice: mark one read', s.notices.filter((n) => !n.read).length === unread - 1);
s = reducer(s, { type: 'notice/readAll' });
check('notice: mark all read', s.notices.every((n) => n.read));
const count = s.notices.length;
s = reducer(s, { type: 'notice/dismiss', id: s.notices[0].id });
check('notice: dismiss', s.notices.length === count - 1);
s = reducer(s, { type: 'plan', plan: 'business', billing: 'annual' });
check('plan: switch', s.plan === 'business' && s.billing === 'annual');
s = reducer(s, { type: 'reset' });
check('reset: back to the sample data', JSON.stringify(s) === JSON.stringify(initialState()));

/* ---- form parsing and validation */
check('parse 1,250.50', parseAmount('1,250.50') === 1250.5);
check('parse $400', parseAmount('$400') === 400);
check('reject letters', Number.isNaN(parseAmount('12a')));
check('reject three decimals', Number.isNaN(parseAmount('1.234')));
check('reject negatives', Number.isNaN(parseAmount('-5')));
check('reject empty', Number.isNaN(parseAmount('')));
const draft = { name: 'Trip', target: '2000', saved: '', due: '', icon: 'plane' };
check('valid goal passes', Object.keys(validateGoal(draft, true)).length === 0);
check('short name fails', !!validateGoal({ ...draft, name: 'a' }, true).name);
check('missing target fails', !!validateGoal({ ...draft, target: '' }, true).target);
check('zero target fails', !!validateGoal({ ...draft, target: '0' }, true).target);
check('huge target fails', !!validateGoal({ ...draft, target: '5000000' }, true).target);
check('saved above target fails', !!validateGoal({ ...draft, saved: '2500' }, true).saved);
check('saved equal to target passes', !validateGoal({ ...draft, saved: '2000' }, true).saved);

/* ---- formatting */
check('money', fmt.money(1234.5) === '$1,234.50' && fmt.money(-20) === '−$20.00' && fmt.money(5, { sign: true }) === '+$5.00' && fmt.money(1999.6, { whole: true }) === '$2,000');
check('month maths', fmt.addMonths('2026-11', 2) === '2027-01' && fmt.addMonths('2026-01', -1) === '2025-12' && fmt.monthsBetween('2026-11', '2027-03') === 4);
check('days in month', fmt.daysInMonth('2026-02') === 28 && fmt.daysInMonth('2026-11') === 30 && fmt.daysInMonth('2028-02') === 29);
check('weekday', fmt.weekday('2026-11-18') === 'Wed');

console.log(`\n${pass} checks passed, ${fail} failed`);
const nov = summaries[CURRENT_MONTH];
console.log(JSON.stringify({ txns: BASE_TXNS.length, balance, novIncome: nov.income, novSpending: nov.spending, novNet: nov.net, octSpending: summaries['2026-10'].spending, saved: saved(initialState()) }));
await server.close();
process.exit(fail ? 1 : 0);
