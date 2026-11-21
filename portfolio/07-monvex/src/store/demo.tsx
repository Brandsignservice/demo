// One store for the whole simulation, shared by the marketing page and the dashboard and kept in
// localStorage, so a goal created on the landing page is there when the dashboard opens.
import { createContext, use, useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { CardId } from '../data/cards';
import { SPEND_CATEGORIES, type CategoryId, type SpendCategory } from '../data/categories';
import type { Billing, PlanId } from '../data/plans';
import { BASE_TXNS, DEMO_NOW, DEMO_TODAY, type Txn } from '../data/seed';
import { balanceOf, summarise, type Goal, type GoalIcon, type MonthSummary } from '../data/selectors';
import { money, round2 } from '../lib/format';

export type DashPage = 'overview' | 'transactions' | 'cards' | 'analytics' | 'goals' | 'settings';

export interface Notice {
  id: string;
  kind: 'money' | 'insight' | 'security' | 'goal' | 'card';
  title: string;
  body: string;
  at: string;
  read: boolean;
  to?: DashPage;
}

export interface CardState {
  frozen: boolean;
  limit: number;
  online: boolean;
  contactless: boolean;
  atm: boolean;
}

export interface Prefs {
  hideBalances: boolean;
  notifyPayments: boolean;
  notifyInsights: boolean;
  notifySecurity: boolean;
  weeklyDigest: boolean;
  twoStep: boolean;
  biometric: boolean;
}

export interface DemoState {
  v: 2;
  profile: { name: string; email: string };
  plan: PlanId;
  billing: Billing;
  prefs: Prefs;
  cards: Record<CardId, CardState>;
  goals: Goal[];
  budgets: Record<SpendCategory, number>;
  /** transactions the visitor created in the simulation (goal transfers) */
  extra: Txn[];
  /** categories the visitor changed, by transaction id */
  recategorised: Record<string, CategoryId>;
  notes: Record<string, string>;
  notices: Notice[];
  seq: number;
}

const KEY = 'monvex:demo:v2';

export const initialState = (): DemoState => ({
  v: 2,
  profile: { name: 'Alex Morgan', email: 'alex.morgan@example.com' },
  plan: 'premium',
  billing: 'monthly',
  prefs: { hideBalances: false, notifyPayments: true, notifyInsights: true, notifySecurity: true, weeklyDigest: false, twoStep: true, biometric: true },
  cards: {
    flow: { frozen: false, limit: 1500, online: true, contactless: true, atm: false },
    onyx: { frozen: false, limit: 3000, online: true, contactless: true, atm: true },
    atlas: { frozen: false, limit: 5000, online: true, contactless: false, atm: false },
  },
  goals: [
    { id: 'g-japan', name: 'Japan in spring', target: 6500, saved: 4160, due: '2027-03', icon: 'plane' },
    { id: 'g-cushion', name: 'Emergency cushion', target: 12000, saved: 7450, icon: 'shield' },
    { id: 'g-laptop', name: 'New laptop', target: 2400, saved: 1890, due: '2027-01', icon: 'laptop' },
  ],
  budgets: { housing: 1650, groceries: 560, dining: 300, transport: 220, shopping: 320, bills: 260, subscriptions: 160, entertainment: 110, health: 120, travel: 300 },
  extra: [],
  recategorised: {},
  notes: {},
  notices: [
    { id: 'n-5', kind: 'insight', title: 'Your November check-in is ready', body: 'See how this month compares with October so far.', at: '2026-11-18T08:00:00Z', read: false, to: 'analytics' },
    { id: 'n-4', kind: 'money', title: 'Payroll received', body: 'Halden & Co paid in $4,850.00.', at: '2026-11-15T09:00:00Z', read: false, to: 'transactions' },
    { id: 'n-3', kind: 'security', title: 'New sign-in on this device', body: 'Chrome on macOS, approved with two-step sign-in.', at: '2026-11-14T19:42:00Z', read: false, to: 'settings' },
    { id: 'n-2', kind: 'goal', title: 'Emergency cushion passed 60%', body: 'You have set aside $7,450 of $12,000.', at: '2026-11-12T10:15:00Z', read: true, to: 'goals' },
    { id: 'n-1', kind: 'card', title: 'Subscription renewed', body: 'Tonal Music took $10.99 from your Flow card.', at: '2026-11-08T06:30:00Z', read: true, to: 'cards' },
  ],
  seq: 0,
});

export type Action =
  | { type: 'profile'; name: string; email: string }
  | { type: 'plan'; plan: PlanId; billing?: Billing }
  | { type: 'pref'; key: keyof Prefs; value: boolean }
  | { type: 'card'; id: CardId; patch: Partial<CardState>; notice?: Pick<Notice, 'title' | 'body'> }
  | { type: 'goal/create'; name: string; target: number; saved: number; due?: string; icon: GoalIcon }
  | { type: 'goal/edit'; id: string; name: string; target: number; due?: string; icon: GoalIcon }
  | { type: 'goal/fund'; id: string; amount: number }
  | { type: 'goal/delete'; id: string }
  | { type: 'budget'; category: SpendCategory; amount: number }
  | { type: 'budgets'; budgets: Record<SpendCategory, number> }
  | { type: 'recategorise'; id: string; category: CategoryId }
  | { type: 'note'; id: string; note: string }
  | { type: 'notice/read'; id: string }
  | { type: 'notice/readAll' }
  | { type: 'notice/dismiss'; id: string }
  | { type: 'reset' };

const notice = (state: DemoState, n: Omit<Notice, 'id' | 'at' | 'read'>): Notice => ({ ...n, id: `n-sim-${state.seq + 1}`, at: DEMO_NOW, read: false });
const clock = (seq: number) => `14:${String(Math.min(59, 33 + seq)).padStart(2, '0')}`;

export function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'profile':
      return { ...state, profile: { name: a.name, email: a.email } };
    case 'plan':
      return { ...state, plan: a.plan, billing: a.billing ?? state.billing };
    case 'pref':
      return { ...state, prefs: { ...state.prefs, [a.key]: a.value } };
    case 'card': {
      const next = { ...state, cards: { ...state.cards, [a.id]: { ...state.cards[a.id], ...a.patch } } };
      if (!a.notice) return next;
      return { ...next, seq: state.seq + 1, notices: [notice(state, { kind: 'card', to: 'cards', ...a.notice }), ...state.notices] };
    }
    case 'goal/create': {
      const goal: Goal = { id: `g-sim-${state.seq + 1}`, name: a.name, target: round2(a.target), saved: round2(a.saved), due: a.due, icon: a.icon };
      return { ...state, seq: state.seq + 1, goals: [...state.goals, goal], notices: [notice(state, { kind: 'goal', to: 'goals', title: `Goal created: ${a.name}`, body: `Target ${money(a.target)}${a.saved > 0 ? `, starting with ${money(a.saved)}` : ''}.` }), ...state.notices] };
    }
    case 'goal/edit':
      return { ...state, goals: state.goals.map((g) => (g.id === a.id ? { ...g, name: a.name, target: round2(a.target), due: a.due, icon: a.icon } : g)) };
    case 'goal/fund': {
      const goal = state.goals.find((g) => g.id === a.id);
      if (!goal || a.amount === 0) return state;
      const amount = round2(a.amount);
      const saved = round2(goal.saved + amount);
      if (saved < 0) return state;
      const txn: Txn = {
        id: `tx-sim-${state.seq + 1}`,
        date: DEMO_TODAY,
        time: clock(state.seq),
        merchant: amount > 0 ? `To goal · ${goal.name}` : `From goal · ${goal.name}`,
        category: 'savings',
        amount: -amount,
        method: 'Goal transfer',
        status: 'Posted',
      };
      const reached = goal.saved < goal.target && saved >= goal.target;
      const notices = reached ? [notice(state, { kind: 'goal', to: 'goals', title: `Goal reached: ${goal.name}`, body: `You have saved ${money(saved)} of ${money(goal.target)}.` }), ...state.notices] : state.notices;
      return { ...state, seq: state.seq + 1, extra: [txn, ...state.extra], goals: state.goals.map((g) => (g.id === a.id ? { ...g, saved } : g)), notices };
    }
    case 'goal/delete': {
      const goal = state.goals.find((g) => g.id === a.id);
      if (!goal) return state;
      // closing a goal sends whatever it held back to the everyday account
      const back: Txn[] = goal.saved > 0 ? [{ id: `tx-sim-${state.seq + 1}`, date: DEMO_TODAY, time: clock(state.seq), merchant: `From goal · ${goal.name} (closed)`, category: 'savings', amount: goal.saved, method: 'Goal transfer', status: 'Posted' }] : [];
      return { ...state, seq: state.seq + 1, extra: [...back, ...state.extra], goals: state.goals.filter((g) => g.id !== a.id) };
    }
    case 'budget':
      return { ...state, budgets: { ...state.budgets, [a.category]: Math.max(0, Math.round(a.amount)) } };
    case 'budgets':
      return { ...state, budgets: a.budgets };
    case 'recategorise':
      return { ...state, recategorised: { ...state.recategorised, [a.id]: a.category } };
    case 'note':
      return { ...state, notes: { ...state.notes, [a.id]: a.note } };
    case 'notice/read':
      return { ...state, notices: state.notices.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'notice/readAll':
      return { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) };
    case 'notice/dismiss':
      return { ...state, notices: state.notices.filter((n) => n.id !== a.id) };
    case 'reset':
      return initialState();
  }
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw) as DemoState;
    if (saved?.v !== 2 || !Array.isArray(saved.goals) || !saved.cards || !saved.budgets) return initialState();
    const base = initialState();
    return { ...base, ...saved, prefs: { ...base.prefs, ...saved.prefs }, budgets: { ...base.budgets, ...saved.budgets } };
  } catch {
    return initialState();
  }
}

interface DemoValue {
  state: DemoState;
  dispatch: (a: Action) => void;
  /** every transaction, newest first, with the visitor's changes applied */
  txns: Txn[];
  summaries: Record<string, MonthSummary>;
  balance: number;
  saved: number;
  unread: number;
}

const DemoContext = createContext<DemoValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, raw] = useReducer(reducer, undefined, load);
  const dispatch = useCallback((a: Action) => raw(a), []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private mode: the demo simply does not persist */
    }
  }, [state]);

  const txns = useMemo(() => {
    const all = [...state.extra, ...BASE_TXNS];
    const changed = Object.keys(state.recategorised).length > 0 || Object.keys(state.notes).length > 0;
    if (!changed) return all;
    return all.map((t) => (state.recategorised[t.id] || state.notes[t.id] !== undefined ? { ...t, category: state.recategorised[t.id] ?? t.category, note: state.notes[t.id] ?? t.note } : t));
  }, [state.extra, state.recategorised, state.notes]);

  const summaries = useMemo(() => summarise(txns), [txns]);
  const balance = useMemo(() => balanceOf(txns), [txns]);
  const saved = useMemo(() => round2(state.goals.reduce((sum, g) => sum + g.saved, 0)), [state.goals]);
  const unread = useMemo(() => state.notices.filter((n) => !n.read).length, [state.notices]);

  const value = useMemo(() => ({ state, dispatch, txns, summaries, balance, saved, unread }), [state, dispatch, txns, summaries, balance, saved, unread]);
  return <DemoContext value={value}>{children}</DemoContext>;
}

export function useDemo() {
  const ctx = use(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}

export const budgetTotal = (budgets: Record<SpendCategory, number>) => SPEND_CATEGORIES.reduce((sum, c) => sum + budgets[c], 0);
