// A deterministic set of invented transactions: the same six months of activity on every visit.
// Nothing here is real: the merchants, the employer and every amount are made up.
import type { CardId } from './cards';
import type { CategoryId } from './categories';
import { daysInMonth, round2 } from '../lib/format';

export interface Txn {
  id: string;
  date: string;
  time: string;
  merchant: string;
  category: CategoryId;
  /** negative = money out, positive = money in */
  amount: number;
  method: 'Card' | 'Direct debit' | 'Bank transfer' | 'Goal transfer';
  card?: CardId;
  status: 'Posted' | 'Pending';
  note?: string;
}

/** The demo is frozen at this moment so the numbers never drift. */
export const DEMO_TODAY = '2026-11-18';
export const DEMO_NOW = '2026-11-18T14:32:00Z';
export const MONTH_KEYS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';
export const OPENING_BALANCE = 18_240;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pool = { merchant: string; min: number; max: number; card: CardId }[];
const POOLS: Record<string, Pool> = {
  groceries: [
    { merchant: 'Northfield Market', min: 38, max: 148, card: 'onyx' },
    { merchant: 'Greenbasket', min: 22, max: 96, card: 'onyx' },
    { merchant: 'Corner Pantry', min: 6, max: 34, card: 'onyx' },
  ],
  dining: [
    { merchant: 'Luma Coffee', min: 3.8, max: 9.6, card: 'onyx' },
    { merchant: 'Kettle & Crumb', min: 9, max: 24, card: 'onyx' },
    { merchant: 'Osteria Lupo', min: 42, max: 96, card: 'onyx' },
    { merchant: 'Banh Mi Lane', min: 11, max: 19, card: 'onyx' },
    { merchant: 'Noodle Assembly', min: 16, max: 38, card: 'flow' },
  ],
  transport: [
    { merchant: 'Metroline Transit', min: 2.9, max: 30, card: 'onyx' },
    { merchant: 'Hopper Rides', min: 8, max: 31, card: 'flow' },
    { merchant: 'Fuelstop', min: 38, max: 68, card: 'onyx' },
  ],
  shopping: [
    { merchant: 'Fieldnote Goods', min: 18, max: 74, card: 'flow' },
    { merchant: 'Mode Atelier', min: 45, max: 210, card: 'flow' },
    { merchant: 'Circuit House', min: 29, max: 260, card: 'flow' },
  ],
  entertainment: [
    { merchant: 'Lumen Cinema', min: 12, max: 31, card: 'onyx' },
    { merchant: 'Arcadia Live', min: 35, max: 78, card: 'flow' },
    { merchant: 'Pagebound Books', min: 9, max: 42, card: 'onyx' },
  ],
  health: [
    { merchant: 'Wellspring Pharmacy', min: 8, max: 46, card: 'onyx' },
    { merchant: 'Brightside Dental', min: 85, max: 180, card: 'onyx' },
  ],
};

/** how many of each variable purchase a full month holds: [min, max] */
const COUNTS: Record<string, [number, number]> = { groceries: [6, 8], dining: [8, 11], transport: [5, 8], shopping: [2, 4], entertainment: [1, 3], health: [0, 2] };

const FREELANCE: Record<string, [number, number]> = { '2026-06': [22, 1200], '2026-08': [9, 860], '2026-09': [27, 1450], '2026-11': [11, 720] };
const TRIPS: Record<string, [number, string, number][]> = {
  '2026-07': [[11, 'Skyward Air', 418.2], [13, 'Stay Harbor', 312]],
  '2026-08': [[4, 'Skyward Air', 289.4], [6, 'Stay Harbor', 540], [8, 'Coastline Rentals', 126.5]],
  '2026-10': [[23, 'Railway North', 198]],
};

function generate(): Txn[] {
  const rand = mulberry32(20261118);
  const between = (min: number, max: number) => round2(min + rand() * (max - min));
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
  const clock = () => `${String(7 + Math.floor(rand() * 15)).padStart(2, '0')}:${String(Math.floor(rand() * 60)).padStart(2, '0')}`;
  const out: Omit<Txn, 'id'>[] = [];

  for (const key of MONTH_KEYS) {
    const total = daysInMonth(key);
    const last = key === CURRENT_MONTH ? Number(DEMO_TODAY.slice(8, 10)) : total;
    const share = last / total;
    const on = (day: number) => `${key}-${String(day).padStart(2, '0')}`;
    const add = (day: number, t: Omit<Txn, 'id' | 'date' | 'status'>) => {
      if (day <= last) out.push({ ...t, date: on(day), status: 'Posted' });
    };

    // money in
    add(1, { time: '04:00', merchant: 'Monvex · Savings interest', category: 'income', amount: between(14, 22), method: 'Bank transfer' });
    add(15, { time: '09:00', merchant: 'Halden & Co · Payroll', category: 'income', amount: 4850, method: 'Bank transfer' });
    if (FREELANCE[key]) add(FREELANCE[key][0], { time: '11:20', merchant: 'Studio Marlow · Invoice', category: 'income', amount: FREELANCE[key][1], method: 'Bank transfer' });
    if (key === '2026-07') add(19, { time: '16:05', merchant: 'Mode Atelier · Refund', category: 'income', amount: 64.9, method: 'Card', card: 'flow' });

    // fixed outgoings
    add(1, { time: '03:10', merchant: 'Alder Court Residences', category: 'housing', amount: -1650, method: 'Direct debit' });
    add(2, { time: '03:10', merchant: 'Kinetic Gym', category: 'health', amount: -42, method: 'Direct debit' });
    add(3, { time: '06:30', merchant: 'Streamly', category: 'subscriptions', amount: -15.99, method: 'Card', card: 'flow' });
    add(5, { time: '06:30', merchant: 'Deskhaus Cowork', category: 'subscriptions', amount: -120, method: 'Card', card: 'atlas' });
    add(6, { time: '03:10', merchant: 'Volta Energy', category: 'bills', amount: -between(84, 132), method: 'Direct debit' });
    add(8, { time: '06:30', merchant: 'Tonal Music', category: 'subscriptions', amount: -10.99, method: 'Card', card: 'flow' });
    add(9, { time: '03:10', merchant: 'Clearwave Internet', category: 'bills', amount: -59, method: 'Direct debit' });
    add(12, { time: '03:10', merchant: 'Nimbus Mobile', category: 'bills', amount: -38, method: 'Direct debit' });
    add(14, { time: '06:30', merchant: 'Pagefold Cloud', category: 'subscriptions', amount: -2.99, method: 'Card', card: 'atlas' });
    add(20, { time: '03:10', merchant: 'Harbor Water', category: 'bills', amount: -31, method: 'Direct debit' });

    // trips
    for (const [day, merchant, amount] of TRIPS[key] ?? []) add(day, { time: clock(), merchant, category: 'travel', amount: -amount, method: 'Card', card: 'atlas' });

    // everyday spending
    for (const [category, [min, max]] of Object.entries(COUNTS)) {
      const count = Math.round((min + Math.floor(rand() * (max - min + 1))) * share);
      for (let i = 0; i < count; i++) {
        const p = pick(POOLS[category]);
        add(1 + Math.floor(rand() * last), { time: clock(), merchant: p.merchant, category: category as CategoryId, amount: -between(p.min, p.max), method: 'Card', card: p.card });
      }
    }
  }

  // two purchases still settling today
  out.push({ date: DEMO_TODAY, time: '08:14', merchant: 'Luma Coffee', category: 'dining', amount: -4.8, method: 'Card', card: 'onyx', status: 'Pending' });
  out.push({ date: DEMO_TODAY, time: '12:47', merchant: 'Kettle & Crumb', category: 'dining', amount: -16.4, method: 'Card', card: 'onyx', status: 'Pending' });

  out.sort((a, b) => (a.date === b.date ? b.time.localeCompare(a.time) : b.date.localeCompare(a.date)));
  const seen = new Map<string, number>();
  return out.map((t) => {
    const n = (seen.get(t.date) ?? 0) + 1;
    seen.set(t.date, n);
    return { ...t, id: `tx-${t.date}-${String(n).padStart(2, '0')}` };
  });
}

/** Newest first. */
export const BASE_TXNS: Txn[] = generate();
