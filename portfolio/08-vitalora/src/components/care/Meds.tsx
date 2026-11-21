// Today's medication reminders as a checklist. Used in the portal and in the website preview.
import { AnimatePresence, motion } from 'framer-motion';
import { partOfDay } from '../../data/patient';
import { time12 } from '../../lib/format';
import { dosesOn, useDemo } from '../../store/demo';
import { Icon } from '../ui/Icon';
import { EASE, Ring } from '../ui/kit';

export function MedChecklist({ compact = false, grouped = false }: { compact?: boolean; grouped?: boolean }) {
  const { state, dispatch } = useDemo();
  const doses = dosesOn(state).sort((a, b) => a.med.time.localeCompare(b.med.time));
  if (doses.length === 0) return <p className="rounded-2xl bg-ice px-4 py-6 text-center text-sm text-slate">No reminders are due today.</p>;

  const row = (x: (typeof doses)[number]) => {
    const taken = x.state === 'taken';
    const skipped = x.state === 'skipped';
    return (
      <li key={x.med.id} className={`flex items-center gap-3 rounded-2xl transition-colors duration-300 ${compact ? 'p-2.5' : 'p-3'} ${taken ? 'bg-mint-soft' : 'bg-ice'}`} data-testid="dose" data-med={x.med.id} data-state={x.state ?? 'due'}>
        <button
          type="button"
          role="checkbox"
          aria-checked={taken}
          aria-label={`${x.med.name}, ${time12(x.med.time)}: mark as taken`}
          onClick={() => dispatch({ type: 'dose', id: x.med.id, state: taken ? null : 'taken' })}
          className={`grid h-11 w-11 flex-none place-items-center rounded-full transition-all duration-300 active:scale-90 ${taken ? 'bg-teal text-white' : 'bg-white text-transparent shadow-[inset_0_0_0_2px_var(--color-line)] hover:shadow-[inset_0_0_0_2px_var(--color-teal)]'}`}
        >
          <AnimatePresence initial={false}>
            {taken && (
              <motion.span key="tick" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                <Icon name="check" className="h-5 w-5" strokeWidth={2.6} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[0.9375rem] font-semibold ${skipped ? 'text-slate line-through' : ''}`}>{x.med.name}</p>
          <p className="truncate text-[0.8125rem] text-slate">
            {time12(x.med.time)} · {x.med.dose}
            {skipped ? ' · skipped' : ''}
          </p>
        </div>
        {!compact && !taken && (
          <button type="button" onClick={() => dispatch({ type: 'dose', id: x.med.id, state: skipped ? null : 'skipped' })} aria-pressed={skipped} className="btn btn-ghost btn-sm flex-none !px-3 text-slate">
            {skipped ? 'Undo' : 'Skip'}
          </button>
        )}
      </li>
    );
  };

  if (!grouped) return <ul className="grid grid-cols-1 gap-2">{doses.map(row)}</ul>;
  const parts = ['Morning', 'Afternoon', 'Evening'].map((p) => ({ part: p, items: doses.filter((x) => partOfDay(x.med.time) === p) })).filter((g) => g.items.length);
  return (
    <div className="grid grid-cols-1 gap-5">
      {parts.map((g) => (
        <div key={g.part}>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate">
            <Icon name={g.part === 'Evening' ? 'moon' : 'sun'} className="h-4 w-4" /> {g.part}
          </h3>
          <ul className="grid grid-cols-1 gap-2">{g.items.map(row)}</ul>
        </div>
      ))}
    </div>
  );
}

export function DoseRing({ size = 84 }: { size?: number }) {
  const { state } = useDemo();
  const doses = dosesOn(state);
  const taken = doses.filter((d) => d.state === 'taken').length;
  return (
    <Ring value={doses.length ? (taken / doses.length) * 100 : 0} size={size} stroke={size > 80 ? 10 : 8} label={`${taken} of ${doses.length} doses taken today`}>
      <span className="figure text-[1.3rem] leading-none" data-testid="doses-taken">
        {taken}
        <span className="text-sm text-slate">/{doses.length}</span>
      </span>
    </Ring>
  );
}
