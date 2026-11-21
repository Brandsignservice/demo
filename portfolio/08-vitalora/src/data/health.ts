// Ninety days of invented wellness data. Nothing here is measured: every value comes from a seeded
// random generator shaped to look like a plausible routine. It is not medical information.
import { TODAY } from '../lib/clock';
import { addDays, clamp, dayNumber, diffDays, mulberry32, weekdayIndex } from '../lib/format';

export interface DayMetrics {
  date: string;
  steps: number;
  activeMin: number;
  /** minutes in each stage */
  sleep: { deep: number; rem: number; light: number; awake: number };
  /** minutes after 21:00 that sleep began */
  bedtime: number;
  restingHr: number;
  hrMin: number;
  hrMax: number;
  water: number;
  mindful: number;
}

export const GOALS = {
  steps: { label: 'Steps', target: 8000, unit: 'steps', step: 1500, action: 'Log a 15-minute walk' },
  sleep: { label: 'Sleep', target: 450, unit: 'min', step: 0, action: '' },
  water: { label: 'Water', target: 8, unit: 'glasses', step: 1, action: 'Add a glass' },
  mindful: { label: 'Mindful minutes', target: 10, unit: 'min', step: 5, action: 'Add 5 minutes' },
  active: { label: 'Active minutes', target: 30, unit: 'min', step: 10, action: 'Add 10 minutes' },
} as const;
export type GoalId = keyof typeof GOALS;
export const GOAL_IDS: GoalId[] = ['steps', 'sleep', 'water', 'mindful', 'active'];

export const sleepTotal = (s: DayMetrics['sleep']) => s.deep + s.rem + s.light;

const cache = new Map<string, DayMetrics>();

export function dayMetrics(date: string): DayMetrics {
  const hit = cache.get(date);
  if (hit) return hit;
  const rand = mulberry32(dayNumber(date) * 7919 + 17);
  const age = clamp(diffDays(TODAY, date), 0, 120); // days ago
  const trend = 1 + 0.16 * (1 - age / 90); // the routine improves gently towards today
  const wd = weekdayIndex(date);
  const weekend = wd === 0 || wd === 6;
  const dayShape = [0.82, 1.0, 1.06, 0.97, 1.08, 0.94, 1.22][wd];
  const noise = () => rand() * 2 - 1;

  const steps = Math.round(clamp(6100 * trend * dayShape * (1 + noise() * 0.2), 2200, 15500) / 10) * 10;
  const activeMin = Math.round(clamp(steps / 255 + noise() * 6, 6, 95));
  const total = clamp((weekend ? 468 : 418) * (0.97 + 0.05 * (trend - 1) * 6) + noise() * 34, 320, 560);
  const deep = Math.round(total * (0.17 + rand() * 0.06));
  const rem = Math.round(total * (0.2 + rand() * 0.05));
  const light = Math.round(total - deep - rem);
  const awake = Math.round(14 + rand() * 26);
  const bedtime = Math.round(clamp((weekend ? 150 : 108) + noise() * 34, 40, 230));
  const restingHr = Math.round(clamp(66.5 - (trend - 1) * 26 + noise() * 2.6 + (weekend ? -0.8 : 0), 52, 76));
  const hrMin = restingHr - Math.round(4 + rand() * 4);
  const hrMax = Math.round(clamp(112 + activeMin * 0.72 + noise() * 12, 96, 178));
  const water = Math.round(clamp(5.6 * trend + noise() * 2.1, 2, 11));
  const mindful = Math.round(clamp(6 * trend + noise() * 7, 0, 25));

  const m: DayMetrics = { date, steps, activeMin, sleep: { deep, rem, light, awake }, bedtime, restingHr, hrMin, hrMax, water, mindful };
  cache.set(date, m);
  return m;
}

/** The last `days` days, oldest first, ending on `end`. */
export function series(days: number, end = TODAY): DayMetrics[] {
  return Array.from({ length: days }, (_, i) => dayMetrics(addDays(end, i - days + 1)));
}

/** How far each daily goal was met (0–1). */
export function goalShares(m: Pick<DayMetrics, 'steps' | 'sleep' | 'water' | 'mindful' | 'activeMin'>): Record<GoalId, number> {
  return {
    steps: clamp(m.steps / GOALS.steps.target, 0, 1),
    sleep: clamp(sleepTotal(m.sleep) / GOALS.sleep.target, 0, 1),
    water: clamp(m.water / GOALS.water.target, 0, 1),
    mindful: clamp(m.mindful / GOALS.mindful.target, 0, 1),
    active: clamp(m.activeMin / GOALS.active.target, 0, 1),
  };
}
export const goalsMet = (m: DayMetrics) => Object.values(goalShares(m)).filter((v) => v >= 1).length;

/**
 * The wellness index: a single 0–100 figure for the demo, made from four weighted habits.
 * It is an illustration of how a product could summarise routines, not a clinical score.
 */
export const WELLNESS_WEIGHTS = { activity: 0.4, sleep: 0.35, hydration: 0.15, mindfulness: 0.1 } as const;
export function wellnessParts(m: Pick<DayMetrics, 'steps' | 'sleep' | 'water' | 'mindful' | 'activeMin'>) {
  const s = goalShares(m);
  const restful = clamp(1 - Math.max(0, m.sleep.awake - 20) / 80, 0.7, 1);
  return { activity: s.steps * 0.7 + s.active * 0.3, sleep: s.sleep * restful, hydration: s.water, mindfulness: s.mindful };
}
export function wellness(m: Pick<DayMetrics, 'steps' | 'sleep' | 'water' | 'mindful' | 'activeMin'>) {
  const p = wellnessParts(m);
  return Math.round(100 * (p.activity * WELLNESS_WEIGHTS.activity + p.sleep * WELLNESS_WEIGHTS.sleep + p.hydration * WELLNESS_WEIGHTS.hydration + p.mindfulness * WELLNESS_WEIGHTS.mindfulness));
}

export const average = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);

export type Period = 7 | 30 | 90;
export const PERIODS: { value: Period; label: string; long: string }[] = [
  { value: 7, label: '7 days', long: 'the last 7 days' },
  { value: 30, label: '30 days', long: 'the last 30 days' },
  { value: 90, label: '90 days', long: 'the last 90 days' },
];

export interface Bucket {
  /** first and last day covered */
  from: string;
  to: string;
  days: DayMetrics[];
}

/** Daily buckets for 7 and 30 days; weekly buckets (oldest first) for 90. */
export function buckets(period: Period, end = TODAY): Bucket[] {
  const days = series(period, end);
  if (period !== 90) return days.map((d) => ({ from: d.date, to: d.date, days: [d] }));
  const out: Bucket[] = [];
  for (let i = days.length; i > 0; i -= 7) {
    const chunk = days.slice(Math.max(0, i - 7), i);
    out.unshift({ from: chunk[0].date, to: chunk[chunk.length - 1].date, days: chunk });
  }
  return out;
}

/** A plausible night as a sequence of stages, for the hypnogram. Built from the night's totals. */
export type Stage = 'awake' | 'rem' | 'light' | 'deep';
export function hypnogram(m: DayMetrics): { stage: Stage; minutes: number }[] {
  const rand = mulberry32(dayNumber(m.date) * 104729 + 3);
  const left = { deep: m.sleep.deep, rem: m.sleep.rem, light: m.sleep.light, awake: m.sleep.awake };
  const cycles = 5;
  const out: { stage: Stage; minutes: number }[] = [];
  const take = (stage: Stage, share: number, last: boolean) => {
    const amount = last ? left[stage] : Math.min(left[stage], Math.round(m.sleep[stage] * share));
    if (amount > 0) {
      left[stage] -= amount;
      out.push({ stage, minutes: amount });
    }
  };
  for (let c = 0; c < cycles; c++) {
    const last = c === cycles - 1;
    const early = 1 - c / cycles; // deep sleep comes early, dreaming late
    take('light', (0.5 + rand() * 0.2) / cycles, false);
    take('deep', (0.5 + early * 1.1) / cycles, last);
    take('light', (0.5 + rand() * 0.2) / cycles, last);
    take('rem', (0.4 + (1 - early) * 1.3) / cycles, last);
    if (c < cycles - 1) take('awake', (0.7 + rand() * 0.6) / cycles, false);
    else take('awake', 1, true);
  }
  return out;
}
