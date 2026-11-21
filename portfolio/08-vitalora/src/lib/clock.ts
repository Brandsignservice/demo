// The demo follows the visitor's real calendar, so "today", "tomorrow" and the booking dates always make sense.
// `?demoDate=YYYY-MM-DD` pins it to one day (used by the tests and for repeatable screenshots).

const pad = (n: number) => String(n).padStart(2, '0');

function pinned(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const q = new URLSearchParams(window.location.search).get('demoDate');
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
      sessionStorage.setItem('vitalora:demoDate', q);
      return q;
    }
    return sessionStorage.getItem('vitalora:demoDate');
  } catch {
    return null;
  }
}

const pin = pinned();
const real = new Date();

/** Today as `YYYY-MM-DD` in the visitor's own time zone. */
export const TODAY = pin ?? `${real.getFullYear()}-${pad(real.getMonth() + 1)}-${pad(real.getDate())}`;
/** The hour of the day (0–23). A pinned demo is always mid-morning. */
export const HOUR = pin ? 9 : real.getHours();
/** "Now" in milliseconds, for relative times. */
export const NOW = pin ? Date.parse(`${pin}T09:00:00Z`) : real.getTime();

export const greeting = () => (HOUR < 12 ? 'Good morning' : HOUR < 18 ? 'Good afternoon' : 'Good evening');
