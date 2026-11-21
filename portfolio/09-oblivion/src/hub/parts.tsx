// Small pieces the hub pages share, and the two SVG charts on the statistics page.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SNAP } from '../components/ui/kit';
import { clamp, dateShort, number } from '../lib/format';

export function Panel({ title, children, action, className = '', testid }: { title?: string; children: ReactNode; action?: ReactNode; className?: string; testid?: string }) {
  return (
    <section className={`cut bg-panel p-5 [--c:18px] sm:p-6 ${className}`} aria-label={title} data-testid={testid}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="title text-[1.4rem]">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Tile({ k, v, sub, accent }: { k: string; v: ReactNode; sub?: string; accent?: string }) {
  return (
    <div className="relative bg-panel p-4 shadow-[inset_0_0_0_1px_var(--color-line)]" data-testid="tile">
      <span className="absolute left-0 top-0 h-full w-0.5" style={{ background: accent ?? 'var(--color-line-2)' }} aria-hidden />
      <dt className="label text-mist">{k}</dt>
      <dd className="figure mt-2 text-[clamp(1.8rem,3.4vw,2.5rem)]">{v}</dd>
      {sub && <p className="mt-1 text-xs text-mist">{sub}</p>}
    </div>
  );
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    setWidth(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Ranking points match by match. Hover it, or focus it and use the arrow keys, to read each point. */
export function PointsChart({ data, height = 260 }: { data: { date: string; points: number }[]; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const pad = { l: 46, r: 12, t: 16, b: 26 };
  const n = data.length;
  const values = data.map((d) => d.points);
  const lo = Math.floor((Math.min(...values) - 20) / 50) * 50;
  const hi = Math.ceil((Math.max(...values) + 20) / 50) * 50;
  const w = Math.max(10, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (n > 1 ? (i / (n - 1)) * w : w / 2);
  const y = (v: number) => pad.t + h * (1 - (v - lo) / (hi - lo || 1));
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.points).toFixed(1)}`).join(' ');
  const ticks = [lo, lo + (hi - lo) / 2, hi];
  const a = active !== null ? data[active] : null;
  const first = data[0]?.points ?? 0;
  const last = data[n - 1]?.points ?? 0;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setActive(clamp(Math.round(((e.clientX - r.left - pad.l) / w) * (n - 1)), 0, n - 1));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? n - 1;
    if (e.key === 'ArrowLeft') setActive(clamp(active === null ? n - 1 : from - 1, 0, n - 1));
    else if (e.key === 'ArrowRight') setActive(clamp(active === null ? n - 1 : from + 1, 0, n - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={ref} role="group" tabIndex={0} aria-label={`Ranking points over ${n} matches, sample data: from ${number(first)} to ${number(last)}. Use the arrow keys to read each match.`} className="relative w-full touch-pan-y outline-offset-4" style={{ height }} onPointerMove={onMove} onPointerLeave={() => setActive(null)} onKeyDown={onKey} onBlur={() => setActive(null)} data-testid="points-chart" data-count={n}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <defs>
            <linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8b47ff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#8b47ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke="#2b2739" strokeWidth={1} strokeDasharray="2 5" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#aca7c0" fontFamily="var(--font-mono)">
                {number(t)}
              </text>
            </g>
          ))}
          <motion.path key={`a-${n}`} d={`${line} L${x(n - 1)} ${pad.t + h} L${x(0)} ${pad.t + h}Z`} fill="url(#pc-fill)" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
          <motion.path key={`l-${n}`} d={line} fill="none" stroke="#b79aff" strokeWidth={2.5} strokeLinejoin="miter" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 1.1, ease: SNAP }} />
          {data.map((d, i) => (
            <rect key={i} x={x(i) - 2.5} y={y(d.points) - 2.5} width={5} height={5} fill={active === i ? '#b4ff39' : '#07060b'} stroke={active === i ? '#b4ff39' : '#b79aff'} strokeWidth={1.5} transform={`rotate(45 ${x(i)} ${y(d.points)})`} />
          ))}
          {a && active !== null && <line x1={x(active)} x2={x(active)} y1={pad.t} y2={pad.t + h} stroke="#b4ff39" strokeWidth={1} strokeDasharray="3 4" />}
          <text x={pad.l} y={height - 6} fontSize={11} fill="#aca7c0" fontFamily="var(--font-mono)">
            {data[0] ? dateShort(data[0].date) : ''}
          </text>
          <text x={width - pad.r} y={height - 6} textAnchor="end" fontSize={11} fill="#aca7c0" fontFamily="var(--font-mono)">
            {data[n - 1] ? dateShort(data[n - 1].date) : ''}
          </text>
        </svg>
      )}
      {a && active !== null && (
        <div className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 bg-bone px-3 py-2 text-void" style={{ left: clamp(x(active), 70, Math.max(70, width - 70)) }}>
          <p className="label">
            Match {active + 1} · {dateShort(a.date)}
          </p>
          <p className="figure text-xl">{number(a.points)} pts</p>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {a && active !== null ? `Match ${active + 1}, ${dateShort(a.date)}: ${number(a.points)} points` : ''}
      </span>
    </div>
  );
}

/** A six-axis skill profile. */
export function Radar({ skills, size = 280 }: { skills: { label: string; value: number }[]; size?: number }) {
  const reduce = useReducedMotion();
  const c = size / 2;
  const r = size * 0.345;
  const n = skills.length;
  const pt = (i: number, v: number) => {
    const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(ang) * r * v, c + Math.sin(ang) * r * v] as const;
  };
  const ring = (v: number) => skills.map((_, i) => pt(i, v).join(',')).join(' ');
  const shape = skills.map((s, i) => pt(i, s.value / 100).join(',')).join(' ');
  return (
    <svg viewBox={`-40 0 ${size + 80} ${size}`} className="mx-auto h-auto w-full max-w-[25.5rem]" role="img" aria-label={`Skill profile, sample data: ${skills.map((s) => `${s.label} ${s.value}`).join(', ')}`} data-testid="radar">
      {[0.25, 0.5, 0.75, 1].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="#2b2739" strokeWidth={1} />
      ))}
      {skills.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#2b2739" strokeWidth={1} />;
      })}
      <motion.polygon points={shape} fill="#8b47ff" fillOpacity={0.3} stroke="#b4ff39" strokeWidth={2} strokeLinejoin="miter" initial={reduce ? false : { scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: SNAP }} style={{ transformOrigin: `${c}px ${c}px` }} />
      {skills.map((s, i) => {
        const [x, y] = pt(i, 1.26);
        return (
          <text key={s.label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={12} fill="#aca7c0" fontFamily="var(--font-mono)" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            <tspan x={x} dy="-0.5em">
              {s.label}
            </tspan>
            <tspan x={x} dy="1.25em" fill="#f3f1fa" fontWeight={700}>
              {s.value}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}
