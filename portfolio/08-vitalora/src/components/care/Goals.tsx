// Today's five goals, with buttons to log progress. Used in the analytics board, the portal and the website preview.
import { AnimatePresence, motion } from 'framer-motion';
import { GOALS, GOAL_IDS, type GoalId } from '../../data/health';
import { duration, number } from '../../lib/format';
import { todayProgress, useDemo, type GoalProgress } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Icon, type IconName } from '../ui/Icon';
import { EASE, Ring } from '../ui/kit';

const ICONS: Record<GoalId, IconName> = { steps: 'steps', sleep: 'moon', water: 'drop', mindful: 'leaf', active: 'pulse' };
const TINT: Record<GoalId, string> = { steps: 'bg-mint-soft text-deep', sleep: 'bg-sky-soft text-[#134b6b]', water: 'bg-sky-soft text-[#134b6b]', mindful: 'bg-mint-soft text-deep', active: 'bg-coral-soft text-[#a23b30]' };

export function goalValue(p: GoalProgress) {
  if (p.id === 'sleep') return `${duration(p.value)} of ${duration(p.target)}`;
  if (p.id === 'steps') return `${number(p.value)} of ${number(p.target)}`;
  return `${p.value} of ${p.target} ${GOALS[p.id].unit}`;
}

export function GoalList({ compact = false }: { compact?: boolean }) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const progress = todayProgress(state);

  return (
    <ul className="grid grid-cols-1 gap-2.5" data-testid="goal-list">
      {GOAL_IDS.map((id) => {
        const p = progress[id];
        const g = GOALS[id];
        return (
          <li key={id} className={`flex items-center gap-3.5 rounded-2xl bg-ice ${compact ? 'p-3' : 'p-3.5'}`} data-goal={id} data-done={p.done}>
            <span className={`relative grid h-11 w-11 flex-none place-items-center rounded-2xl ${TINT[id]}`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={p.done ? 'done' : 'icon'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                  <Icon name={p.done ? 'check' : ICONS[id]} strokeWidth={p.done ? 2.4 : 1.8} />
                </motion.span>
              </AnimatePresence>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-[0.9375rem] font-semibold">{g.label}</span>
                <span className="nums flex-none text-[0.8125rem] text-slate" data-testid="goal-value">
                  {goalValue(p)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-label={`${g.label} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p.share * 100)}>
                <motion.div className={`h-full rounded-full ${p.done ? 'bg-teal' : 'bg-lagoon'}`} initial={false} animate={{ width: `${p.share * 100}%` }} transition={{ duration: 0.6, ease: EASE }} />
              </div>
            </div>
            {id !== 'sleep' ? (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'goal/log', goal: id, amount: g.step });
                  if (!p.done && (p.value + g.step) / p.target >= 1) toast(`${g.label} goal reached`);
                }}
                aria-label={g.action}
                title={g.action}
                className="grid h-11 w-11 flex-none place-items-center rounded-full bg-white text-deep shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-all duration-300 hover:bg-deep hover:text-white hover:shadow-none active:scale-90"
              >
                <Icon name="plus" className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.2} />
              </button>
            ) : (
              <span className="grid h-11 w-11 flex-none place-items-center text-slate" title="Logged overnight">
                <Icon name="moon" className="h-[1.125rem] w-[1.125rem]" />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "3 of 5" in a ring. */
export function GoalRing({ size = 92 }: { size?: number }) {
  const { state } = useDemo();
  const done = Object.values(todayProgress(state)).filter((p) => p.done).length;
  return (
    <Ring value={(done / 5) * 100} size={size} stroke={size > 80 ? 10 : 8} label={`${done} of 5 goals complete today`}>
      <span>
        <span className="figure block text-[1.4rem] leading-none" data-testid="goals-done">
          {done}
          <span className="text-base text-slate">/5</span>
        </span>
      </span>
    </Ring>
  );
}
