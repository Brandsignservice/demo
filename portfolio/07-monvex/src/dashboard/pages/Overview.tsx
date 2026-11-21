import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BankCard } from '../../components/bank/BankCard';
import { goalIcon } from '../../components/bank/GoalDialogs';
import { CashflowChart, CategoryDonut } from '../../components/charts/Charts';
import { Sparkline } from '../../components/charts/Sparkline';
import { Icon } from '../../components/ui/Icon';
import { CountUp, Money, Switch } from '../../components/ui/kit';
import { CURRENT_MONTH, MONTH_KEYS } from '../../data/seed';
import { balanceSeries, cardSpend, change, elapsedDays, goalProgress, incomeThrough, insights, rankedCategories, spentThrough } from '../../data/selectors';
import { addMonths, daysInMonth, money, monthName, monthShort } from '../../lib/format';
import { Link, dashPath } from '../../lib/router';
import { useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { useDash } from '../ui';
import { Card, CardHead, Delta, InsightCard, MonthSwitcher, Page, TxnRow, rise } from '../widgets';

export default function Overview() {
  const { state, dispatch, txns, summaries, balance, saved } = useDemo();
  const { month, setMonth, setOpenTxn, setGoalDialog } = useDash();
  const toast = useToast();
  const [slice, setSlice] = useState<string | null>(null);

  const s = summaries[month];
  const prevKey = addMonths(month, -1);
  const prev = summaries[prevKey];
  const day = elapsedDays(month);
  const partial = month === CURRENT_MONTH;
  // compare like with like: the same number of days of the month before
  const prevDay = Math.min(day, prev ? daysInMonth(prevKey) : day);
  const prevIncome = prev ? incomeThrough(txns, prevKey, prevDay) : 0;
  const prevSpend = prev ? spentThrough(txns, prevKey, prevDay) : 0;
  const versus = prev ? (partial ? `vs 1–${prevDay} ${monthShort(prevKey)}` : `vs ${monthName(prevKey)}`) : '';

  const series = useMemo(() => balanceSeries(txns, 30), [txns]);
  const ranked = useMemo(() => rankedCategories(s), [s]);
  const slices = useMemo(() => {
    const top = ranked.slice(0, 5).map((c) => ({ id: c.id as string, label: c.label, amount: c.amount, color: c.color }));
    const rest = ranked.slice(5).reduce((sum, c) => sum + c.amount, 0);
    return rest > 0 ? [...top, { id: 'other', label: 'Everything else', amount: Math.round(rest * 100) / 100, color: '#c3cdbd' }] : top;
  }, [ranked]);
  const tips = useMemo(() => insights(txns, summaries, state.budgets, state.goals, month), [txns, summaries, state.budgets, state.goals, month]);
  const recent = txns.slice(0, 6);
  const targets = state.goals.reduce((sum, g) => sum + g.target, 0);
  const onyx = state.cards.onyx;
  const onyxSpent = useMemo(() => cardSpend(txns, 'onyx', CURRENT_MONTH), [txns]);
  const first = state.profile.name.split(/\s+/)[0];
  const hovered = slices.find((x) => x.id === slice);

  return (
    <Page>
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-3 xl:col-span-12">
        <div>
          <p className="title text-[1.6rem] md:text-[1.9rem]">Good afternoon, {first}.</p>
          <p className="mt-1 text-fog">Here is where your simulated money stands today.</p>
        </div>
        <MonthSwitcher month={month} onChange={setMonth} />
      </motion.div>

      {/* balance */}
      <motion.section variants={rise} aria-label="Account balance" className="on-dark relative min-w-0 overflow-hidden rounded-3xl bg-forest p-5 text-white md:p-6 xl:col-span-5">
        <span className="ledger pointer-events-none absolute inset-0 opacity-60 [--cell:3.5rem] [mask-image:radial-gradient(120%_100%_at_100%_0%,#000,transparent_70%)]" />
        <span className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgb(200_240_75/0.28),transparent_68%)]" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-white/75">
              <Icon name="wallet" className="h-4 w-4" /> Everyday account
            </p>
            <span className="tag bg-white/10 text-white/85">Simulated</span>
          </div>
          <p className="figure mt-4 text-[clamp(2.3rem,5vw,3.25rem)] leading-none" data-testid="balance">
            <CountUp value={balance} sensitive />
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/75">
            <span className="tag tag-volt">
              <Money value={summaries[CURRENT_MONTH].net} sign whole /> this month
            </span>
            <span>
              With savings: <Money value={balance + saved} className="font-semibold text-white" />
            </span>
          </div>
          <div className="mt-5 flex items-end gap-4">
            <Sparkline series={series} className="h-16 min-w-0 flex-1 text-volt" stroke="#c8f04b" />
            <p className="flex-none pb-1 text-right text-xs text-white/60">
              Last 30 days
              <span className="mt-0.5 block text-sm font-semibold text-white">
                <Money value={series[series.length - 1] - series[0]} sign whole />
              </span>
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => setGoalDialog({ mode: 'fund', direction: 'add' })} className="btn btn-volt btn-sm">
              <Icon name="plus" className="h-4 w-4" /> Move to a goal
            </button>
            <Link to={dashPath('transactions')} className="btn btn-ghost-dark btn-sm">
              See activity
            </Link>
          </div>
        </div>
      </motion.section>

      {/* month figures */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 md:gap-5 xl:col-span-7">
        {[
          { label: partial ? 'Income this month' : `Income in ${monthName(month)}`, value: s.income, delta: change(s.income, prevIncome), invert: false, icon: 'arrowDown' as const, tone: 'bg-jade/15 text-jade-ink', id: 'income' },
          { label: partial ? 'Spent this month' : `Spent in ${monthName(month)}`, value: s.spending, delta: change(s.spending, prevSpend), invert: true, icon: 'arrowUp' as const, tone: 'bg-ink/[0.07] text-ink', id: 'spending' },
        ].map((k) => (
          <Card key={k.id} className="flex flex-col">
            <span className={`grid h-10 w-10 place-items-center rounded-2xl ${k.tone}`}>
              <Icon name={k.icon} />
            </span>
            <p className="mt-4 text-sm text-fog">{k.label}</p>
            <p className="figure mt-1 text-[1.75rem] leading-tight" data-testid={`kpi-${k.id}`}>
              <CountUp value={k.value} sensitive />
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
              <Delta value={k.delta} invert={k.invert} />
              <span className="text-xs text-fog">{versus}</span>
            </div>
          </Card>
        ))}
        <Card className="flex flex-col">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-volt text-night">
            <Icon name="target" />
          </span>
          <p className="mt-4 text-sm text-fog">Saved in goals</p>
          <p className="figure mt-1 text-[1.75rem] leading-tight" data-testid="kpi-saved">
            <CountUp value={saved} sensitive />
          </p>
          <div className="mt-auto pt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-jade transition-[width] duration-700 ease-[var(--ease-out-quint)]" style={{ width: `${targets > 0 ? Math.min(100, (saved / targets) * 100) : 0}%` }} />
            </div>
            <p className="mt-2 text-xs text-fog">
              {targets > 0 ? `${Math.min(100, (saved / targets) * 100).toFixed(0)}% of ${money(targets, { whole: true })} across ${state.goals.length} ${state.goals.length === 1 ? 'goal' : 'goals'}` : 'No goals yet'}
            </p>
          </div>
        </Card>
      </div>

      {/* cash flow */}
      <Card className="flex flex-col xl:col-span-8" label="Income versus spending">
        <CardHead title="Income vs spending" hint="Six months of simulated activity. Select a month to focus the page on it.">
          <div className="flex items-center gap-4 text-[0.8125rem] text-fog">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-jade" /> Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-pine" /> Spending
            </span>
          </div>
        </CardHead>
        <div className="min-h-[15.5rem] flex-1 md:min-h-[17rem]">
          <CashflowChart summaries={summaries} months={MONTH_KEYS} selected={month} onSelect={setMonth} />
        </div>
      </Card>

      {/* categories */}
      <Card className="xl:col-span-4" label="Spending by category">
        <CardHead title="Where it went" hint={monthName(month)} />
        {slices.length === 0 ? (
          <p className="py-10 text-center text-sm text-fog">No spending recorded for this month.</p>
        ) : (
          <div className="grid grid-cols-1 items-center gap-5 xs:grid-cols-[9.5rem_1fr] xl:grid-cols-1 2xl:grid-cols-[10rem_1fr]">
            <div className="mx-auto h-[9.5rem] w-[9.5rem] 2xl:h-40 2xl:w-40">
              <CategoryDonut slices={slices} active={slice} onActive={setSlice}>
                <div>
                  <p className="text-[0.6875rem] text-fog">{hovered ? hovered.label : 'Total'}</p>
                  <p className="figure text-lg leading-tight">
                    <Money value={hovered ? hovered.amount : s.spending} whole />
                  </p>
                </div>
              </CategoryDonut>
            </div>
            <ul className="grid min-w-0 gap-0.5">
              {slices.map((x) => (
                <li key={x.id} onMouseEnter={() => setSlice(x.id)} onMouseLeave={() => setSlice(null)} className={`flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors ${slice === x.id ? 'bg-mist' : ''}`}>
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: x.color }} />
                    <span className="truncate">{x.label}</span>
                  </span>
                  <span className="flex flex-none items-baseline gap-2">
                    <Money value={x.amount} whole className="font-semibold" />
                    <span className="nums w-9 text-right text-xs text-fog">{s.spending > 0 ? ((x.amount / s.spending) * 100).toFixed(0) : 0}%</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* recent */}
      <Card className="xl:col-span-5" label="Recent transactions">
        <CardHead title="Recent activity">
          <Link to={dashPath('transactions')} className="inline-flex min-h-8 items-center text-sm font-semibold text-jade-ink underline-offset-4 hover:underline">
            See all
          </Link>
        </CardHead>
        <ul className="-mx-2.5 grid">
          {recent.map((t) => (
            <TxnRow key={t.id} txn={t} onOpen={setOpenTxn} showDate />
          ))}
        </ul>
      </Card>

      {/* goals */}
      <Card className="flex flex-col xl:col-span-4" label="Savings goals">
        <CardHead title="Savings goals">
          <button type="button" onClick={() => setGoalDialog({ mode: 'create' })} className="flex items-center gap-1 text-sm font-semibold text-jade-ink underline-offset-4 hover:underline min-h-8">
            <Icon name="plus" className="h-4 w-4" /> New
          </button>
        </CardHead>
        {state.goals.length === 0 ? (
          <div className="grid place-items-center gap-3 py-8 text-center">
            <p className="text-sm text-fog">No goals yet. Give your savings somewhere to go.</p>
            <button type="button" onClick={() => setGoalDialog({ mode: 'create' })} className="btn btn-forest btn-sm">
              Create a goal
            </button>
          </div>
        ) : (
          <ul className="grid gap-4">
            {state.goals.slice(0, 4).map((g) => (
              <li key={g.id}>
                <Link to={dashPath('goals')} className="group block rounded-xl">
                  <span className="flex items-center gap-3">
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl bg-mint text-pine">
                      <Icon name={goalIcon(g.icon)} className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[0.9375rem] font-semibold group-hover:underline">{g.name}</span>
                        <span className="nums flex-none text-sm font-semibold">{goalProgress(g).toFixed(0)}%</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink/10">
                        <span className="block h-full rounded-full bg-jade transition-[width] duration-700 ease-[var(--ease-out-quint)]" style={{ width: `${goalProgress(g)}%` }} />
                      </span>
                      <span className="mt-1.5 block text-xs text-fog">
                        <Money value={g.saved} whole /> of {money(g.target, { whole: true })}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {state.goals.length > 0 && (
          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
            <p className="text-[0.8125rem] text-fog">
              <Money value={saved} whole className="font-semibold text-ink" /> saved in total
            </p>
            <button type="button" onClick={() => setGoalDialog({ mode: 'fund', direction: 'add' })} className="btn btn-line btn-sm">
              Move money
            </button>
          </div>
        )}
      </Card>

      {/* card */}
      <Card className="xl:col-span-3" label="Your card">
        <CardHead title="Onyx card">
          <Link to={dashPath('cards')} className="inline-flex min-h-8 items-center text-sm font-semibold text-jade-ink underline-offset-4 hover:underline">
            Manage
          </Link>
        </CardHead>
        <div className="mx-auto max-w-[19rem]">
          <BankCard id="onyx" holder={state.profile.name} frozen={onyx.frozen} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-mist px-3.5 py-3">
          <span className="flex items-center gap-2.5 text-sm font-semibold">
            <Icon name="snow" className={`h-[1.125rem] w-[1.125rem] ${onyx.frozen ? 'text-jade-ink' : 'text-fog'}`} />
            {onyx.frozen ? 'Card is frozen' : 'Freeze card'}
          </span>
          <Switch
            label="Freeze Onyx card"
            checked={onyx.frozen}
            onChange={(v) => {
              dispatch({ type: 'card', id: 'onyx', patch: { frozen: v }, notice: { title: v ? 'Onyx card frozen' : 'Onyx card unfrozen', body: v ? 'New payments will be declined until you unfreeze it.' : 'Your card is ready to use again.' } });
              toast(v ? 'Onyx card frozen' : 'Onyx card unfrozen');
            }}
          />
        </div>
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-3 text-[0.8125rem] text-fog">
            <span>Spent this month</span>
            <span>
              <Money value={onyxSpent} whole className="font-semibold text-ink" /> of {money(onyx.limit, { whole: true })}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-quint)] ${onyxSpent > onyx.limit ? 'bg-coral' : 'bg-jade'}`} style={{ width: `${Math.min(100, onyx.limit > 0 ? (onyxSpent / onyx.limit) * 100 : 0)}%` }} />
          </div>
        </div>
      </Card>

      {/* insights */}
      <motion.div variants={rise} className="flex items-baseline justify-between gap-3 pt-2 xl:col-span-12">
        <h2 className="title text-[1.125rem]">Worth knowing</h2>
        <p className="text-[0.8125rem] text-fog">Rule-based observations from the demo data</p>
      </motion.div>
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:col-span-12 xl:grid-cols-4">
        {tips.map((t) => (
          <InsightCard key={t.id} insight={t} />
        ))}
      </div>
    </Page>
  );
}
