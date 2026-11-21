// The five health visualisations with one shared time-period switch. Used on the website and in the portal.
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GOALS, GOAL_IDS, PERIODS, WELLNESS_WEIGHTS, average, dayMetrics, goalShares, goalsMet, series, sleepTotal, wellnessParts, type Period } from '../../data/health';
import { TODAY } from '../../lib/clock';
import { duration, number } from '../../lib/format';
import { todayProgress, useDemo } from '../../store/demo';
import { GoalList, GoalRing } from '../care/Goals';
import { Icon } from '../ui/Icon';
import { CountUp, DemoNote, EASE, Ring, Segmented } from '../ui/kit';
import { ActivityChart, GoalCalendar, HeartChart, HeatLegend, Hypnogram, STAGES, SleepChart, Sparkline, wellnessTrend } from './charts';

function Delta({ now, before, unit = '', invert = false, digits = 0 }: { now: number; before: number; unit?: string; invert?: boolean; digits?: number }) {
  const diff = now - before;
  const flat = Math.abs(diff) < (digits ? 0.05 : 0.5);
  const good = invert ? diff < 0 : diff > 0;
  return (
    <span className={`tag ${flat ? 'tag-plain' : good ? 'tag-mint' : 'tag-amber'}`}>
      {!flat && <Icon name={diff > 0 ? 'arrowUpRight' : 'arrowRight'} className={`h-3 w-3 ${diff > 0 ? '' : 'rotate-45'}`} strokeWidth={2.4} />}
      {flat ? 'Steady' : `${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(digits)}${unit}`}
    </span>
  );
}

const PART_LABELS: { id: keyof typeof WELLNESS_WEIGHTS; label: string }[] = [
  { id: 'activity', label: 'Activity' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'hydration', label: 'Hydration' },
  { id: 'mindfulness', label: 'Mindfulness' },
];

export function AnalyticsBoard({ initial = 7 }: { initial?: Period }) {
  const { state } = useDemo();
  const [period, setPeriod] = useState<Period>(initial);
  const days = useMemo(() => series(period), [period]);
  const before = useMemo(() => series(period * 2).slice(0, period), [period]);
  const trend = useMemo(() => wellnessTrend(period), [period]);
  const parts = useMemo(() => {
    const all = days.map(wellnessParts);
    return Object.fromEntries(PART_LABELS.map((p) => [p.id, average(all.map((x) => x[p.id]))])) as Record<keyof typeof WELLNESS_WEIGHTS, number>;
  }, [days]);

  const steps = average(days.map((d) => d.steps));
  const sleep = average(days.map((d) => sleepTotal(d.sleep)));
  const hr = average(days.map((d) => d.restingHr));
  const progress = todayProgress(state);
  const todayMet = Object.values(progress).filter((p) => p.done).length;
  // how often each goal was reached: sample history for earlier days, live progress for today
  const byGoal = GOAL_IDS.map((id) => ({ id, label: GOALS[id].label, days: days.slice(0, -1).filter((d) => goalShares(d)[id] >= 1).length + (progress[id].done ? 1 : 0) }));
  const met = [...days.slice(0, -1).map(goalsMet), todayMet];
  const fullDays = met.filter((m) => m >= 4).length;
  const long = PERIODS.find((p) => p.value === period)!.long;
  const lastNight = dayMetrics(TODAY);

  return (
    <div data-testid="analytics" data-period={period}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Segmented label="Time period" value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p.value, label: p.label }))} tone="white" />
        <DemoNote>Demonstration data, not medical measurements or clinical assessments.</DemoNote>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
        {/* wellness progress */}
        <section aria-label="Wellness progress" className="card p-5 md:p-6 lg:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="title text-[1.2rem]">Wellness progress</h3>
              <p className="text-[0.8125rem] text-slate">A demo index of four everyday habits</p>
            </div>
            <Delta now={trend.average} before={trend.previous} unit=" pts" />
          </div>
          <div className="mt-5 flex items-center gap-5">
            <Ring value={trend.average} size={132} stroke={13} label={`Wellness index ${trend.average} of 100 over ${long}`}>
              <span>
                <span className="figure block text-[2.4rem] leading-none" data-testid="wellness-index">
                  <CountUp value={trend.average} />
                </span>
                <span className="text-xs text-slate">of 100</span>
              </span>
            </Ring>
            <div className="min-w-0 flex-1">
              <Sparkline values={trend.values} className="h-14 w-full text-lagoon" color="#17958f" />
              <p className="mt-1 text-xs text-slate">Daily index, {long}</p>
            </div>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-3">
            {PART_LABELS.map((p, i) => (
              <li key={p.id}>
                <div className="flex justify-between text-[0.8125rem]">
                  <span className="font-semibold">{p.label}</span>
                  <span className="nums text-slate">{Math.round(parts[p.id] * 100)}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-frost">
                  <motion.div className="h-full rounded-full" style={{ background: ['#17958f', '#0a4a50', '#8ec9ee', '#8fe3c8'][i] }} initial={false} animate={{ width: `${parts[p.id] * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* weekly activity */}
        <section aria-label="Activity" className="card p-5 md:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="title text-[1.2rem]">{period === 7 ? 'Weekly activity' : 'Activity'}</h3>
              <p className="text-[0.8125rem] text-slate">{period === 90 ? 'Average daily steps, week by week' : 'Steps each day'}</p>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-right">
                <span className="figure block text-[1.6rem] leading-none" data-testid="avg-steps">
                  <CountUp value={steps} />
                </span>
                <span className="text-xs text-slate">steps a day</span>
              </p>
              <Delta now={steps} before={average(before.map((d) => d.steps))} />
            </div>
          </div>
          <div className="mt-4">
            <ActivityChart period={period} height={268} />
          </div>
        </section>

        {/* sleep */}
        <section aria-label="Sleep tracking" className="card p-5 md:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="title text-[1.2rem]">Sleep tracking</h3>
              <p className="text-[0.8125rem] text-slate">Time in each stage, against a {duration(GOALS.sleep.target)} goal</p>
            </div>
            <p className="text-right">
              <span className="figure block text-[1.6rem] leading-none" data-testid="avg-sleep">
                {duration(sleep)}
              </span>
              <span className="text-xs text-slate">a night on average</span>
            </p>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate">
            {STAGES.map((s) => (
              <li key={s.id} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /> {s.label}
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <SleepChart period={period} height={210} />
          </div>
          <div className="mt-4 rounded-2xl bg-ice p-3.5">
            <p className="mb-2 flex items-baseline justify-between text-[0.8125rem]">
              <span className="font-semibold">Last night</span>
              <span className="text-slate">{duration(sleepTotal(lastNight.sleep))} asleep</span>
            </p>
            <Hypnogram day={lastNight} />
          </div>
        </section>

        {/* heart rate */}
        <section aria-label="Heart rate trends" className="card flex flex-col p-5 md:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="title text-[1.2rem]">Heart rate trends</h3>
              <p className="text-[0.8125rem] text-slate">Resting rate, with the overnight low dotted beneath</p>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-right">
                <span className="figure block text-[1.6rem] leading-none" data-testid="avg-hr">
                  <CountUp value={hr} /> <span className="text-sm font-semibold text-slate">bpm</span>
                </span>
                <span className="text-xs text-slate">resting average</span>
              </p>
              <Delta now={hr} before={average(before.map((d) => d.restingHr))} unit=" bpm" invert digits={1} />
            </div>
          </div>
          <div className="mt-4 flex-1">
            <HeartChart period={period} height={260} />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2.5 text-center">
            {[
              { k: 'Lowest', v: Math.min(...days.map((d) => d.hrMin)) },
              { k: 'Resting', v: Math.round(hr) },
              { k: 'Highest', v: Math.max(...days.map((d) => d.hrMax)) },
            ].map((x) => (
              <div key={x.k} className="rounded-2xl bg-ice px-2 py-3">
                <dd className="figure text-xl leading-none">{x.v}</dd>
                <dt className="mt-1 text-xs text-slate">{x.k} · bpm</dt>
              </div>
            ))}
          </dl>
        </section>

        {/* goals */}
        <section aria-label="Health goal completion" className="card p-5 md:p-6 lg:col-span-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="title text-[1.2rem]">Today’s goals</h3>
                  <p className="text-[0.8125rem] text-slate">Press + to log progress and watch everything update</p>
                </div>
                <GoalRing size={76} />
              </div>
              <div className="mt-4">
                <GoalList />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="title text-[1.2rem]">Goal completion</h3>
                  <p className="text-[0.8125rem] text-slate">How many of the five goals were met each day</p>
                </div>
                <HeatLegend />
              </div>
              <div className={`mt-5 flex gap-x-8 gap-y-6 ${period === 30 ? 'flex-col sm:flex-row sm:items-center' : 'flex-col'}`}>
                <div className={`w-full flex-none ${period === 90 ? 'max-w-[24rem]' : period === 30 ? 'max-w-[11rem]' : ''}`}>
                  <GoalCalendar period={period} todayMet={todayMet} />
                </div>
                <ul className="grid grid-cols-1 min-w-0 flex-1 gap-2.5" data-testid="goals-by-goal" aria-label="Days each goal was reached">
                  {byGoal.map((g) => (
                    <li key={g.id} data-goal={g.id} className="grid grid-cols-[minmax(0,6.5rem)_1fr_auto] items-center gap-3 text-[0.8125rem]">
                      <span className="truncate font-semibold">{g.label}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-frost">
                        <motion.span className="block h-full rounded-full bg-lagoon" initial={false} animate={{ width: `${(g.days / period) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />
                      </span>
                      <span className="nums whitespace-nowrap text-slate">
                        <span className="font-semibold text-ink">{g.days}</span> of {period} days
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <dl className="mt-auto grid grid-cols-3 gap-2.5 pt-6 text-center">
                <div className="rounded-2xl bg-ice px-2 py-3">
                  <dd className="figure text-xl leading-none" data-testid="goals-average">
                    {average(met).toFixed(1)}
                  </dd>
                  <dt className="mt-1 text-xs text-slate">goals a day</dt>
                </div>
                <div className="rounded-2xl bg-ice px-2 py-3">
                  <dd className="figure text-xl leading-none" data-testid="goals-full-days">
                    {fullDays}
                  </dd>
                  <dt className="mt-1 text-xs text-slate">days with 4+ met</dt>
                </div>
                <div className="rounded-2xl bg-ice px-2 py-3">
                  <dd className="figure text-xl leading-none">{number((fullDays / period) * 100)}%</dd>
                  <dt className="mt-1 text-xs text-slate">of {period} days</dt>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
