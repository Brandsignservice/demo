// Sections A and B: the Monvex experience, and smart money management shown as four working widgets.
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { CountUp, DemoNote, EASE, Switch } from '../components/ui/kit';
import { CATEGORIES, type SpendCategory } from '../data/categories';
import { CURRENT_MONTH, DEMO_TODAY, MONTH_KEYS } from '../data/seed';
import { dayNumber, money, round2, weekday } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { Corners, Reveal, SectionHead } from './parts';

/* ------------------------------------------------------------ A · experience */
export function Experience() {
  const { txns } = useDemo();
  const [frozen, setFrozen] = useState(false);
  const [alerts, setAlerts] = useState(true);
  const facts = [
    { n: txns.length, label: 'simulated transactions to explore' },
    { n: MONTH_KEYS.length, label: 'months of account history' },
    { n: 10, label: 'spending categories, sorted for you' },
    { n: 3, label: 'sample cards to freeze and flip' },
  ];

  return (
    <section id="experience" className="relative bg-mist py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHead index="A" kicker="The Monvex experience" lines={['Money that keeps', 'pace with you.']} accentLine={1} />
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="text-[1.0625rem] leading-relaxed text-fog">
              Monvex starts from one idea: your money should be easy to see, easy to move and hard to lose track of. One calm place where every balance is current, every payment explains itself, and the next good decision is a tap away.
            </p>
          </Reveal>
        </div>

        <div className="mt-[clamp(2.5rem,6vw,4.5rem)] grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {/* clarity */}
          <Reveal className="panel relative flex min-h-[21rem] flex-col p-6 md:p-7">
            <p className="kicker text-jade-ink">Clarity</p>
            <h3 className="title mt-3 text-[1.6rem]">See it as it happens.</h3>
            <p className="mt-2 text-fog">Balances that are never a day behind, and payments named in plain words.</p>
            <div className="mt-auto pt-8">
              <div className="flex items-end gap-1.5" aria-hidden>
                {[38, 62, 46, 78, 56, 92, 70].map((h, i) => (
                  <motion.span key={i} className={`flex-1 rounded-t-lg ${i === 5 ? 'bg-jade' : 'bg-mint'}`} initial={{ height: 6 }} whileInView={{ height: h }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.06 }} />
                ))}
              </div>
              <p className="mt-3 flex items-center gap-2 text-[0.8125rem] text-fog">
                <span className="h-2 w-2 rounded-full bg-jade" style={{ animation: 'pulse-dot 2.4s ease-out infinite' }} /> Updated the moment something changes
              </p>
            </div>
          </Reveal>

          {/* momentum */}
          <Reveal delay={0.08} className="on-dark relative flex min-h-[21rem] flex-col overflow-hidden rounded-3xl bg-forest p-6 text-white md:p-7">
            <p className="kicker text-volt">Momentum</p>
            <h3 className="title mt-3 text-[1.6rem]">Small moves, adding up.</h3>
            <p className="mt-2 text-white/70">Goals, budgets and nudges that turn good intentions into a habit.</p>
            <div className="mt-auto pt-6">
              <div className="relative w-full max-w-[15rem]">
                <svg viewBox="0 0 200 110" className="w-full" fill="none" role="img" aria-label="A gauge filling to seventy-two percent">
                  <path d="M14 100a86 86 0 0 1 172 0" stroke="rgb(255 255 255 / 0.14)" strokeWidth="12" strokeLinecap="round" />
                  <motion.path d="M14 100a86 86 0 0 1 172 0" stroke="#c8f04b" strokeWidth="12" strokeLinecap="round" pathLength={1} initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.72 }} viewport={{ once: true }} transition={{ duration: 1.5, ease: EASE, delay: 0.2 }} />
                </svg>
                <p className="figure absolute inset-x-0 bottom-0 text-center text-[2.1rem] leading-none">
                  <CountUp value={72} format={(n) => `${n.toFixed(0)}%`} />
                </p>
              </div>
              <p className="mt-3 text-[0.8125rem] text-white/65">of the way to a goal, without thinking about it</p>
            </div>
          </Reveal>

          {/* control */}
          <Reveal delay={0.16} className="panel relative flex min-h-[21rem] flex-col p-6 md:col-span-2 md:min-h-0 md:p-7 lg:col-span-1 lg:min-h-[21rem]">
            <p className="kicker text-jade-ink">Control</p>
            <h3 className="title mt-3 text-[1.6rem]">Everything is a switch.</h3>
            <p className="mt-2 text-fog">Freeze a card, quiet an alert, set a limit. No forms, no phone calls.</p>
            <ul className="mt-auto grid gap-2 pt-6 md:grid-cols-2 lg:grid-cols-1">
              <li className="flex items-center justify-between gap-3 rounded-2xl bg-mist px-4 py-3">
                <span className="flex items-center gap-2.5 text-[0.9375rem] font-semibold">
                  <Icon name="snow" className={`h-[1.125rem] w-[1.125rem] ${frozen ? 'text-jade-ink' : 'text-fog'}`} /> {frozen ? 'Card frozen' : 'Freeze card'}
                </span>
                <Switch label="Try it: freeze card" checked={frozen} onChange={setFrozen} />
              </li>
              <li className="flex items-center justify-between gap-3 rounded-2xl bg-mist px-4 py-3">
                <span className="flex items-center gap-2.5 text-[0.9375rem] font-semibold">
                  <Icon name="bell" className={`h-[1.125rem] w-[1.125rem] ${alerts ? 'text-jade-ink' : 'text-fog'}`} /> {alerts ? 'Alerts on' : 'Alerts muted'}
                </span>
                <Switch label="Try it: payment alerts" checked={alerts} onChange={setAlerts} />
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal className="relative mt-5 border border-line bg-paper" delay={0.1}>
          <Corners />
          <dl className="grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
            {facts.map((f, i) => (
              <div key={f.label} className={`p-5 md:p-7 ${i < 2 ? 'border-b border-line lg:border-b-0' : ''} ${i % 2 === 0 ? 'border-r border-line lg:border-r-0' : ''}`}>
                <dd className="figure text-[clamp(2.2rem,4.6vw,3.4rem)] leading-none text-forest">
                  <CountUp value={f.n} format={(n) => n.toFixed(0)} />
                </dd>
                <dt className="mt-2 text-sm leading-snug text-fog">{f.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ B · money management */
const PAYMENTS = [
  { merchant: 'Luma Coffee', amount: 4.8, icon: 'cup' as const },
  { merchant: 'Metroline Transit', amount: 2.9, icon: 'transit' as const },
  { merchant: 'Northfield Market', amount: 62.35, icon: 'cart' as const },
  { merchant: 'Pagebound Books', amount: 18.5, icon: 'ticket' as const },
  { merchant: 'Banh Mi Lane', amount: 12.4, icon: 'cup' as const },
];
const PLANNED: SpendCategory[] = ['groceries', 'dining', 'transport'];

export function Management() {
  const { state, dispatch, txns, summaries, balance } = useDemo();
  const [events, setEvents] = useState<{ id: number; merchant: string; amount: number; icon: (typeof PAYMENTS)[number]['icon'] }[]>([]);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | 'in' | 'out'>('all');
  const [day, setDay] = useState(6);

  const spentHere = round2(events.reduce((sum, e) => sum + e.amount, 0));
  const pay = () => setEvents((list) => [{ id: list.length + 1, ...PAYMENTS[list.length % PAYMENTS.length] }, ...list]);

  const sample = useMemo(() => txns.filter((t) => t.category !== 'savings').slice(0, 9), [txns]);
  const found = sample.filter((t) => (type === 'all' || (type === 'in' ? t.amount > 0 : t.amount < 0)) && `${t.merchant} ${CATEGORIES[t.category].label}`.toLowerCase().includes(query.trim().toLowerCase()));

  // the last seven days of spending, straight from the demo data
  const week = useMemo(() => {
    const today = dayNumber(DEMO_TODAY);
    return Array.from({ length: 7 }, (_, i) => {
      const n = today - 6 + i;
      const items = txns.filter((t) => dayNumber(t.date) === n && t.amount < 0 && t.category !== 'savings');
      const total = round2(items.reduce((sum, t) => sum - t.amount, 0));
      const top = [...items].sort((a, b) => a.amount - b.amount)[0];
      return { date: items[0]?.date ?? '', label: i === 6 ? 'Today' : '', n, total, top, count: items.length };
    }).map((d, i, all) => ({ ...d, name: i === 6 ? 'Today' : weekday(new Date(d.n * 86_400_000).toISOString().slice(0, 10)), max: Math.max(...all.map((x) => x.total), 1) }));
  }, [txns]);
  const picked = week[day];

  const month = summaries[CURRENT_MONTH];
  const plannedLeft = round2(PLANNED.reduce((sum, c) => sum + state.budgets[c] - month.byCategory[c], 0));

  return (
    <section id="manage" className="relative bg-paper py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <SectionHead index="B" kicker="Smart money management" lines={['Four everyday jobs,', 'done properly.']} accentLine={1}>
          <p>Not screenshots. Each panel below is a working piece of the product, running on the same simulated account as the dashboard.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,6vw,4.5rem)] grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
          {/* 1 · balance tracking */}
          <Reveal className="on-dark relative flex flex-col overflow-hidden rounded-3xl bg-forest p-6 text-white md:p-8 lg:col-span-7">
            <span className="ledger pointer-events-none absolute inset-0 opacity-60 [--cell:4rem] [mask-image:radial-gradient(100%_100%_at_100%_0%,#000,transparent_70%)]" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="kicker text-volt">01 · Real-time balance tracking</p>
                <h3 className="title mt-3 max-w-md text-[clamp(1.5rem,2.6vw,2rem)]">Your balance moves the instant your money does.</h3>
              </div>
              <button type="button" onClick={pay} className="btn btn-volt btn-sm">
                <Icon name="bolt" className="h-4 w-4" /> Simulate a payment
              </button>
            </div>
            <div className="relative mt-auto grid gap-6 pt-10 sm:grid-cols-[1fr_15rem] sm:items-end">
              <div>
                <p className="text-sm text-white/65">Everyday account</p>
                <p className="figure mt-1 text-[clamp(2.4rem,6vw,4rem)] leading-none" data-testid="preview-balance">
                  <CountUp value={round2(balance - spentHere)} />
                </p>
                <p className="mt-3 text-sm text-white/65" aria-live="polite">
                  {events.length === 0 ? 'Press the button to watch it react.' : `${events.length} test ${events.length === 1 ? 'payment' : 'payments'} · ${money(spentHere)} out`}
                  {events.length > 0 && (
                    <button type="button" onClick={() => setEvents([])} className="ml-3 font-semibold text-volt underline-offset-4 hover:underline">
                      Reset
                    </button>
                  )}
                </p>
              </div>
              <ul className="relative grid h-[9.75rem] content-start gap-2 overflow-hidden">
                <AnimatePresence initial={false}>
                  {events.slice(0, 3).map((e) => (
                    <motion.li key={e.id} layout initial={{ opacity: 0, y: -18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.08] px-3.5 py-2.5 text-sm">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-white/10">
                          <Icon name={e.icon} className="h-4 w-4" />
                        </span>
                        <span className="truncate">{e.merchant}</span>
                      </span>
                      <span className="nums flex-none font-semibold">{money(-e.amount, { sign: true })}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {events.length === 0 && <li className="absolute inset-0 grid place-items-center rounded-2xl border border-dashed border-white/20 text-sm text-white/50">Payments appear here</li>}
              </ul>
            </div>
            <div className="relative mt-6">
              <DemoNote dark>A preview that stays on this page. It does not change the dashboard.</DemoNote>
            </div>
          </Reveal>

          {/* 2 · transactions */}
          <Reveal delay={0.08} className="panel flex flex-col p-6 md:p-8 lg:col-span-5">
            <p className="kicker text-jade-ink">02 · Transaction management</p>
            <h3 className="title mt-3 text-[clamp(1.5rem,2.6vw,2rem)]">Find any payment in a few keystrokes.</h3>
            <div className="relative mt-6">
              <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fog" />
              <input type="search" aria-label="Search the sample transactions" placeholder="Try “coffee” or “dining”" className="field !pl-10" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="mt-3 flex gap-2" role="group" aria-label="Show">
              {(['all', 'in', 'out'] as const).map((t) => (
                <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className="chip">
                  {t === 'all' ? 'All' : t === 'in' ? 'Money in' : 'Money out'}
                </button>
              ))}
            </div>
            <ul className="relative mt-4 grid h-[15.75rem] content-start gap-1 overflow-hidden" aria-live="polite">
              <AnimatePresence initial={false} mode="popLayout">
                {found.slice(0, 4).map((t) => (
                  <motion.li key={t.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }} className="flex items-center justify-between gap-3 rounded-2xl px-2 py-2 text-[0.9375rem]">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-mist text-ink">
                        <Icon name={CATEGORIES[t.category].icon} className="h-[1.05rem] w-[1.05rem]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{t.merchant}</span>
                        <span className="block truncate text-[0.8125rem] text-fog">{CATEGORIES[t.category].label}</span>
                      </span>
                    </span>
                    <span className={`nums flex-none font-semibold ${t.amount > 0 ? 'text-jade-ink' : ''}`}>{money(t.amount, { sign: true })}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {found.length === 0 && <li className="absolute inset-0 grid place-items-center rounded-2xl bg-mist px-4 text-center text-sm text-fog">No match in this sample. The dashboard searches all {txns.length}.</li>}
            </ul>
            <Link to="/dashboard/transactions" className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-jade-ink underline-offset-4 hover:underline min-h-8">
              Search every transaction <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </Reveal>

          {/* 3 · insights */}
          <Reveal className="panel flex flex-col p-6 md:p-8 lg:col-span-5">
            <p className="kicker text-jade-ink">03 · Spending insights</p>
            <h3 className="title mt-3 text-[clamp(1.5rem,2.6vw,2rem)]">A week of spending, at a glance.</h3>
            <div className="mt-7 flex h-36 items-end gap-2" role="group" aria-label="Spending on each of the last seven days">
              {week.map((d, i) => (
                <button key={d.n} type="button" onClick={() => setDay(i)} onMouseEnter={() => setDay(i)} onFocus={() => setDay(i)} aria-pressed={day === i} aria-label={`${d.name}: ${money(d.total)} spent`} className="group flex h-full flex-1 flex-col justify-end gap-2 rounded-xl">
                  <motion.span className={`block w-full rounded-t-xl transition-colors ${day === i ? 'bg-jade' : 'bg-mint group-hover:bg-jade/60'}`} initial={{ height: '4%' }} whileInView={{ height: `${Math.max(4, (d.total / d.max) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: i * 0.05 }} />
                  <span className={`text-center text-xs ${day === i ? 'font-semibold text-ink' : 'text-fog'}`}>{d.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-mist px-4 py-3.5" aria-live="polite">
              <p className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-fog">{picked.name === 'Today' ? 'Today so far' : picked.name}</span>
                <span className="figure text-xl">{money(picked.total)}</span>
              </p>
              <p className="mt-1 text-[0.8125rem] text-fog">{picked.count === 0 ? 'Nothing spent. A quiet day.' : `${picked.count} ${picked.count === 1 ? 'payment' : 'payments'}, the largest at ${picked.top!.merchant} (${money(-picked.top!.amount)}).`}</p>
            </div>
          </Reveal>

          {/* 4 · budgets */}
          <Reveal delay={0.08} className="panel flex flex-col p-6 md:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="kicker text-jade-ink">04 · Budget planning</p>
                <h3 className="title mt-3 max-w-md text-[clamp(1.5rem,2.6vw,2rem)]">Give every dollar a plan, then adjust as life happens.</h3>
              </div>
              <p className="rounded-2xl bg-mist px-4 py-2.5 text-right">
                <span className="block text-xs text-fog">Left in these three</span>
                <span className={`figure text-xl ${plannedLeft < 0 ? 'text-coral' : ''}`} data-testid="planned-left">
                  {money(plannedLeft, { whole: true })}
                </span>
              </p>
            </div>
            <ul className="mt-7 grid gap-5">
              {PLANNED.map((c) => {
                const spent = month.byCategory[c];
                const budget = state.budgets[c];
                const over = spent > budget;
                return (
                  <li key={c}>
                    <div className="flex items-baseline justify-between gap-3">
                      <label htmlFor={`plan-${c}`} className="flex items-center gap-2 text-[0.9375rem] font-semibold">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORIES[c].color }} /> {CATEGORIES[c].label}
                      </label>
                      <span className="text-sm text-fog">
                        <span className={`nums font-semibold ${over ? 'text-coral' : 'text-ink'}`}>{money(spent, { whole: true })}</span> spent of <span className="nums font-semibold text-ink">{money(budget, { whole: true })}</span>
                      </span>
                    </div>
                    <input id={`plan-${c}`} type="range" className="range mt-1" min={0} max={1000} step={10} value={Math.min(1000, budget)} onChange={(e) => dispatch({ type: 'budget', category: c, amount: Number(e.target.value) })} style={{ ['--fill' as string]: `${Math.min(100, budget / 10)}%`, ['--on' as string]: over ? 'var(--color-coral)' : 'var(--color-jade)' }} aria-valuetext={`${money(budget, { whole: true })} a month`} />
                  </li>
                );
              })}
            </ul>
            <div className="mt-auto pt-6">
              <DemoNote>These sliders set the real demo budgets. Open Analytics in the dashboard to see them applied.</DemoNote>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
