const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** $1,234.56 — pass `sign` for +/− prefixes, `whole` to drop cents. */
export function money(n: number, opts: { sign?: boolean; whole?: boolean } = {}) {
  const body = (opts.whole ? usd0 : usd).format(Math.abs(n));
  if (opts.sign) return `${n < 0 ? '−' : '+'}${body}`;
  return n < 0 ? `−${body}` : body;
}

export const pct = (n: number, digits = 0) => `${n.toFixed(digits)}%`;
export const round2 = (n: number) => Math.round(n * 100) / 100;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Dates are plain `YYYY-MM-DD` strings; these helpers never touch the local time zone. */
export const parts = (iso: string) => ({ y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)), d: Number(iso.slice(8, 10)) });
export const monthKey = (iso: string) => iso.slice(0, 7);
export const monthName = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1];
export const monthShort = (key: string) => monthName(key).slice(0, 3);
export const monthLabel = (key: string) => `${monthName(key)} ${key.slice(0, 4)}`;
export const daysInMonth = (key: string) => new Date(Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0)).getUTCDate();
export const weekday = (iso: string) => {
  const { y, m, d } = parts(iso);
  return DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};
export const dayLabel = (iso: string) => `${weekday(iso)} ${parts(iso).d} ${monthShort(iso)}`;
export const dayLong = (iso: string) => `${parts(iso).d} ${monthName(iso)} ${parts(iso).y}`;
export const dayNumber = (iso: string) => Math.floor(Date.UTC(parts(iso).y, parts(iso).m - 1, parts(iso).d) / 86_400_000);

export function addMonths(key: string, by: number) {
  const y = Number(key.slice(0, 4));
  const m = Number(key.slice(5, 7)) - 1 + by;
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
/** Whole months from `from` to `to` (both `YYYY-MM`). */
export const monthsBetween = (from: string, to: string) => (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + (Number(to.slice(5, 7)) - Number(from.slice(5, 7)));

export function relativeTime(iso: string, now: string) {
  const mins = Math.max(0, Math.round((Date.parse(now) - Date.parse(iso)) / 60_000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return dayLabel(iso.slice(0, 10));
}
