// One store for the whole demonstration, shared by the site and the planner and kept in localStorage,
// so a set saved on the line-up is waiting in the weekend plan. Nothing leaves the browser.
import { createContext, use, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { TODAY } from '../lib/clock';
import { diffDays } from '../lib/format';
import { SETS, day as dayOf, type DayId } from '../data/festival';
import { ADDONS, TIERS, addon, emptyOrder, quote, reference, room, type AddonId, type Order, type QuoteLine, type TierId } from '../data/tickets';

export interface Booking {
  ref: string;
  name: string;
  lines: QuoteLine[];
  people: number;
  total: number;
}
export interface DemoState {
  v: 1;
  seedDay: string;
  /** ids of the sets in the weekend plan */
  saved: string[];
  order: Order;
  booking: Booking | null;
  subscribed: boolean;
}
const KEY = 'ambertide:demo:v1';
const STALE_AFTER_DAYS = 10;

export const initialState = (): DemoState => ({ v: 1, seedDay: TODAY, saved: [], order: emptyOrder(), booking: null, subscribed: false });

/** A ready-made weekend, with one clash and one tight change so the planner has something to say. */
export const SAMPLE = ['fri-driftwood-2', 'fri-tide-1', 'fri-tide-3', 'sat-driftwood-2', 'sat-lantern-2', 'sat-tide-3', 'sun-lantern-3', 'sun-tide-3'];

export type Action =
  | { type: 'set/toggle'; id: string }
  | { type: 'plan/sample' }
  | { type: 'plan/clear' }
  | { type: 'order/qty'; id: TierId; n: number }
  | { type: 'order/day'; day: DayId }
  | { type: 'order/addon'; id: AddonId; n: number }
  | { type: 'order/promo'; code: string }
  | { type: 'order/confirm'; name: string }
  | { type: 'order/new' }
  | { type: 'subscribe' }
  | { type: 'reset' };

export function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'set/toggle':
      if (!SETS.some((s) => s.id === a.id)) return state;
      return { ...state, saved: state.saved.includes(a.id) ? state.saved.filter((x) => x !== a.id) : [...state.saved, a.id] };
    case 'plan/sample':
      return { ...state, saved: [...new Set([...state.saved, ...SAMPLE])] };
    case 'plan/clear':
      return state.saved.length ? { ...state, saved: [] } : state;
    case 'order/qty': {
      const now = state.order.qty[a.id];
      const n = Math.max(0, Math.min(Math.round(a.n), now + room(state.order, a.id)));
      return n === now ? state : { ...state, order: { ...state.order, qty: { ...state.order.qty, [a.id]: n } } };
    }
    case 'order/day':
      return { ...state, order: { ...state.order, day: a.day } };
    case 'order/addon': {
      const n = Math.max(0, Math.min(Math.round(a.n), addon(a.id).max));
      return n === state.order.addons[a.id] ? state : { ...state, order: { ...state.order, addons: { ...state.order.addons, [a.id]: n } } };
    }
    case 'order/promo':
      return { ...state, order: { ...state.order, promo: a.code } };
    case 'order/confirm': {
      const q = quote(state.order, dayOf(state.order.day).name);
      if (q.tickets === 0 || a.name.trim().length < 2) return state;
      const name = a.name.trim();
      return { ...state, booking: { ref: reference(`${name}|${JSON.stringify(state.order)}`), name, lines: q.lines, people: q.people, total: q.total }, order: emptyOrder() };
    }
    case 'order/new':
      return { ...state, booking: null, order: emptyOrder() };
    case 'subscribe':
      return { ...state, subscribed: true };
    case 'reset':
      return initialState();
  }
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw) as DemoState;
    if (saved?.v !== 1 || !Array.isArray(saved.saved) || !saved.order?.qty) return initialState();
    if (Math.abs(diffDays(TODAY, saved.seedDay)) > STALE_AFTER_DAYS) return initialState();
    const base = initialState();
    const order = { ...base.order, ...saved.order, qty: { ...base.order.qty, ...saved.order.qty }, addons: { ...base.order.addons, ...saved.order.addons } };
    for (const t of TIERS) if (!Number.isInteger(order.qty[t.id])) return initialState();
    for (const x of ADDONS) if (!Number.isInteger(order.addons[x.id])) return initialState();
    return { ...base, ...saved, order, saved: saved.saved.filter((id) => SETS.some((s) => s.id === id)) };
  } catch {
    return initialState();
  }
}

interface DemoValue {
  state: DemoState;
  dispatch: (a: Action) => void;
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
  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <DemoContext value={value}>{children}</DemoContext>;
}
export function useDemo() {
  const ctx = use(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}

/* ---------------------------------------------------------------------- toasts */
interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info' | 'warn';
}
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const next = useRef(1);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = next.current++;
    setItems((list) => [...list.slice(-1), { id, text, tone }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4200);
  }, []);
  return (
    <ToastContext value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[130] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.p key={t.id} layout initial={{ opacity: 0, y: 24, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }} className="flex max-w-md items-center gap-3 rounded-full border-2 border-ink bg-card py-2 pl-2 pr-5 text-[0.9375rem] font-semibold text-ink shadow-[4px_4px_0_var(--color-ink)]">
              <span className={`grid h-7 w-7 flex-none place-items-center rounded-full border-2 border-ink ${t.tone === 'ok' ? 'bg-mint' : t.tone === 'warn' ? 'bg-tomato' : 'bg-sun'}`}>
                <Icon name={t.tone === 'ok' ? 'check' : t.tone === 'warn' ? 'alert' : 'info'} className="h-4 w-4" strokeWidth={2.6} />
              </span>
              {t.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
export const useToast = () => use(ToastContext);
