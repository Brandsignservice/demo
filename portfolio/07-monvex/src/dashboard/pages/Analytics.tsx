import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ActivityChart, CashflowChart, CategoryDonut } from '../../components/charts/Charts';
import { Icon } from '../../components/ui/Icon';
import { CountUp, Money, Segmented } from '../../components/ui/kit';
import { CATEGORIES, SPEND_CATEGORIES, type SpendCategory } from '../../data/categories';
import { CURRENT_MONTH, MONTH_KEYS } from '../../data/seed';
import { change, elapsedDays, incomeThrough, rankedCategories, spentThrough, suggestedBudgets, topMerchants } from '../../data/selectors';
import { addMonths, dayLabel, daysInMonth, money, monthName, monthShort, pct, round2 } from '../../lib/format';
import { budgetTotal, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { useDash } from '../ui';
import { Card, CardHead, CategoryMark, Delta, MonthSwitcher, Page, rise } from '../widgets';

function BudgetRow({ category, spent, budget, onChange }: { category: SpendCategory; spent: number; budget: number; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const used = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 999 : 0;
  const c = CATEGORIES[category];
  const commit = () => {
    if (text === null) return;
    const n = Number(text.replace(/[$,\s]/g, ''));
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0) onChange(Math.min(20000, Math.round(n)));
    setText(null);
  };
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1.5 py-3">
      <CategoryMark category={category} size="sm" />
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <span className="truncate text-[0.9375rem] font-semibold">{c.label}</span>
          <span className="flex-none text-[0.8125rem] text-fog">
            <Money value={spent} whole className="font-semibold text-ink" /> spent
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-label={`${c.label} budget used`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(100, used))}>
          <div className={`h-full rounded-full transition-[width,background-color] duration-700 ease-[var(--ease-out-quint)] ${used > 100 ? 'bg-coral' : used > 85 ? 'bg-amber' : 'bg-jade'}`} style={{ width: `${Math.min(100, used)}%` }} />
        </div>
        <p className={`mt-1 text-xs ${used > 100 ? 'font-semibold text-coral' : 'text-fog'}`}>{budget === 0 ? 'No budget set' : used > 100 ? `${money(spent - budget, { whole: true })} over` : `${money(budget - spent, { whole: true })} left · ${Math.round(used)}% used`}</p>
      </div>
      <div className="relative w-[5.75rem] flex-none">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-fog">$</span>
        <input
          inputMode="numeric"
          aria-label={`${c.label} monthly budget in dollars`}
          className="field nums !min-h-10 !rounded-xl !pl-6 !pr-2 text-right text-sm font-semibold"
          value={text ?? String(budget)}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            if (e.key === 'Escape') setText(null);
          }}
        />
      </div>
    </li>
  );
}

export default function Analytics() {
  const { state, dispatch, txns, summaries } = useDemo();
  const { month, setMonth } = useDash();
  const toast = useToast();
  const [mode, setMode] = useState<'pace' | 'daily'>('pace');
  const [slice, setSlice] = useState<string | null>(null);

  const s = summaries[month];
  const prevKey = addMonths(month, -1);
  const prev = summaries[prevKey];
  const day = elapsedDays(month);
  const partial = month === CURRENT_MONTH;
  const prevDay = Math.min(day, prev ? daysInMonth(prevKey) : day);
  const prevIncome = prev ? incomeThrough(txns, prevKey, prevDay) : 0;
  const prevSpend = prev ? spentThrough(txns, prevKey, prevDay) : 0;
  const prevNet = round2(prevIncome - prevSpend);
  const rate = s.income > 0 ? (s.net / s.income) * 100 : 0;
  const prevRate = prevIncome > 0 ? (prevNet / prevIncome) * 100 : null;
  const versus = prev ? (partial ? `vs 1–${prevDay} ${monthShort(prevKey)}` : `vs ${monthName(prevKey)}`) : 'first month of data';

  const ranked = useMemo(() => rankedCategories(s), [s]);
  const slices = useMemo(() => ranked.map((c) => ({ id: c.id as string, label: c.label, amount: c.amount, color: c.color })), [ranked]);
  const merchants = useMemo(() => topMerchants(txns, month), [txns, month]);
  const hovered = slices.find((x) => x.id === slice);
  const totalBudget = budgetTotal(state.budgets);

  const facts = useMemo(() => {
    const spends = txns.filter((t) => t.date.slice(0, 7) === month && t.amount < 0 && t.category !== 'savings');
    const biggest = spends.reduce<(typeof spends)[number] | null>((m, t) => (!m || t.amount < m.amount ? t : m), null);
    let busiest = 0;
    s.daily.forEach((v, i) => {
      if (v > s.daily[busiest]) busiest = i;
    });
    return { count: spends.length, biggest, busiest: `${month}-${String(busiest + 1).padStart(2, '0')}`, busiestAmount: s.daily[busiest] ?? 0, average: day > 0 ? round2(s.spending / day) : 0 };
  }, [txns, month, s, day]);

  const kpis = [
    { id: 'income', label: 'Income', value: s.income, format: (n: number) => money(n), delta: change(s.income, prevIncome), invert: false },
    { id: 'spending', label: 'Spending', value: s.spending, format: (n: number) => money(n), delta: change(s.spending, prevSpend), invert: true },
    { id: 'net', label: 'Net', value: s.net, format: (n: number) => money(n, { sign: true }), delta: prevNet > 0 ? change(s.net, prevNet) : null, invert: false },
  ];

  return (
    <Page>
      <motion.div variants={rise} className="flex flex-wrap items-center justify-between gap-3 xl:col-span-12">
        <MonthSwitcher month={month} onChange={setMonth} pills />
        <p className="text-sm text-fog">
          {partial ? `${monthName(month)} so far · day ${day} of ${daysInMonth(month)}` : `${monthName(month)} · full month`}
        </p>
      </motion.div>

      <div className="grid min-w-0 grid-cols-2 gap-4 md:gap-5 xl:col-span-12 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.id}>
            <p className="text-sm text-fog">{k.label}</p>
            <p className={`figure mt-1 truncate text-[1.5rem] leading-tight md:text-[1.75rem] ${k.id === 'net' ? (s.net >= 0 ? 'text-jade-ink' : 'text-coral') : ''}`} data-testid={`an-${k.id}`}>
              <CountUp value={k.value} format={k.format} sensitive />
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Delta value={k.delta} invert={k.invert} />
              <span className="text-xs text-fog">{versus}</span>
            </div>
          </Card>
        ))}
        <Card>
          <p className="text-sm text-fog">Savings rate</p>
          <p className="figure mt-1 text-[1.5rem] leading-tight md:text-[1.75rem]" data-testid="an-rate">
            <CountUp value={rate} format={(n) => pct(n, 1)} />
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`tag ${prevRate === null ? 'tag-flat' : rate >= prevRate ? 'tag-up' : 'tag-down'}`}>{prevRate === null ? 'No comparison' : `${rate >= prevRate ? '+' : '−'}${Math.abs(rate - prevRate).toFixed(1)} pts`}</span>
            <span className="text-xs text-fog">of income kept</span>
          </div>
        </Card>
      </div>

      <Card className="xl:col-span-7" label="Income versus spending by month">
        <CardHead title="Income vs spending" hint="Select a bar to switch month.">
          <div className="flex items-center gap-4 text-[0.8125rem] text-fog">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-jade" /> Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-pine" /> Spending
            </span>
          </div>
        </CardHead>
        <div className="h-[16rem] md:h-[18rem]">
          <CashflowChart summaries={summaries} months={MONTH_KEYS} selected={month} onSelect={setMonth} />
        </div>
      </Card>

      <Card className="xl:col-span-5" label="Spending activity">
        <CardHead title="Spending activity" hint={mode === 'pace' ? `Running total against ${prev ? monthName(prevKey) : 'last month'} (dashed).` : 'What left the account each day.'}>
          <Segmented label="Chart view" size="sm" value={mode} onChange={setMode} options={[{ value: 'pace', label: 'Pace' }, { value: 'daily', label: 'Daily' }]} />
        </CardHead>
        <div className="h-[16rem] md:h-[18rem]">
          <ActivityChart current={s} previous={prev} elapsed={day} mode={mode} />
        </div>
      </Card>

      <Card className="xl:col-span-5" label="Category breakdown">
        <CardHead title="Category breakdown" hint={`${ranked.length} categories in ${monthName(month)}`} />
        {slices.length === 0 ? (
          <p className="py-10 text-center text-sm text-fog">No spending recorded for this month.</p>
        ) : (
          <>
            <div className="mx-auto h-44 w-44">
              <CategoryDonut slices={slices} active={slice} onActive={setSlice}>
                <div>
                  <p className="text-xs text-fog">{hovered ? hovered.label : 'Total spent'}</p>
                  <p className="figure text-xl leading-tight">
                    <Money value={hovered ? hovered.amount : s.spending} whole />
                  </p>
                </div>
              </CategoryDonut>
            </div>
            <ul className="mt-5 grid gap-0.5">
              {ranked.map((c) => (
                <li key={c.id} onMouseEnter={() => setSlice(c.id)} onMouseLeave={() => setSlice(null)} className={`grid grid-cols-[auto_1fr_auto_2.75rem] items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors ${slice === c.id ? 'bg-mist' : ''}`}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                  <span className="truncate">{c.label}</span>
                  <Money value={c.amount} className="font-semibold" />
                  <span className="nums text-right text-xs text-fog">{c.share.toFixed(0)}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Card className="xl:col-span-7" label="Budgets">
        <CardHead title="Budgets" hint="Set a monthly amount for each category, or let Monvex suggest them from your habits.">
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'budgets', budgets: suggestedBudgets(summaries) });
              toast('Budgets rebalanced from your last three months');
            }}
            className="btn btn-line btn-sm"
          >
            <Icon name="spark" className="h-4 w-4" /> Auto-balance
          </button>
        </CardHead>
        <div className="rounded-2xl bg-mist px-4 py-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
            <span className="text-fog">
              Total budget <span className="nums font-semibold text-ink" data-testid="budget-total">{money(totalBudget, { whole: true })}</span>
            </span>
            <span className={s.spending > totalBudget ? 'font-semibold text-coral' : 'text-fog'}>
              {s.spending > totalBudget ? `${money(s.spending - totalBudget, { whole: true })} over` : `${money(totalBudget - s.spending, { whole: true })} left`} in {monthName(month)}
            </span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-quint)] ${s.spending > totalBudget ? 'bg-coral' : 'bg-forest'}`} style={{ width: `${totalBudget > 0 ? Math.min(100, (s.spending / totalBudget) * 100) : 0}%` }} />
          </div>
        </div>
        <ul className="mt-2 divide-y divide-line">
          {SPEND_CATEGORIES.map((c) => (
            <BudgetRow key={c} category={c} spent={s.byCategory[c]} budget={state.budgets[c]} onChange={(n) => dispatch({ type: 'budget', category: c, amount: n })} />
          ))}
        </ul>
        <p className="mt-3 text-[0.8125rem] text-fog">Auto-balance uses a simple rule: the average of the last three full months, rounded up to the next $10.</p>
      </Card>

      <Card className="xl:col-span-6" label="Top merchants">
        <CardHead title="Where you spent most" hint={monthName(month)} />
        {merchants.length === 0 ? (
          <p className="py-8 text-center text-sm text-fog">Nothing to show yet.</p>
        ) : (
          <ol className="grid gap-3">
            {merchants.map((m, i) => (
              <li key={m.merchant} className="grid grid-cols-[1.5rem_auto_1fr_auto] items-center gap-3">
                <span className="nums text-sm font-semibold text-fog">{i + 1}</span>
                <CategoryMark category={m.category} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-[0.9375rem] font-semibold">{m.merchant}</span>
                  <span className="block text-xs text-fog">
                    {m.count} {m.count === 1 ? 'payment' : 'payments'} · {CATEGORIES[m.category].label}
                  </span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-ink/10">
                    <span className="block h-full rounded-full bg-jade" style={{ width: `${(m.amount / merchants[0].amount) * 100}%` }} />
                  </span>
                </span>
                <Money value={m.amount} className="text-[0.9375rem] font-semibold" />
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card className="xl:col-span-6" label="Month at a glance">
        <CardHead title="Month at a glance" hint={partial ? 'Figures so far this month.' : undefined} />
        <dl className="grid grid-cols-2 gap-3">
          {[
            { k: 'Payments made', v: <span className="nums">{facts.count}</span>, sub: 'excluding transfers' },
            { k: 'Average per day', v: <Money value={facts.average} />, sub: `over ${day} days` },
            { k: 'Biggest payment', v: facts.biggest ? <Money value={-facts.biggest.amount} /> : '—', sub: facts.biggest?.merchant ?? '' },
            { k: 'Busiest day', v: facts.busiestAmount > 0 ? <Money value={facts.busiestAmount} /> : '—', sub: facts.busiestAmount > 0 ? dayLabel(facts.busiest) : '' },
          ].map((f) => (
            <div key={f.k} className="rounded-2xl bg-mist p-4">
              <dt className="text-[0.8125rem] text-fog">{f.k}</dt>
              <dd className="figure mt-1 text-[1.35rem] leading-tight">{f.v}</dd>
              <p className="mt-1 truncate text-xs text-fog">{f.sub}</p>
            </div>
          ))}
        </dl>
      </Card>
    </Page>
  );
}
