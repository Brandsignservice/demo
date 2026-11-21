// Hand-drawn SVG charts. Each one measures its container, draws at real pixel size, answers the pointer
// and the arrow keys, and carries a text summary for screen readers. Every value shown is sample data.
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GOALS, average, buckets, goalsMet, hypnogram, series, sleepTotal, wellness, type Bucket, type DayMetrics, type Period, type Stage } from '../../data/health';
import { clamp, dateShort, dayOfMonth, duration, monthShort, number, weekdayShort } from '../../lib/format';
import { EASE } from '../ui/kit';

/* ------------------------------------------------------------------ helpers */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A smooth line through points (Catmull-Rom converted to cubic Béziers). */
export function smooth(points: [number, number][]) {
  if (points.length < 3) return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const bucketLabel = (b: Bucket) => (b.from === b.to ? dateShort(b.from) : `${dayOfMonth(b.from)} ${monthShort(b.from)} – ${dayOfMonth(b.to)} ${monthShort(b.to)}`);
/** Which x labels to print, so they never crowd. */
function tick(period: Period, i: number, n: number, b: Bucket) {
  if (period === 7) return weekdayShort(b.from);
  if (period === 30) return (n - 1 - i) % 5 === 0 ? `${dayOfMonth(b.from)} ${monthShort(b.from)}` : '';
  return (n - 1 - i) % 3 === 0 ? `${dayOfMonth(b.from)} ${monthShort(b.from)}` : '';
}

const AXIS = { fontSize: 11.5, fill: '#4a646c', fontFamily: 'var(--font-sans)', fontWeight: 500 } as const;
const PAD = { l: 38, r: 8, t: 14, b: 26 };

/** Pointer and keyboard handling shared by the charts: one "active" index at a time. */
function useActive(count: number, indexAt: (x: number) => number) {
  const [active, setActive] = useState<number | null>(null);
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setActive(clamp(indexAt(e.clientX - rect.left), 0, count - 1));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? count - 1;
    if (e.key === 'ArrowLeft') setActive(clamp(active === null ? count - 1 : from - 1, 0, count - 1));
    else if (e.key === 'ArrowRight') setActive(clamp(active === null ? count - 1 : from + 1, 0, count - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(count - 1);
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };
  return { active, setActive, bind: { onPointerMove, onPointerLeave: () => setActive(null), onKeyDown, onBlur: () => setActive(null) } };
}

function Tip({ x, width, title, rows }: { x: number; width: number; title: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="pointer-events-none absolute top-0 z-10 w-max max-w-[15rem] -translate-x-1/2 rounded-2xl bg-ink px-3.5 py-2.5 text-white shadow-[var(--shadow-lift)]" style={{ left: clamp(x, 86, Math.max(86, width - 86)) }}>
      <p className="text-xs font-semibold text-white/70">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="mt-0.5 flex items-center justify-between gap-5 text-[0.8125rem]">
          <span className="flex items-center gap-2 text-white/80">
            {r.color && <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />}
            {r.label}
          </span>
          <span className="nums font-semibold">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

function Frame({ height, summary, live, bind, innerRef, children }: { height: number; summary: string; live: string; bind: ReturnType<typeof useActive>['bind']; innerRef: React.Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div ref={innerRef} role="group" aria-label={`${summary} Use the arrow keys to read each value.`} tabIndex={0} className="relative w-full touch-pan-y rounded-xl outline-offset-4" style={{ height }} {...bind}>
      {children}
      <span className="sr-only" aria-live="polite">
        {live}
      </span>
    </div>
  );
}

function GridLines({ ticks, y, width, format }: { ticks: number[]; y: (v: number) => number; width: number; format: (v: number) => string }) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="#e3eef1" strokeWidth={1} />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" {...AXIS}>
            {format(t)}
          </text>
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ activity */
export function ActivityChart({ period, height = 240 }: { period: Period; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const reduce = useReducedMotion();
  const data = useMemo(() => buckets(period).map((b) => ({ b, value: Math.round(average(b.days.map((d) => d.steps))) })), [period]);
  const n = data.length;
  const max = Math.max(10000, Math.ceil(Math.max(...data.map((d) => d.value)) / 2000) * 2000);
  const plotW = Math.max(10, width - PAD.l - PAD.r);
  const plotH = height - PAD.t - PAD.b;
  const step = plotW / n;
  const barW = clamp(step * 0.62, 3, 34);
  const y = (v: number) => PAD.t + plotH * (1 - v / max);
  const { active, bind } = useActive(n, (x) => Math.floor((x - PAD.l) / step));
  const goal = GOALS.steps.target;
  const a = active !== null ? data[active] : null;

  return (
    <Frame innerRef={ref} height={height} bind={bind} summary={`Steps over ${period} days, sample data. Average ${number(average(data.map((d) => d.value)))} steps a day against a goal of ${number(goal)}.`} live={a ? `${bucketLabel(a.b)}: ${number(a.value)} steps${period === 90 ? ' a day on average' : ''}` : ''}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <GridLines ticks={[0, max / 2, max]} y={y} width={width} format={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))} />
          <g key={period}>
            {data.map((d, i) => {
              const x = PAD.l + i * step + (step - barW) / 2;
              const h = Math.max(2, plotH * (d.value / max));
              const met = d.value >= goal;
              return (
                <motion.rect
                  key={d.b.from}
                  x={x}
                  width={barW}
                  rx={Math.min(barW / 2, 9)}
                  fill={active === i ? '#0a4a50' : met ? '#17958f' : '#a9dccf'}
                  initial={reduce ? false : { height: 0, y: PAD.t + plotH }}
                  animate={{ height: h, y: PAD.t + plotH - h }}
                  transition={{ duration: reduce ? 0 : 0.7, ease: EASE, delay: reduce ? 0 : Math.min(0.5, i * (0.5 / n)) }}
                  style={{ transition: 'fill .2s' }}
                />
              );
            })}
          </g>
          <line x1={PAD.l} x2={width - PAD.r} y1={y(goal)} y2={y(goal)} stroke="#0a4a50" strokeWidth={1.5} strokeDasharray="3 6" strokeLinecap="round" />
          <text x={width - PAD.r} y={y(goal) - 6} textAnchor="end" {...AXIS} fill="#0a4a50" fontWeight={700}>
            Goal {goal / 1000}k
          </text>
          {data.map((d, i) => {
            const label = tick(period, i, n, d.b);
            return label ? (
              <text key={d.b.from} x={PAD.l + i * step + step / 2} y={height - 6} textAnchor="middle" {...AXIS} fontWeight={active === i ? 700 : 500} fill={active === i ? '#0c2a31' : AXIS.fill}>
                {label}
              </text>
            ) : null;
          })}
        </svg>
      )}
      {a && active !== null && <Tip x={PAD.l + active * step + step / 2} width={width} title={bucketLabel(a.b)} rows={[{ label: period === 90 ? 'Daily average' : 'Steps', value: number(a.value), color: '#8fe3c8' }, { label: 'Goal', value: a.value >= goal ? 'Met' : `${number(goal - a.value)} to go` }]} />}
    </Frame>
  );
}

/* --------------------------------------------------------------------- sleep */
export const STAGES: { id: Stage; label: string; color: string }[] = [
  { id: 'deep', label: 'Deep', color: '#0a4a50' },
  { id: 'light', label: 'Light', color: '#3fa9a1' },
  { id: 'rem', label: 'REM', color: '#8ec9ee' },
  { id: 'awake', label: 'Awake', color: '#f2c1b8' },
];

export function SleepChart({ period, height = 240 }: { period: Period; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const reduce = useReducedMotion();
  const data = useMemo(
    () =>
      buckets(period).map((b) => ({
        b,
        deep: average(b.days.map((d) => d.sleep.deep)),
        light: average(b.days.map((d) => d.sleep.light)),
        rem: average(b.days.map((d) => d.sleep.rem)),
        awake: average(b.days.map((d) => d.sleep.awake)),
      })),
    [period],
  );
  const n = data.length;
  const max = 600; // ten hours
  const plotW = Math.max(10, width - PAD.l - PAD.r);
  const plotH = height - PAD.t - PAD.b;
  const step = plotW / n;
  const barW = clamp(step * 0.62, 3, 34);
  const y = (v: number) => PAD.t + plotH * (1 - v / max);
  const { active, bind } = useActive(n, (x) => Math.floor((x - PAD.l) / step));
  const a = active !== null ? data[active] : null;
  const avg = average(data.map((d) => d.deep + d.light + d.rem));

  return (
    <Frame innerRef={ref} height={height} bind={bind} summary={`Sleep by stage over ${period} days, sample data. Average ${duration(avg)} asleep a night.`} live={a ? `${bucketLabel(a.b)}: ${duration(a.deep + a.light + a.rem)} asleep, ${duration(a.deep)} deep, ${duration(a.rem)} REM` : ''}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <GridLines ticks={[0, 240, 480]} y={y} width={width} format={(v) => `${v / 60}h`} />
          <line x1={PAD.l} x2={width - PAD.r} y1={y(GOALS.sleep.target)} y2={y(GOALS.sleep.target)} stroke="#0a4a50" strokeWidth={1.5} strokeDasharray="3 6" strokeLinecap="round" />
          <g key={period}>
            {data.map((d, i) => {
              const x = PAD.l + i * step + (step - barW) / 2;
              const total = d.deep + d.light + d.rem + d.awake;
              const full = plotH * (total / max);
              let offset = 0;
              return (
                <motion.g key={d.b.from} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: active === null || active === i ? 1 : 0.45, y: 0 }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE, delay: reduce ? 0 : Math.min(0.5, i * (0.5 / n)) }}>
                  <clipPath id={`sleep-${period}-${i}`}>
                    <rect x={x} y={PAD.t + plotH - full} width={barW} height={full} rx={Math.min(barW / 2, 9)} />
                  </clipPath>
                  <g clipPath={`url(#sleep-${period}-${i})`}>
                    {STAGES.map((s) => {
                      const h = plotH * (d[s.id] / max);
                      const rect = <rect key={s.id} x={x} y={PAD.t + plotH - offset - h} width={barW} height={h + 0.5} fill={s.color} />;
                      offset += h;
                      return rect;
                    })}
                  </g>
                </motion.g>
              );
            })}
          </g>
          {data.map((d, i) => {
            const label = tick(period, i, n, d.b);
            return label ? (
              <text key={d.b.from} x={PAD.l + i * step + step / 2} y={height - 6} textAnchor="middle" {...AXIS} fontWeight={active === i ? 700 : 500} fill={active === i ? '#0c2a31' : AXIS.fill}>
                {label}
              </text>
            ) : null;
          })}
        </svg>
      )}
      {a && active !== null && (
        <Tip x={PAD.l + active * step + step / 2} width={width} title={`${bucketLabel(a.b)} · ${duration(a.deep + a.light + a.rem)} asleep`} rows={STAGES.map((s) => ({ label: s.label, value: duration(a[s.id]), color: s.color }))} />
      )}
    </Frame>
  );
}

/** One night as a stepped timeline of stages. */
export function Hypnogram({ day, height = 74 }: { day: DayMetrics; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const segments = useMemo(() => hypnogram(day), [day]);
  const total = segments.reduce((s, x) => s + x.minutes, 0);
  const level: Record<Stage, number> = { awake: 0, rem: 1, light: 2, deep: 3 };
  const row = (height - 8) / 4;
  let x = 0;
  return (
    <div ref={ref} role="img" aria-label={`Last night by stage, sample data: ${duration(sleepTotal(day.sleep))} asleep, of which ${duration(day.sleep.deep)} deep and ${duration(day.sleep.rem)} REM.`} style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          {[0, 1, 2, 3].map((l) => (
            <line key={l} x1={0} x2={width} y1={4 + l * row + row / 2} y2={4 + l * row + row / 2} stroke="#e3eef1" strokeDasharray="2 6" />
          ))}
          {segments.map((s, i) => {
            const w = (s.minutes / total) * width;
            const rect = <rect key={i} x={x + 0.5} y={4 + level[s.stage] * row + 2} width={Math.max(1, w - 1)} height={row - 4} rx={Math.min(5, row / 2)} fill={STAGES.find((st) => st.id === s.stage)!.color} />;
            x += w;
            return rect;
          })}
        </svg>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- heart rate */
export function HeartChart({ period, height = 240 }: { period: Period; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const reduce = useReducedMotion();
  const days = useMemo(() => series(period), [period]);
  const n = days.length;
  const lo = Math.floor((Math.min(...days.map((d) => d.hrMin)) - 2) / 4) * 4;
  const hi = Math.ceil((Math.max(...days.map((d) => d.restingHr)) + 2) / 4) * 4;
  const plotW = Math.max(10, width - PAD.l - PAD.r - 8);
  const plotH = height - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + 4 + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v: number) => PAD.t + plotH * (1 - (v - lo) / (hi - lo));
  const { active, bind } = useActive(n, (px) => Math.round(((px - PAD.l - 4) / plotW) * (n - 1)));
  const rest = days.map((d, i) => [x(i), y(d.restingHr)] as [number, number]);
  const low = days.map((d, i) => [x(i), y(d.hrMin)] as [number, number]);
  const line = smooth(rest);
  const band = `${line} L${low[n - 1][0].toFixed(1)} ${low[n - 1][1].toFixed(1)} ${smooth([...low].reverse()).slice(1).replace(/^[^C]*/, '')} Z`;
  const a = active !== null ? days[active] : null;
  const ticks = [lo, (lo + hi) / 2, hi];
  const labelEvery = period === 7 ? 1 : period === 30 ? 5 : 15;

  return (
    <Frame innerRef={ref} height={height} bind={bind} summary={`Resting heart rate over ${period} days, sample data. Average ${Math.round(average(days.map((d) => d.restingHr)))} beats per minute.`} live={a ? `${dateShort(a.date)}: resting ${a.restingHr} beats per minute, overnight low ${a.hrMin}` : ''}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <defs>
            <linearGradient id={`hr-fill-${period}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cf5244" stopOpacity={0.22} />
              <stop offset="1" stopColor="#cf5244" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <GridLines ticks={ticks} y={y} width={width} format={(v) => String(Math.round(v))} />
          <motion.path key={`b-${period}`} d={band} fill={`url(#hr-fill-${period})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.35 }} />
          <motion.path key={`l-${period}`} d={line} fill="none" stroke="#cf5244" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 1.2, ease: EASE }} />
          <path d={smooth(low)} fill="none" stroke="#cf5244" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="2 5" strokeLinecap="round" />
          {period === 7 && rest.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={active === i ? 0 : 3.5} fill="#fff" stroke="#cf5244" strokeWidth={2} />)}
          {a && active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={PAD.t} y2={PAD.t + plotH} stroke="#0c2a31" strokeOpacity={0.25} strokeDasharray="3 5" />
              <circle cx={x(active)} cy={y(a.restingHr)} r={6} fill="#cf5244" stroke="#fff" strokeWidth={2.5} />
              <circle cx={x(active)} cy={y(a.hrMin)} r={4} fill="#fff" stroke="#cf5244" strokeWidth={2} />
            </g>
          )}
          {days.map((d, i) =>
            (n - 1 - i) % labelEvery === 0 ? (
              <text key={d.date} x={x(i)} y={height - 6} textAnchor={i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle'} {...AXIS} fontWeight={active === i ? 700 : 500}>
                {period === 7 ? weekdayShort(d.date) : `${dayOfMonth(d.date)} ${monthShort(d.date)}`}
              </text>
            ) : null,
          )}
        </svg>
      )}
      {a && active !== null && <Tip x={x(active)} width={width} title={dateShort(a.date)} rows={[{ label: 'Resting', value: `${a.restingHr} bpm`, color: '#f08a7c' }, { label: 'Overnight low', value: `${a.hrMin} bpm` }, { label: 'Peak', value: `${a.hrMax} bpm` }]} />}
    </Frame>
  );
}

/* ---------------------------------------------------------------- sparkline */
export function Sparkline({ values, className = '', color = 'currentColor', fill = true }: { values: number[]; className?: string; color?: string; fill?: boolean }) {
  const [id] = useState(() => `sp-${Math.random().toString(36).slice(2, 8)}`);
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 34 - ((v - min) / span) * 28] as [number, number]);
  const d = smooth(pts);
  return (
    <svg viewBox="0 0 100 38" preserveAspectRatio="none" className={className} aria-hidden>
      {fill && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.3} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${d} L100 38 L0 38 Z`} fill={`url(#${id})`} />
        </>
      )}
      <path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A thin bar split into the night's stages. */
export function StageBar({ sleep, className = 'h-2.5' }: { sleep: DayMetrics['sleep']; className?: string }) {
  const total = sleep.deep + sleep.light + sleep.rem + sleep.awake;
  return (
    <span className={`flex w-full gap-0.5 overflow-hidden rounded-full ${className}`} aria-hidden>
      {STAGES.map((s) => (
        <span key={s.id} style={{ width: `${(sleep[s.id] / total) * 100}%`, background: s.color }} />
      ))}
    </span>
  );
}

/* --------------------------------------------------------- goal completion */
const HEAT = ['#edf5f7', '#cfeee3', '#a2e0cb', '#5fc4ae', '#12807c', '#0a4a50'];

/**
 * How many of the five daily goals were met, day by day. Seven days sit in one row;
 * longer periods become a calendar with weeks as columns. `todayMet` keeps today's square live.
 */
export function GoalCalendar({ period, todayMet }: { period: Period; todayMet: number }) {
  const days = useMemo(() => series(period), [period]);
  const cells = days.map((d, i) => ({ date: d.date, met: i === days.length - 1 ? todayMet : goalsMet(d) }));
  const avg = average(cells.map((c) => c.met));
  const label = `Goals met each day over ${period} days, sample data. On average ${avg.toFixed(1)} of 5 goals a day.`;

  if (period === 7) {
    return (
      <div role="img" aria-label={label} className="grid grid-cols-7 gap-2">
        {cells.map((c, i) => (
          <motion.div key={c.date} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }} className="text-center">
            <span className="grid aspect-square w-full place-items-center rounded-2xl text-sm font-bold" style={{ background: HEAT[c.met], color: c.met >= 4 ? '#fff' : '#0a4a50' }} title={`${dateShort(c.date)}: ${c.met} of 5 goals`}>
              {c.met}
            </span>
            <span className="mt-1.5 block text-xs text-slate">{weekdayShort(c.date)}</span>
          </motion.div>
        ))}
      </div>
    );
  }
  // weeks as columns, Monday first
  const lead = (new Date(`${cells[0].date}T00:00:00Z`).getUTCDay() + 6) % 7;
  const padded: ((typeof cells)[number] | null)[] = [...Array(lead).fill(null), ...cells];
  const weeks = Math.ceil(padded.length / 7);
  return (
    <div role="img" aria-label={label} className="grid grid-flow-col grid-rows-7 gap-1 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
      {Array.from({ length: weeks * 7 }, (_, i) => {
        const c = padded[i];
        return c ? <span key={i} className="aspect-square w-full rounded-[0.3rem] sm:rounded-md" style={{ background: HEAT[c.met], maxWidth: '1.6rem' }} title={`${dateShort(c.date)}: ${c.met} of 5 goals`} /> : <span key={i} />;
      })}
    </div>
  );
}

export function HeatLegend() {
  return (
    <p className="flex items-center gap-1.5 text-xs text-slate" aria-hidden>
      0
      {HEAT.map((c) => (
        <span key={c} className="h-3 w-3 rounded-[0.25rem]" style={{ background: c }} />
      ))}
      5 goals
    </p>
  );
}

/* ----------------------------------------------------------------- wellness */
export function wellnessTrend(period: Period) {
  const now = series(period).map(wellness);
  const before = series(period * 2).slice(0, period).map(wellness);
  return { values: now, average: Math.round(average(now)), previous: Math.round(average(before)) };
}
