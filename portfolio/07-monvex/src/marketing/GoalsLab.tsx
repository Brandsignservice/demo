// Section E: create a savings goal and feed it, right on the landing page. It writes to the same store as the dashboard.
import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FundDialog, GoalFields, goalIcon, parseAmount, validateGoal, type GoalDraft, type GoalErrors } from '../components/bank/GoalDialogs';
import { Icon } from '../components/ui/Icon';
import { DemoNote, EASE, ProgressRing } from '../components/ui/kit';
import { goalProgress, goalRemaining, monthlyNeeded } from '../data/selectors';
import { money, monthLabel } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { Reveal, SectionHead } from './parts';

const EMPTY: GoalDraft = { name: '', target: '', saved: '', due: '', icon: 'plane' };

export function GoalsLab() {
  const { state, dispatch, balance } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [draft, setDraft] = useState<GoalDraft>(EMPTY);
  const [errors, setErrors] = useState<GoalErrors>({});
  const [tried, setTried] = useState(false);
  const [fund, setFund] = useState<{ id: string; direction: 'add' | 'withdraw' } | null>(null);

  const set = (patch: Partial<GoalDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (tried) setErrors(validateGoal(next, true));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validateGoal(draft, true);
    setErrors(found);
    const first = (['name', 'target', 'saved'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    dispatch({ type: 'goal/create', name: draft.name.trim(), target: parseAmount(draft.target), saved: draft.saved.trim() ? parseAmount(draft.saved) : 0, due: draft.due || undefined, icon: draft.icon });
    toast(`Goal created: ${draft.name.trim()}`);
    setDraft(EMPTY);
    setErrors({});
    setTried(false);
  };
  const quick = (id: string, amount: number, name: string) => {
    if (amount > balance) {
      toast(`Only ${money(balance)} is available in the simulated account`, 'info');
      return;
    }
    dispatch({ type: 'goal/fund', id, amount });
    toast(`${money(amount)} moved to ${name}`);
  };

  // newest first, so a goal made a moment ago is the one in view
  const goals = [...state.goals].reverse().slice(0, 4);

  return (
    <section id="goals" className="relative bg-paper py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <SectionHead index="E" kicker="Savings goals" lines={['Name it. Fund it.', 'Watch it close.']} accentLine={1}>
          <p>Try it here: create a goal, then add to it. Whatever you make appears in the dashboard too, because it is the same simulation.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,6vw,4.5rem)] grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <form noValidate onSubmit={submit} className="panel grid gap-4 p-6 md:p-8" aria-label="Create a savings goal">
              <div>
                <h3 className="title text-[1.5rem]">Create a goal</h3>
                <p className="mt-1 text-sm text-fog">Two fields are enough. The rest is optional.</p>
              </div>
              <GoalFields draft={draft} set={set} errors={errors} withSaved uid={uid} />
              <button type="submit" className="btn btn-forest mt-1 w-full">
                Create goal <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
              <DemoNote>A simulated goal. No account is opened and no money moves.</DemoNote>
            </form>
          </Reveal>

          <div className="lg:col-span-7">
            {goals.length === 0 ? (
              <Reveal className="grid h-full min-h-[18rem] place-items-center rounded-3xl border border-dashed border-ink/25 p-8 text-center">
                <div>
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mint text-pine">
                    <Icon name="target" className="h-6 w-6" />
                  </span>
                  <p className="title mt-4 text-xl">Your goals will appear here</p>
                  <p className="mt-1 text-sm text-fog">Fill in the form to create the first one.</p>
                </div>
              </Reveal>
            ) : (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  {goals.map((g) => {
                    const p = goalProgress(g);
                    const done = g.saved >= g.target;
                    const needed = monthlyNeeded(g);
                    return (
                      <motion.li key={g.id} layout initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.5, ease: EASE }} className={`panel flex flex-col p-5 ${done ? '!border-jade/60' : ''}`} data-testid="lab-goal" data-goal={g.name}>
                        <div className="flex items-center gap-4">
                          <ProgressRing value={p} size={76} stroke={8} label={`${g.name}: ${p.toFixed(0)}% saved`}>
                            <span className="figure text-base" data-testid="lab-percent">
                              {p.toFixed(0)}%
                            </span>
                          </ProgressRing>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2">
                              <Icon name={goalIcon(g.icon)} className="h-4 w-4 flex-none text-jade-ink" />
                              <span className="truncate font-semibold">{g.name}</span>
                            </p>
                            <p className="nums mt-1 text-sm text-fog">
                              <span className="font-semibold text-ink" data-testid="lab-saved">{money(g.saved)}</span> of {money(g.target)}
                            </p>
                            <p className="mt-0.5 text-xs text-fog">{done ? 'Goal reached' : needed !== null ? `${money(needed)} a month to finish by ${monthLabel(g.due!)}` : `${money(goalRemaining(g))} to go`}</p>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {[50, 250].map((n) => (
                            <button key={n} type="button" onClick={() => quick(g.id, n, g.name)} className="chip" aria-label={`Add ${n} dollars to ${g.name}`}>
                              <Icon name="plus" className="h-3.5 w-3.5" /> ${n}
                            </button>
                          ))}
                          <button type="button" onClick={() => setFund({ id: g.id, direction: 'add' })} className="chip" aria-label={`Choose an amount for ${g.name}`}>
                            Other amount
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
            <Reveal className="mt-5 flex flex-wrap items-center justify-between gap-3" delay={0.1}>
              <p className="text-sm text-fog">
                Available in the simulated account: <span className="nums font-semibold text-ink">{money(balance)}</span>
              </p>
              <Link to="/dashboard/goals" className="inline-flex items-center gap-2 text-sm font-semibold text-jade-ink underline-offset-4 hover:underline min-h-8">
                {state.goals.length > 4 ? `See all ${state.goals.length} goals` : 'Manage goals in the dashboard'} <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
      <FundDialog open={!!fund} goalId={fund?.id} direction={fund?.direction} onClose={() => setFund(null)} />
    </section>
  );
}
