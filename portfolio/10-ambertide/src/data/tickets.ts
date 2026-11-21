// Ticket types, add-ons and the arithmetic of an order. Prices are invented and nothing can be bought.
import type { DayId } from './festival';

export type TierId = 'day' | 'weekend' | 'camping' | 'belltent';
export interface Tier {
  id: TierId;
  name: string;
  price: number;
  per: string;
  text: string;
  perks: string[];
  color: string;
  /** how many people one of these admits */
  admits: number;
  /** the most of this type in one order */
  max: number;
  badge?: string;
}
export const TIERS: Tier[] = [
  { id: 'day', name: 'Day ticket', price: 79, per: 'per person · one day', text: 'One full day, first set to last dance.', perks: ['All four stages', 'Beach and tide pools', 'Leave and return once'], color: '#ffc02e', admits: 1, max: 8 },
  { id: 'weekend', name: 'Weekend', price: 189, per: 'per person · three days', text: 'Friday to Sunday, sleep elsewhere.', perks: ['All four stages, all three days', 'Sunrise swim sessions', 'Shuttle from the station at cost'], color: '#45d3a0', admits: 1, max: 8, badge: 'Most popular' },
  { id: 'camping', name: 'Weekend + camping', price: 229, per: 'per person · three nights', text: 'Pitch in the dunes, wake up to the sea.', perks: ['Everything in Weekend', 'A pitch in Dune Camp', 'Hot showers and a camp kitchen'], color: '#ff8cc4', admits: 1, max: 8 },
  { id: 'belltent', name: 'Bell tent for two', price: 640, per: 'per tent · sleeps two', text: 'A furnished canvas tent, already up.', perks: ['Two weekend tickets included', 'Real beds, linen and lanterns', 'Breakfast at the Long Table'], color: '#ff4a26', admits: 2, max: 2, badge: 'Limited' },
];
export const tier = (id: TierId) => TIERS.find((t) => t.id === id)!;

export type AddonId = 'parking' | 'shuttle' | 'locker';
export interface Addon {
  id: AddonId;
  name: string;
  price: number;
  per: string;
  max: number;
}
export const ADDONS: Addon[] = [
  { id: 'parking', name: 'Car park pass', price: 25, per: 'per car', max: 3 },
  { id: 'shuttle', name: 'Station shuttle, return', price: 12, per: 'per person', max: 8 },
  { id: 'locker', name: 'Locker with phone charging', price: 15, per: 'per locker', max: 4 },
];
export const addon = (id: AddonId) => ADDONS.find((a) => a.id === id)!;

export const FEE_RATE = 0.06;
export const MAX_PEOPLE = 8;
/** Demo codes: the share taken off tickets (not add-ons or the fee). */
export const PROMOS: Record<string, number> = { DEMO10: 0.1, EARLYTIDE: 0.15 };

export interface Order {
  qty: Record<TierId, number>;
  day: DayId;
  addons: Record<AddonId, number>;
  promo: string;
}
export const emptyOrder = (): Order => ({ qty: { day: 0, weekend: 0, camping: 0, belltent: 0 }, day: 'sat', addons: { parking: 0, shuttle: 0, locker: 0 }, promo: '' });

export interface QuoteLine {
  id: string;
  label: string;
  qty: number;
  unit: number;
  total: number;
}
export interface Quote {
  lines: QuoteLine[];
  people: number;
  tickets: number;
  extras: number;
  discount: number;
  rate: number;
  fee: number;
  total: number;
}
const round2 = (n: number) => Math.round(n * 100) / 100;
export const people = (o: Order) => TIERS.reduce((n, t) => n + o.qty[t.id] * t.admits, 0);

/** Prices an order: tickets, add-ons, any demo code off the tickets, then the booking fee on what is left. */
export function quote(o: Order, dayName = ''): Quote {
  const lines: QuoteLine[] = [];
  for (const t of TIERS) if (o.qty[t.id] > 0) lines.push({ id: t.id, label: t.id === 'day' && dayName ? `${t.name} · ${dayName}` : t.name, qty: o.qty[t.id], unit: t.price, total: o.qty[t.id] * t.price });
  const tickets = lines.reduce((n, l) => n + l.total, 0);
  const extraLines: QuoteLine[] = [];
  for (const a of ADDONS) if (o.addons[a.id] > 0) extraLines.push({ id: a.id, label: a.name, qty: o.addons[a.id], unit: a.price, total: o.addons[a.id] * a.price });
  const extras = extraLines.reduce((n, l) => n + l.total, 0);
  const rate = tickets > 0 ? (PROMOS[o.promo.trim().toUpperCase()] ?? 0) : 0;
  const discount = round2(tickets * rate);
  const fee = round2((tickets - discount + extras) * FEE_RATE);
  return { lines: [...lines, ...extraLines], people: people(o), tickets, extras, discount, rate, fee, total: round2(tickets - discount + extras + fee) };
}

/** How many more of a ticket type fit in this order. */
export function room(o: Order, id: TierId) {
  const t = tier(id);
  return Math.max(0, Math.min(t.max - o.qty[id], Math.floor((MAX_PEOPLE - people(o)) / t.admits)));
}

export interface Buyer {
  name: string;
  email: string;
  agree: boolean;
}
export type BuyerErrors = Partial<Record<keyof Buyer, string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function validateBuyer(b: Buyer): BuyerErrors {
  const e: BuyerErrors = {};
  if (b.name.trim().length < 2) e.name = 'Enter the name for the booking.';
  if (!b.email.trim()) e.email = 'Enter an email address.';
  else if (!EMAIL.test(b.email.trim())) e.email = 'That address is missing an @ or a domain, for example you@example.com.';
  if (!b.agree) e.agree = 'Tick the box to confirm you know this is a demonstration.';
  return e;
}

export const gbp = (n: number) => `£${n.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
/** A booking reference that looks the part and is stable for the same order. */
export function reference(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const s = (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
  return `AT-${s.slice(0, 3)}-${s.slice(3)}`;
}
