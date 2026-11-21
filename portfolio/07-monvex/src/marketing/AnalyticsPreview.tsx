// Section D: a working slice of the dashboard, on the same simulated data. Loaded on demand because it brings the chart library.
import { useMemo, useState } from 'react';
import { goalIcon } from '../components/bank/GoalDialogs';
import { CashflowChart, CategoryDonut } from '../components/charts/Charts';
import { Sparkline } from '../components/charts/Sparkline';
import { Icon, type IconName } from '../components/ui/Icon';
import { CountUp } from '../components/ui/kit';
import { Mark } from '../components/ui/Logo';
import { CATEGORIES } from '../data/categories';
import { CURRENT_MONTH, MONTH_KEYS } from '../data/seed';
import { balanceSeries, goalProgress, rankedCategories } from '../data/selectors';
import { money, monthName, monthShort } from '../lib/format';
import { useDemo } from '../store/demo';

const RAIL: IconName[] = ['grid', 'list', 'card', 'chart', 'target', 'sliders'];

export default function AnalyticsPreview() {
  const { state, txns, summaries, balance } = useDemo();
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [slice, setSlice] = useState<string | null>(null);
  const s = summaries[month];
  const series = useMemo(() => balanceSeries(txns, 30), [txns]);
  const ranked = useMemo(() => rankedCategories(s), [s]);
  const slices = useMemo(() => {
    const top = ranked.slice(0, 4).map((c) => ({ id: c.id as string, label: c.label, amount: c.amount, color: c.color }));
    const rest = ranked.slice(4).reduce((sum, c) => sum + c.amount, 0);
    return rest > 0 ? [...top, { id: 'other', label: 'Everything else', amount: Math.round(rest * 100) / 100, color: '#c3cdbd' }] : top;
  }, [ranked]);
  const recent = useMemo(() => txns.filter((t) => t.date.slice(0, 7) === month).slice(0, 4), [txns, month]);
  const hovered = slices.find((x) => x.id === slice);

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-mist shadow-[0_50px_120px_-60px_rgb(4_19_14/0.55)] md:rounded-[2.25rem]">
      {/* window bar */}
      <div className="flex items-center gap-3 border-b border-line bg-paper px-4 py-3 md:px-5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        </span>
        <span className="mx-auto flex min-w-0 items-center gap-2 rounded-full bg-mist px-4 py-1 font-[family-name:var(--font-mono)] text-xs text-fog">
          <Icon name="lock" className="h-3 w-3 flex-none" /> <span className="truncate">monvex.example/dashboard · demo</span>
        </span>
        <span className="tag tag-volt flex-none">Live preview</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[4.25rem_1fr]">
        <div className="hidden flex-col items-center gap-2 bg-night py-5 md:flex" aria-hidden>
          <Mark className="mb-4 h-9 w-9" />
          {RAIL.map((icon, i) => (
            <span key={icon} className={`grid h-10 w-10 place-items-center rounded-xl ${i === 3 ? 'bg-white/10 text-volt' : 'text-white/45'}`}>
              <Icon name={icon} />
            </span>
          ))}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 p-3 md:gap-4 md:p-5 lg:grid-cols-12">
          {/* balance overview */}
          <div className="on-dark relative min-w-0 overflow-hidden rounded-3xl bg-forest p-5 text-white lg:col-span-4">
            <p className="text-sm text-white/70">Balance overview</p>
            <p className="figure mt-2 text-[clamp(1.75rem,3vw,2.3rem)] leading-none">
              <CountUp value={balance} />
            </p>
            <Sparkline series={series} className="mt-4 h-12 w-full" stroke="#c8f04b" />
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white/[0.08] px-3 py-2.5">
                <dt className="text-xs text-white/60">In · {monthShort(month)}</dt>
                <dd className="nums mt-0.5 font-semibold text-volt">{money(s.income, { whole: true })}</dd>
              </div>
              <div className="rounded-2xl bg-white/[0.08] px-3 py-2.5">
                <dt className="text-xs text-white/60">Out · {monthShort(month)}</dt>
                <dd className="nums mt-0.5 font-semibold">{money(s.spending, { whole: true })}</dd>
              </div>
            </dl>
          </div>

          {/* income vs spending */}
          <div className="panel min-w-0 p-4 md:p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="title text-[1.0625rem]">Income vs spending</h3>
                <p className="text-[0.8125rem] text-fog">
                  {monthName(month)}: kept <span className="nums font-semibold text-jade-ink">{money(s.net, { sign: true, whole: true })}</span>
                </p>
              </div>
              <div className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 no-scrollbar" role="radiogroup" aria-label="Month shown in the preview">
                {MONTH_KEYS.map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={k === month} onClick={() => setMonth(k)} className={`min-h-9 flex-none rounded-full px-3 text-[0.8125rem] font-semibold transition-colors ${k === month ? 'bg-forest text-white' : 'text-fog hover:bg-mist hover:text-ink'}`}>
                    {monthShort(k)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 h-[13rem]">
              <CashflowChart summaries={summaries} months={MONTH_KEYS} selected={month} onSelect={setMonth} />
            </div>
          </div>

          {/* categories */}
          <div className="panel min-w-0 p-4 md:p-5 lg:col-span-4">
            <h3 className="title text-[1.0625rem]">Category breakdown</h3>
            <div className="mt-3 grid grid-cols-[7.5rem_1fr] items-center gap-4">
              <div className="h-[7.5rem] w-[7.5rem]">
                <CategoryDonut slices={slices} active={slice} onActive={setSlice}>
                  <div>
                    <p className="text-[0.625rem] text-fog">{hovered ? hovered.label.split(' ')[0] : 'Spent'}</p>
                    <p className="figure text-[0.9375rem] leading-tight">{money(hovered ? hovered.amount : s.spending, { whole: true })}</p>
                  </div>
                </CategoryDonut>
              </div>
              <ul className="grid min-w-0 gap-1 text-[0.8125rem]">
                {slices.map((x) => (
                  <li key={x.id} onMouseEnter={() => setSlice(x.id)} onMouseLeave={() => setSlice(null)} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="h-2 w-2 flex-none rounded-full" style={{ background: x.color }} />
                      <span className="truncate">{x.label}</span>
                    </span>
                    <span className="nums flex-none font-semibold">{money(x.amount, { whole: true })}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* recent */}
          <div className="panel min-w-0 p-4 md:p-5 lg:col-span-4">
            <h3 className="title text-[1.0625rem]">Recent transactions</h3>
            <ul className="mt-2 grid gap-0.5">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-1.5 text-[0.875rem]">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-xl bg-mist">
                      <Icon name={CATEGORIES[t.category].icon} className="h-4 w-4" />
                    </span>
                    <span className="truncate font-medium">{t.merchant}</span>
                  </span>
                  <span className={`nums flex-none font-semibold ${t.amount > 0 ? 'text-jade-ink' : ''}`}>{money(t.amount, { sign: true })}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* savings */}
          <div className="panel min-w-0 p-4 md:p-5 lg:col-span-4">
            <h3 className="title text-[1.0625rem]">Savings progress</h3>
            {state.goals.length === 0 ? (
              <p className="mt-4 text-sm text-fog">No goals yet. Create one in the section below.</p>
            ) : (
              <ul className="mt-3 grid gap-3.5">
                {state.goals.slice(0, 3).map((g) => (
                  <li key={g.id}>
                    <div className="flex items-center justify-between gap-3 text-[0.875rem]">
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon name={goalIcon(g.icon)} className="h-4 w-4 flex-none text-jade-ink" />
                        <span className="truncate font-medium">{g.name}</span>
                      </span>
                      <span className="nums flex-none font-semibold">{goalProgress(g).toFixed(0)}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
                      <div className="h-full rounded-full bg-jade transition-[width] duration-700 ease-[var(--ease-out-quint)]" style={{ width: `${goalProgress(g)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
