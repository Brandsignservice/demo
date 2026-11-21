import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { goalIcon } from '../../components/bank/GoalDialogs';
import { Icon } from '../../components/ui/Icon';
import { CountUp, DemoNote, Dialog, EASE, Money, ProgressRing } from '../../components/ui/kit';
import { goalProgress, goalRemaining, monthlyNeeded, type Goal } from '../../data/selectors';
import { money, monthLabel } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { useDash } from '../ui';
import { Page, rise } from '../widgets';

function GoalCard({ goal, onDelete }: { goal: Goal; onDelete: (g: Goal) => void }) {
  const { setGoalDialog } = useDash();
  const p = goalProgress(goal);
  const done = goal.saved >= goal.target;
  const needed = monthlyNeeded(goal);

  return (
    <motion.article layout variants={rise} initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }} className={`panel relative flex min-w-0 flex-col p-5 md:p-6 ${done ? '!border-jade/50' : ''}`} data-testid="goal-card" data-goal={goal.name}>
      <div className="flex items-start gap-4">
        <ProgressRing value={p} size={92} stroke={9} color={done ? 'var(--color-jade-ink)' : 'var(--color-jade)'} label={`${goal.name}: ${p.toFixed(0)}% saved`}>
          <span className="figure text-[1.15rem]" data-testid="goal-percent">
            {p.toFixed(0)}%
          </span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-mint text-pine">
                <Icon name={goalIcon(goal.icon)} className="h-[1.05rem] w-[1.05rem]" />
              </span>
              {done && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }} className="tag tag-volt">
                  <Icon name="check" className="h-3 w-3" strokeWidth={2.6} /> Reached
                </motion.span>
              )}
            </span>
            <span className="flex flex-none items-center">
              <button type="button" onClick={() => setGoalDialog({ mode: 'edit', id: goal.id })} aria-label={`Edit ${goal.name}`} className="grid h-9 w-9 place-items-center rounded-full text-fog transition-colors hover:bg-mist hover:text-ink">
                <Icon name="edit" className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onDelete(goal)} aria-label={`Delete ${goal.name}`} className="grid h-9 w-9 place-items-center rounded-full text-fog transition-colors hover:bg-coral/10 hover:text-coral">
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </span>
          </div>
          <h3 className="title mt-2.5 truncate text-[1.2rem]">{goal.name}</h3>
          <p className="mt-0.5 text-sm text-fog">
            <Money value={goal.saved} className="font-semibold text-ink" /> <span data-testid="goal-saved" className="sr-only">{goal.saved.toFixed(2)}</span>of {money(goal.target)}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-mist px-3.5 py-3">
          <dt className="text-xs text-fog">{done ? 'Beyond target' : 'Still to save'}</dt>
          <dd className="nums mt-0.5 font-semibold">{done ? money(goal.saved - goal.target) : money(goalRemaining(goal))}</dd>
        </div>
        <div className="rounded-2xl bg-mist px-3.5 py-3">
          <dt className="text-xs text-fog">{goal.due ? `By ${monthLabel(goal.due)}` : 'Deadline'}</dt>
          <dd className="nums mt-0.5 font-semibold">{done ? 'Done' : needed !== null ? `${money(needed)} / month` : goal.due ? 'Deadline passed' : 'None set'}</dd>
        </div>
      </dl>

      <div className="mt-5 flex gap-2">
        <button type="button" onClick={() => setGoalDialog({ mode: 'fund', id: goal.id, direction: 'add' })} className="btn btn-forest btn-sm flex-1">
          <Icon name="plus" className="h-4 w-4" /> Add money
        </button>
        <button type="button" onClick={() => setGoalDialog({ mode: 'fund', id: goal.id, direction: 'withdraw' })} disabled={goal.saved <= 0} className="btn btn-line btn-sm flex-1">
          Withdraw
        </button>
      </div>
    </motion.article>
  );
}

export default function Goals() {
  const { state, dispatch, saved, balance } = useDemo();
  const { setGoalDialog } = useDash();
  const toast = useToast();
  const [doomed, setDoomed] = useState<Goal | null>(null);
  const targets = state.goals.reduce((sum, g) => sum + g.target, 0);
  const overall = targets > 0 ? Math.min(100, (saved / targets) * 100) : 0;
  const reached = state.goals.filter((g) => g.saved >= g.target).length;

  return (
    <Page>
      <motion.section variants={rise} aria-label="Savings summary" className="on-dark relative min-w-0 overflow-hidden rounded-3xl bg-forest p-5 text-white md:p-7 xl:col-span-12">
        <span className="ledger pointer-events-none absolute inset-0 opacity-50 [--cell:3.5rem] [mask-image:linear-gradient(100deg,transparent_30%,#000)]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <ProgressRing value={overall} size={104} stroke={10} color="var(--color-volt)" track="rgb(255 255 255 / 0.14)" label={`${overall.toFixed(0)}% of all targets saved`}>
              <span className="figure text-xl">{overall.toFixed(0)}%</span>
            </ProgressRing>
            <div>
              <p className="text-sm text-white/70">Saved across {state.goals.length} {state.goals.length === 1 ? 'goal' : 'goals'}</p>
              <p className="figure mt-1 text-[clamp(2rem,4.4vw,2.9rem)] leading-none" data-testid="goals-total">
                <CountUp value={saved} sensitive />
              </p>
              <p className="mt-2 text-sm text-white/70">
                of {money(targets, { whole: true })} in targets · {reached} reached
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <button type="button" onClick={() => setGoalDialog({ mode: 'create' })} className="btn btn-volt">
              <Icon name="plus" className="h-4 w-4" /> New goal
            </button>
            <p className="text-sm text-white/70">
              Available to move: <Money value={balance} className="font-semibold text-white" />
            </p>
          </div>
        </div>
      </motion.section>

      {state.goals.length === 0 ? (
        <motion.div variants={rise} className="panel grid place-items-center gap-3 px-6 py-16 text-center xl:col-span-12">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-mint text-pine">
            <Icon name="target" className="h-7 w-7" />
          </span>
          <p className="title text-xl">No goals yet</p>
          <p className="max-w-sm text-sm text-fog">Name what you are saving for, set a target and watch the ring close as you add to it.</p>
          <button type="button" onClick={() => setGoalDialog({ mode: 'create' })} className="btn btn-forest mt-2">
            Create your first goal
          </button>
        </motion.div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:col-span-12 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {state.goals.map((g) => (
              <GoalCard key={g.id} goal={g} onDelete={setDoomed} />
            ))}
          </AnimatePresence>
          <motion.button layout variants={rise} type="button" onClick={() => setGoalDialog({ mode: 'create' })} className="group grid min-h-[13rem] place-items-center rounded-3xl border border-dashed border-ink/25 p-6 text-center transition-colors hover:border-jade hover:bg-white">
            <span>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-ink/[0.06] text-ink transition-all duration-300 group-hover:rotate-90 group-hover:bg-volt">
                <Icon name="plus" />
              </span>
              <span className="mt-3 block font-semibold">Add another goal</span>
              <span className="mt-1 block text-sm text-fog">A trip, a cushion, something new</span>
            </span>
          </motion.button>
        </div>
      )}

      <motion.div variants={rise} className="xl:col-span-12">
        <DemoNote>Adding money moves it out of your simulated everyday account; withdrawing moves it back. Nothing leaves this browser.</DemoNote>
      </motion.div>

      <Dialog open={!!doomed} onClose={() => setDoomed(null)} title="Delete this goal?" width="sm:max-w-md">
        {doomed && (
          <div>
            <p className="text-fog">
              “{doomed.name}” will be removed.{doomed.saved > 0 ? ` The ${money(doomed.saved)} it holds goes back to your simulated everyday account.` : ''}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDoomed(null)} className="btn btn-line btn-sm">
                Keep goal
              </button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                transition={{ ease: EASE }}
                type="button"
                onClick={() => {
                  dispatch({ type: 'goal/delete', id: doomed.id });
                  toast(`Deleted ${doomed.name}`, 'info');
                  setDoomed(null);
                }}
                className="btn btn-danger btn-sm"
              >
                Delete goal
              </motion.button>
            </div>
          </div>
        )}
      </Dialog>
    </Page>
  );
}
