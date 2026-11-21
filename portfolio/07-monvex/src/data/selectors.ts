// Pure calculations over the transaction list. Everything the dashboard shows is derived here.
import type { CardId } from './cards';
import { CATEGORIES, SPEND_CATEGORIES, isSpend, type SpendCategory } from './categories';
import { CURRENT_MONTH, DEMO_TODAY, MONTH_KEYS, OPENING_BALANCE, type Txn } from './seed';
import { addMonths, dayNumber, daysInMonth, money, monthName, monthsBetween, round2 } from '../lib/format';

export interface MonthSummary {
  key: string;
  income: number;
  spending: number;
  net: number;
  byCategory: Record<SpendCategory, number>;
  /** spending per day of the month, index 0 = the 1st */
  daily: number[];
  count: number;
}

const emptyCategories = () => Object.fromEntries(SPEND_CATEGORIES.map((c) => [c, 0])) as Record<SpendCategory, number>;

export function summarise(txns: Txn[]): Record<string, MonthSummary> {
  const out: Record<string, MonthSummary> = {};
  for (const key of MONTH_KEYS) out[key] = { key, income: 0, spending: 0, net: 0, byCategory: emptyCategories(), daily: Array(daysInMonth(key)).fill(0), count: 0 };
  for (const t of txns) {
    const s = out[t.date.slice(0, 7)];
    if (!s) continue;
    s.count++;
    if (t.category === 'savings') continue; // moving money to a goal is neither income nor spending
    if (t.amount >= 0) s.income += t.amount;
    else {
      s.spending -= t.amount;
      if (isSpend(t.category)) s.byCategory[t.category] -= t.amount;
      s.daily[Number(t.date.slice(8, 10)) - 1] -= t.amount;
    }
  }
  for (const s of Object.values(out)) {
    s.income = round2(s.income);
    s.spending = round2(s.spending);
    s.net = round2(s.income - s.spending);
    s.daily = s.daily.map(round2);
    for (const c of SPEND_CATEGORIES) s.byCategory[c] = round2(s.byCategory[c]);
  }
  return out;
}

export const balanceOf = (txns: Txn[]) => round2(OPENING_BALANCE + txns.reduce((sum, t) => sum + t.amount, 0));

/** Closing balance for each of the last `days` days, oldest first. */
export function balanceSeries(txns: Txn[], days = 30) {
  const today = dayNumber(DEMO_TODAY);
  const perDay = new Map<number, number>();
  for (const t of txns) perDay.set(dayNumber(t.date), (perDay.get(dayNumber(t.date)) ?? 0) + t.amount);
  const out: number[] = [];
  let running = balanceOf(txns);
  for (let i = 0; i < days; i++) {
    out.unshift(round2(running));
    running -= perDay.get(today - i) ?? 0;
  }
  return out;
}

/** How far through the month the demo is: the last day that has happened. */
export const elapsedDays = (key: string) => (key === CURRENT_MONTH ? Number(DEMO_TODAY.slice(8, 10)) : daysInMonth(key));

/** Spending between the 1st and `day` (inclusive), optionally for one category. */
export function spentThrough(txns: Txn[], key: string, day: number, category?: SpendCategory) {
  let sum = 0;
  for (const t of txns) {
    if (t.amount >= 0 || t.category === 'savings' || t.date.slice(0, 7) !== key) continue;
    if (Number(t.date.slice(8, 10)) > day) continue;
    if (category && t.category !== category) continue;
    sum -= t.amount;
  }
  return round2(sum);
}

export function incomeThrough(txns: Txn[], key: string, day: number) {
  let sum = 0;
  for (const t of txns) if (t.amount > 0 && t.category !== 'savings' && t.date.slice(0, 7) === key && Number(t.date.slice(8, 10)) <= day) sum += t.amount;
  return round2(sum);
}

/** Percentage change, or null when there is nothing to compare with. */
export const change = (now: number, before: number) => (before > 0 ? ((now - before) / before) * 100 : null);

export function rankedCategories(summary: MonthSummary) {
  return SPEND_CATEGORIES.map((id) => ({ id, ...CATEGORIES[id], amount: summary.byCategory[id], share: summary.spending > 0 ? (summary.byCategory[id] / summary.spending) * 100 : 0 }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function topMerchants(txns: Txn[], key: string, limit = 5) {
  const map = new Map<string, { merchant: string; amount: number; count: number; category: SpendCategory }>();
  for (const t of txns) {
    if (t.amount >= 0 || !isSpend(t.category) || t.date.slice(0, 7) !== key) continue;
    const m = map.get(t.merchant) ?? { merchant: t.merchant, amount: 0, count: 0, category: t.category };
    m.amount = round2(m.amount - t.amount);
    m.count++;
    map.set(t.merchant, m);
  }
  return [...map.values()].sort((a, b) => b.amount - a.amount).slice(0, limit);
}

export function cardSpend(txns: Txn[], card: CardId, key: string) {
  let sum = 0;
  for (const t of txns) if (t.card === card && t.amount < 0 && t.date.slice(0, 7) === key) sum -= t.amount;
  return round2(sum);
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  /** optional deadline, `YYYY-MM` */
  due?: string;
  icon: GoalIcon;
}
export type GoalIcon = 'plane' | 'shield' | 'laptop' | 'home' | 'gift' | 'spark';

export const goalProgress = (g: Goal) => (g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0);
export const goalRemaining = (g: Goal) => Math.max(0, round2(g.target - g.saved));
/** What needs to go in each month to arrive on time; null when there is no deadline or it has passed. */
export function monthlyNeeded(g: Goal) {
  if (!g.due || goalRemaining(g) === 0) return null;
  const months = monthsBetween(CURRENT_MONTH, g.due);
  if (months <= 0) return null;
  return round2(goalRemaining(g) / months);
}

export interface Insight {
  id: string;
  tone: 'up' | 'down' | 'tip' | 'watch';
  title: string;
  body: string;
}

/** Rule-based observations: plain arithmetic over the demo data, no model behind them. */
export function insights(txns: Txn[], summaries: Record<string, MonthSummary>, budgets: Record<SpendCategory, number>, goals: Goal[], key: string): Insight[] {
  const out: Insight[] = [];
  const s = summaries[key];
  const prevKey = addMonths(key, -1);
  const prev = summaries[prevKey];
  const day = elapsedDays(key);
  const partial = key === CURRENT_MONTH;

  // 1. the category that moved most against the same point last month
  if (prev) {
    let best: { id: SpendCategory; now: number; before: number; diff: number } | null = null;
    for (const id of SPEND_CATEGORIES) {
      if (id === 'housing') continue;
      const now = spentThrough(txns, key, day, id);
      const before = spentThrough(txns, prevKey, Math.min(day, daysInMonth(prevKey)), id);
      const diff = now - before;
      if (before >= 20 && (!best || Math.abs(diff) > Math.abs(best.diff))) best = { id, now, before, diff };
    }
    if (best && Math.abs(best.diff) >= 5) {
      const up = best.diff > 0;
      const p = Math.abs(change(best.now, best.before) ?? 0);
      out.push({
        id: 'category',
        tone: up ? 'up' : 'down',
        title: `${CATEGORIES[best.id].label} is ${up ? 'up' : 'down'} ${p.toFixed(0)}%`,
        body: `${money(best.now)} so far against ${money(best.before)} ${partial ? `by day ${day} of ${monthName(prevKey)}` : `in ${monthName(prevKey)}`}.`,
      });
    }
  }

  // 2. where the month is heading against the budgets
  const budgetTotal = round2(SPEND_CATEGORIES.reduce((sum, c) => sum + budgets[c], 0));
  if (partial && day > 0) {
    const fixed = s.byCategory.housing;
    const pace = (s.spending - fixed) / day;
    const projected = round2(fixed + pace * daysInMonth(key));
    const gap = round2(budgetTotal - projected);
    out.push({
      id: 'pace',
      tone: gap >= 0 ? 'down' : 'watch',
      title: gap >= 0 ? `On pace to finish ${money(gap, { whole: true })} under budget` : `On pace to overshoot by ${money(-gap, { whole: true })}`,
      body: `At today’s rate you would spend about ${money(projected, { whole: true })} this month against ${money(budgetTotal, { whole: true })} budgeted.`,
    });
  } else {
    const gap = round2(budgetTotal - s.spending);
    out.push({
      id: 'pace',
      tone: gap >= 0 ? 'down' : 'watch',
      title: gap >= 0 ? `Finished ${money(gap, { whole: true })} under budget` : `Finished ${money(-gap, { whole: true })} over budget`,
      body: `You spent ${money(s.spending)} in ${monthName(key)} against ${money(budgetTotal, { whole: true })} budgeted.`,
    });
  }

  // 3. recurring subscriptions
  const subs = txns.filter((t) => t.category === 'subscriptions' && t.date.slice(0, 7) === key);
  if (subs.length) {
    const total = round2(subs.reduce((sum, t) => sum - t.amount, 0));
    out.push({ id: 'subs', tone: 'tip', title: `${subs.length} subscriptions, ${money(total)} a month`, body: `That is ${money(total * 12, { whole: true })} over a year. Pause the ones you have stopped using from the Cards page.` });
  }

  // 4. a savings suggestion drawn from last full month's surplus
  const full = partial ? prev : s;
  const open = goals.filter((g) => goalRemaining(g) > 0).sort((a, b) => goalRemaining(a) - goalRemaining(b))[0];
  if (full && full.net > 0 && open) {
    const amount = Math.max(10, Math.min(Math.round((full.net * 0.3) / 10) * 10, Math.ceil(goalRemaining(open) / 10) * 10));
    const months = Math.ceil(goalRemaining(open) / amount);
    out.push({ id: 'save', tone: 'tip', title: `${money(amount, { whole: true })} a month finishes “${open.name}”`, body: `You kept ${money(full.net, { whole: true })} in ${monthName(full.key)}. Setting ${money(amount, { whole: true })} aside would complete this goal in ${months} ${months === 1 ? 'month' : 'months'}.` });
  }
  return out;
}

/** Budgets from habit: the average of the three full months before the current one, rounded up to the next $10. */
export function suggestedBudgets(summaries: Record<string, MonthSummary>): Record<SpendCategory, number> {
  const keys = MONTH_KEYS.filter((k) => k !== CURRENT_MONTH).slice(-3);
  return Object.fromEntries(SPEND_CATEGORIES.map((c) => [c, Math.ceil(keys.reduce((sum, k) => sum + summaries[k].byCategory[c], 0) / keys.length / 10) * 10])) as Record<SpendCategory, number>;
}
