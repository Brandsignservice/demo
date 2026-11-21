// Chart wrappers around Recharts, styled once so every chart in the product looks related.
import { memo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthSummary } from '../../data/selectors';
import { money, monthLabel, monthShort } from '../../lib/format';

const AXIS = { fontSize: 12, fill: '#58685f', fontFamily: 'var(--font-sans)' } as const;
const GRID = '#e4eae0';
const k = (v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `$${v}`);

function Tip({ title, rows }: { title: string; rows: { label: string; value: string; color: string }[] }) {
  return (
    <div className="rounded-2xl bg-night px-3.5 py-3 text-white shadow-[0_18px_40px_-16px_rgb(4_19_14/0.7)]">
      <p className="mb-1.5 text-xs font-semibold text-white/70">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center justify-between gap-6 text-[0.8125rem]">
          <span className="flex items-center gap-2 text-white/80">
            <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
            {r.label}
          </span>
          <span className="nums font-semibold">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ----------------------------------------------------- income vs spending */
interface CashflowProps {
  summaries: Record<string, MonthSummary>;
  months: string[];
  selected: string;
  onSelect?: (key: string) => void;
}

export const CashflowChart = memo(function CashflowChart({ summaries, months, selected, onSelect }: CashflowProps) {
  const reduce = useReducedMotion();
  const data = months.map((key) => ({ key, label: monthShort(key), income: summaries[key].income, spending: summaries[key].spending }));
  return (
    <div className="h-full w-full" role="img" aria-label={`Income and spending by month. ${data.map((d) => `${d.label}: income ${money(d.income)}, spending ${money(d.spending)}`).join('; ')}.`}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={120}>
        <BarChart data={data} barGap={3} barCategoryGap="26%" margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS} dy={6} />
          <YAxis tickLine={false} axisLine={false} tick={AXIS} tickFormatter={k} width={40} />
          <Tooltip
            cursor={{ fill: 'rgb(11 31 23 / 0.045)', radius: 12 }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <Tip
                  title={monthLabel(payload[0].payload.key)}
                  rows={[
                    { label: 'Income', value: money(payload[0].payload.income), color: '#2fd596' },
                    { label: 'Spending', value: money(payload[0].payload.spending), color: '#9fb5a8' },
                    { label: 'Net', value: money(payload[0].payload.income - payload[0].payload.spending, { sign: true }), color: '#c8f04b' },
                  ]}
                />
              ) : null
            }
          />
          <Bar dataKey="income" radius={[7, 7, 2, 2]} isAnimationActive={!reduce} animationDuration={700} onClick={(d) => onSelect?.((d as unknown as { payload: { key: string } }).payload.key)} className={onSelect ? 'cursor-pointer' : ''}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.key === selected ? '#10a672' : '#bfe6d3'} style={{ transition: 'fill .3s' }} />
            ))}
          </Bar>
          <Bar dataKey="spending" radius={[7, 7, 2, 2]} isAnimationActive={!reduce} animationDuration={700} onClick={(d) => onSelect?.((d as unknown as { payload: { key: string } }).payload.key)} className={onSelect ? 'cursor-pointer' : ''}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.key === selected ? '#0d3a2a' : '#cdd7c8'} style={{ transition: 'fill .3s' }} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

/* ------------------------------------------------- spending through a month */
interface ActivityProps {
  current: MonthSummary;
  previous?: MonthSummary;
  /** how many days of the current month have happened */
  elapsed: number;
  mode: 'pace' | 'daily';
}

export const ActivityChart = memo(function ActivityChart({ current, previous, elapsed, mode }: ActivityProps) {
  const reduce = useReducedMotion();
  const days = Math.max(current.daily.length, previous?.daily.length ?? 0);
  let a = 0;
  let b = 0;
  const data = Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    a += current.daily[i] ?? 0;
    b += previous?.daily[i] ?? 0;
    return {
      day,
      current: day <= elapsed && i < current.daily.length ? Math.round(a * 100) / 100 : null,
      previous: previous && i < previous.daily.length ? Math.round(b * 100) / 100 : null,
      daily: day <= elapsed ? (current.daily[i] ?? 0) : null,
    };
  });
  const title = (day: number) => `${day} ${monthShort(current.key)}`;
  const label = `Spending through ${monthLabel(current.key)}: ${money(current.spending)} over ${elapsed} days${previous ? `, against ${money(previous.spending)} in ${monthLabel(previous.key)}` : ''}.`;

  return (
    <div className="h-full w-full" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={120}>
        {mode === 'pace' ? (
          <AreaChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <defs>
              <linearGradient id="pace-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#10a672" stopOpacity={0.32} />
                <stop offset="1" stopColor="#10a672" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={AXIS} dy={6} interval="preserveStartEnd" minTickGap={28} />
            <YAxis tickLine={false} axisLine={false} tick={AXIS} tickFormatter={k} width={40} />
            <Tooltip
              cursor={{ stroke: '#0b1f17', strokeOpacity: 0.25, strokeDasharray: '3 4' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as (typeof data)[number];
                const rows = [];
                if (p.current !== null) rows.push({ label: monthShort(current.key), value: money(p.current), color: '#2fd596' });
                if (previous && p.previous !== null) rows.push({ label: monthShort(previous.key), value: money(p.previous), color: '#9fb5a8' });
                return <Tip title={`By ${title(p.day)}`} rows={rows} />;
              }}
            />
            {previous && <Line type="monotone" dataKey="previous" stroke="#9fb0a6" strokeWidth={2} strokeDasharray="5 6" dot={false} activeDot={false} isAnimationActive={!reduce} animationDuration={800} />}
            <Area type="monotone" dataKey="current" stroke="#0a7a52" strokeWidth={2.5} fill="url(#pace-fill)" dot={false} activeDot={{ r: 5, fill: '#c8f04b', stroke: '#0b1f17', strokeWidth: 2 }} isAnimationActive={!reduce} animationDuration={800} connectNulls={false} />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }} barCategoryGap="22%" accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={AXIS} dy={6} interval="preserveStartEnd" minTickGap={28} />
            <YAxis tickLine={false} axisLine={false} tick={AXIS} tickFormatter={k} width={40} />
            <Tooltip
              cursor={{ fill: 'rgb(11 31 23 / 0.045)', radius: 6 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as (typeof data)[number];
                return p.daily === null ? null : <Tip title={title(p.day)} rows={[{ label: 'Spent', value: money(p.daily), color: '#2fd596' }]} />;
              }}
            />
            <Bar dataKey="daily" fill="#10a672" radius={[4, 4, 1, 1]} isAnimationActive={!reduce} animationDuration={700} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
});

/* ------------------------------------------------------ category breakdown */
export interface Slice {
  id: string;
  label: string;
  amount: number;
  color: string;
}

export const CategoryDonut = memo(function CategoryDonut({ slices, active, onActive, children }: { slices: Slice[]; active: string | null; onActive: (id: string | null) => void; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const total = slices.reduce((s, x) => s + x.amount, 0);
  return (
    <div className="relative h-full w-full" role="img" aria-label={`Spending by category. ${slices.map((s) => `${s.label} ${money(s.amount)}`).join(', ')}. Total ${money(total)}.`}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={120}>
        <PieChart accessibilityLayer={false}>
          <Pie data={slices} dataKey="amount" nameKey="label" innerRadius="66%" outerRadius="100%" paddingAngle={slices.length > 1 ? 2.5 : 0} cornerRadius={6} startAngle={90} endAngle={-270} stroke="none" isAnimationActive={!reduce} animationDuration={800} onMouseEnter={(_, i) => onActive(slices[i]?.id ?? null)} onMouseLeave={() => onActive(null)}>
            {slices.map((s) => (
              <Cell key={s.id} fill={s.color} fillOpacity={active && active !== s.id ? 0.28 : 1} style={{ transition: 'fill-opacity .25s', outline: 'none' }} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
});
