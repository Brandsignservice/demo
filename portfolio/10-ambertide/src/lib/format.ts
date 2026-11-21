// Dates are plain `YYYY-MM-DD` strings and all arithmetic is done in UTC, so nothing depends on the time zone.
import { NOW, TODAY } from './clock';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY = 86_400_000;

const parts = (iso: string) => ({ y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)), d: Number(iso.slice(8, 10)) });
export const dayNumber = (iso: string) => Math.floor(Date.UTC(parts(iso).y, parts(iso).m - 1, parts(iso).d) / DAY);
export const fromDayNumber = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
export const addDays = (iso: string, by: number) => fromDayNumber(dayNumber(iso) + by);
export const diffDays = (a: string, b: string) => dayNumber(a) - dayNumber(b);
/** 0 = Sunday … 6 = Saturday */
export const weekdayIndex = (iso: string) => new Date(dayNumber(iso) * DAY).getUTCDay();
export const weekday = (iso: string) => DAYS[weekdayIndex(iso)];
export const weekdayShort = (iso: string) => weekday(iso).slice(0, 3);
export const monthName = (iso: string) => MONTHS[parts(iso).m - 1];
export const monthShort = (iso: string) => monthName(iso).slice(0, 3);
export const dayOfMonth = (iso: string) => parts(iso).d;

/** "Mon 23 Nov" */
export const dateShort = (iso: string) => `${weekdayShort(iso)} ${parts(iso).d} ${monthShort(iso)}`;
/** "Monday 23 November" */
export const dateLong = (iso: string) => `${weekday(iso)} ${parts(iso).d} ${monthName(iso)}`;

/** "Today", "Tomorrow", "Yesterday" or a short date. */
export function dateFriendly(iso: string) {
  const d = diffDays(iso, TODAY);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  return dateShort(iso);
}

/** "in 3 days", "today", "2 weeks ago" */
export function fromNow(iso: string) {
  const d = diffDays(iso, TODAY);
  if (d === 0) return 'today';
  if (d === 1) return 'tomorrow';
  if (d === -1) return 'yesterday';
  const n = Math.abs(d);
  const text = n < 14 ? `${n} days` : n < 60 ? `${Math.round(n / 7)} weeks` : `${Math.round(n / 30)} months`;
  return d > 0 ? `in ${text}` : `${text} ago`;
}

/** "14:30" → "2:30 pm" */
export function time12(hhmm: string) {
  const h = Number(hhmm.slice(0, 2));
  const m = hhmm.slice(3, 5);
  return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? 'am' : 'pm'}`;
}

/** 438 → "7h 18m" */
export function duration(minutes: number) {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
}

export function timeAgo(at: number) {
  const mins = Math.max(0, Math.round((NOW - at) / 60_000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

export const number = (n: number) => Math.round(n).toLocaleString('en-US');
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const round1 = (n: number) => Math.round(n * 10) / 10;

/** A small deterministic random generator, so the sample data is the same on every visit. */
export function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable 0–1 value from any string. */
export function hash01(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return mulberry32(h)();
}

/** 250000 → "250K", 1200000 → "1.2M" */
export function compact(n: number) {
  if (n >= 1_000_000) return `${round1(n / 1_000_000)}M`.replace('.0M', 'M');
  if (n >= 1_000) return `${round1(n / 1_000)}K`.replace('.0K', 'K');
  return String(Math.round(n));
}
/** 25000 → "$25,000" */
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** 0.642 → "64.2%" */
export const pct = (share: number, digits = 1) => `${(share * 100).toFixed(digits)}%`;
/** 1 → "1st" */
export function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}
/** 2 → "02" */
export const pad2 = (n: number) => String(n).padStart(2, '0');
