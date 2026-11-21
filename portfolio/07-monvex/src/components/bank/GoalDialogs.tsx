// Create / edit a savings goal, and move money in or out of one. Used by the dashboard and the landing page.
import { useId, useState, type FormEvent } from 'react';
import { CURRENT_MONTH } from '../../data/seed';
import { goalProgress, goalRemaining, type Goal, type GoalIcon } from '../../data/selectors';
import { addMonths, money, monthLabel, round2 } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Icon, type IconName } from '../ui/Icon';
import { DemoNote, Dialog, Field, Segmented } from '../ui/kit';

export const GOAL_ICONS: { id: GoalIcon; icon: IconName; label: string }[] = [
  { id: 'plane', icon: 'plane', label: 'Travel' },
  { id: 'shield', icon: 'shield', label: 'Safety net' },
  { id: 'laptop', icon: 'laptop', label: 'Tech' },
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'gift', icon: 'gift', label: 'Gift' },
  { id: 'spark', icon: 'spark', label: 'Something else' },
];
export const goalIcon = (id: GoalIcon) => GOAL_ICONS.find((g) => g.id === id)?.icon ?? 'spark';

/** "1,250.50" or "$1250" → 1250.5; anything else → NaN. At most two decimals. */
export function parseAmount(text: string) {
  const clean = text.replace(/[$,\s]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(clean) ? Number(clean) : NaN;
}

export const MAX_TARGET = 1_000_000;
/** The twelve months after the current one, for the deadline picker. */
const DUE_OPTIONS = Array.from({ length: 24 }, (_, i) => addMonths(CURRENT_MONTH, i + 1));

export interface GoalDraft {
  name: string;
  target: string;
  saved: string;
  due: string;
  icon: GoalIcon;
}
export type GoalErrors = Partial<Record<'name' | 'target' | 'saved', string>>;

export function validateGoal(d: GoalDraft, withSaved: boolean): GoalErrors {
  const e: GoalErrors = {};
  const name = d.name.trim();
  if (name.length < 2) e.name = 'Give the goal a name of at least two characters.';
  else if (name.length > 32) e.name = 'Keep the name to 32 characters or fewer.';
  const target = parseAmount(d.target);
  if (!d.target.trim()) e.target = 'Enter a target amount.';
  else if (Number.isNaN(target)) e.target = 'Use numbers only, for example 2500 or 2,500.00.';
  else if (target <= 0) e.target = 'The target needs to be more than $0.';
  else if (target > MAX_TARGET) e.target = `The demo supports targets up to ${money(MAX_TARGET, { whole: true })}.`;
  if (withSaved && d.saved.trim()) {
    const saved = parseAmount(d.saved);
    if (Number.isNaN(saved)) e.saved = 'Use numbers only, for example 400 or 400.50.';
    else if (!e.target && saved > target) e.saved = 'This is more than the target. Raise the target or lower this amount.';
  }
  return e;
}

/** The fields shared by the dialog and the landing-page builder. */
export function GoalFields({ draft, set, errors, withSaved, uid }: { draft: GoalDraft; set: (patch: Partial<GoalDraft>) => void; errors: GoalErrors; withSaved: boolean; uid: string }) {
  return (
    <>
      <Field label="Goal name" htmlFor={`${uid}-name`} error={errors.name}>
        <input id={`${uid}-name`} name="name" className="field" maxLength={40} placeholder="A trip, a cushion, a new bike…" value={draft.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-name-error` : undefined} />
      </Field>
      <div className={`grid gap-4 ${withSaved ? 'sm:grid-cols-2' : ''}`}>
        <Field label="Target amount" htmlFor={`${uid}-target`} error={errors.target}>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fog">$</span>
            <input id={`${uid}-target`} name="target" inputMode="decimal" className="field nums !pl-7" placeholder="5,000" value={draft.target} onChange={(e) => set({ target: e.target.value })} aria-invalid={errors.target ? true : undefined} aria-describedby={errors.target ? `${uid}-target-error` : undefined} />
          </div>
        </Field>
        {withSaved && (
          <Field label="Already saved" htmlFor={`${uid}-saved`} error={errors.saved} hint={errors.saved ? undefined : 'Optional. Money you have set aside elsewhere.'}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fog">$</span>
              <input id={`${uid}-saved`} name="saved" inputMode="decimal" className="field nums !pl-7" placeholder="0" value={draft.saved} onChange={(e) => set({ saved: e.target.value })} aria-invalid={errors.saved ? true : undefined} aria-describedby={errors.saved ? `${uid}-saved-error` : undefined} />
            </div>
          </Field>
        )}
      </div>
      <Field label="Target month" htmlFor={`${uid}-due`} hint="Optional. Used to work out what to set aside each month.">
        <select id={`${uid}-due`} name="due" className="field" value={draft.due} onChange={(e) => set({ due: e.target.value })}>
          <option value="">No deadline</option>
          {DUE_OPTIONS.map((k) => (
            <option key={k} value={k}>
              {monthLabel(k)}
            </option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-[0.8125rem] font-semibold">Icon</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Goal icon">
          {GOAL_ICONS.map((g) => (
            <button key={g.id} type="button" role="radio" aria-checked={draft.icon === g.id} aria-label={g.label} title={g.label} onClick={() => set({ icon: g.id })} className={`grid h-11 w-11 place-items-center rounded-2xl border transition-colors ${draft.icon === g.id ? 'border-forest bg-forest text-volt' : 'border-line bg-white text-fog hover:border-ink/40 hover:text-ink'}`}>
              <Icon name={g.icon} />
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );
}

/* ---------------------------------------------------------- create / edit */
function GoalForm({ goal, onDone }: { goal?: Goal; onDone: () => void }) {
  const { dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [draft, setDraft] = useState<GoalDraft>({ name: goal?.name ?? '', target: goal ? String(goal.target) : '', saved: '', due: goal?.due && goal.due > CURRENT_MONTH ? goal.due : '', icon: goal?.icon ?? 'spark' });
  const [errors, setErrors] = useState<GoalErrors>({});
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<GoalDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (tried) setErrors(validateGoal(next, !goal));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validateGoal(draft, !goal);
    setErrors(found);
    const first = (['name', 'target', 'saved'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const target = parseAmount(draft.target);
    if (goal) {
      dispatch({ type: 'goal/edit', id: goal.id, name: draft.name.trim(), target, due: draft.due || undefined, icon: draft.icon });
      toast('Goal updated');
    } else {
      dispatch({ type: 'goal/create', name: draft.name.trim(), target, saved: draft.saved.trim() ? parseAmount(draft.saved) : 0, due: draft.due || undefined, icon: draft.icon });
      toast(`Goal created: ${draft.name.trim()}`);
    }
    onDone();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <GoalFields draft={draft} set={set} errors={errors} withSaved={!goal} uid={uid} />
      {goal && goal.saved > parseAmount(draft.target) && <p className="rounded-2xl bg-volt-soft px-4 py-3 text-sm">You have already saved {money(goal.saved)}. With this target the goal counts as reached.</p>}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <DemoNote>A simulated goal — nothing is opened anywhere.</DemoNote>
        <div className="flex gap-2">
          <button type="button" onClick={onDone} className="btn btn-line btn-sm">
            Cancel
          </button>
          <button type="submit" className="btn btn-forest btn-sm">
            {goal ? 'Save changes' : 'Create goal'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function GoalDialog({ open, goal, onClose }: { open: boolean; goal?: Goal; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={goal ? 'Edit goal' : 'New savings goal'}>
      <GoalForm goal={goal} onDone={onClose} />
    </Dialog>
  );
}

/* ----------------------------------------------------------- add / withdraw */
function FundForm({ goalId, direction, onDone }: { goalId: string; direction: 'add' | 'withdraw'; onDone: () => void }) {
  const { state, dispatch, balance } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [id, setId] = useState(goalId);
  const [mode, setMode] = useState(direction);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const goal = state.goals.find((g) => g.id === id) ?? state.goals[0];
  if (!goal) return <p className="text-fog">There are no goals yet. Create one first.</p>;

  const amount = parseAmount(text);
  const valid = !Number.isNaN(amount) && amount > 0;
  const after = valid ? round2(goal.saved + (mode === 'add' ? amount : -amount)) : goal.saved;
  const check = (value: string, m = mode, g = goal) => {
    const n = parseAmount(value);
    if (!value.trim()) return 'Enter an amount.';
    if (Number.isNaN(n)) return 'Use numbers only, for example 50 or 49.99.';
    if (n <= 0) return 'The amount needs to be more than $0.';
    if (m === 'add' && n > balance) return `Your simulated account holds ${money(balance)}. Enter that or less.`;
    if (m === 'withdraw' && n > g.saved) return `This goal holds ${money(g.saved)}. Enter that or less.`;
    return '';
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = check(text);
    setError(problem);
    if (problem) {
      document.getElementById(`${uid}-amount`)?.focus();
      return;
    }
    dispatch({ type: 'goal/fund', id: goal.id, amount: mode === 'add' ? amount : -amount });
    toast(mode === 'add' ? `${money(amount)} moved to ${goal.name}` : `${money(amount)} moved back to your account`);
    onDone();
  };

  const quick = mode === 'add' ? [25, 50, 100, 250].filter((n) => n <= balance) : [25, 50, 100, 250].filter((n) => n <= goal.saved);
  const rest = mode === 'add' ? Math.min(goalRemaining(goal), balance) : goal.saved;

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <div className="flex justify-center">
        <Segmented
          label="Direction"
          value={mode}
          onChange={(m) => {
            setMode(m);
            if (error) setError(check(text, m));
          }}
          options={[
            { value: 'add', label: 'Add money' },
            { value: 'withdraw', label: 'Withdraw' },
          ]}
        />
      </div>
      {state.goals.length > 1 && (
        <Field label="Goal" htmlFor={`${uid}-goal`}>
          <select
            id={`${uid}-goal`}
            className="field"
            value={goal.id}
            onChange={(e) => {
              setId(e.target.value);
              const g = state.goals.find((x) => x.id === e.target.value)!;
              if (error) setError(check(text, mode, g));
            }}
          >
            {state.goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} — {money(g.saved, { whole: true })} of {money(g.target, { whole: true })}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Amount" htmlFor={`${uid}-amount`} error={error} hint={mode === 'add' ? `Available in your simulated account: ${money(balance)}` : `In this goal: ${money(goal.saved)}`}>
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fog">$</span>
          <input
            id={`${uid}-amount`}
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            className="field nums !pl-7 text-lg"
            placeholder="0.00"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(check(e.target.value));
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${uid}-amount-error` : undefined}
          />
        </div>
      </Field>
      <div className="flex flex-wrap gap-2">
        {quick.map((n) => (
          <button key={n} type="button" className="chip" onClick={() => { setText(String(n)); setError(''); }}>
            ${n}
          </button>
        ))}
        {rest > 0 && (
          <button type="button" className="chip" onClick={() => { setText(String(rest)); setError(''); }}>
            {mode === 'add' ? (rest === goalRemaining(goal) ? 'Finish the goal' : 'Everything available') : 'All of it'} · {money(rest)}
          </button>
        )}
      </div>
      <div className="rounded-2xl bg-mist px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="text-fog">{goal.name} after this</span>
          <span className="nums font-semibold">
            {money(Math.max(0, after))} <span className="font-normal text-fog">of {money(goal.target)}</span>
          </span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-jade transition-[width] duration-500 ease-[var(--ease-out-quint)]" style={{ width: `${goalProgress({ ...goal, saved: Math.max(0, after) })}%` }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DemoNote>Moves between simulated balances only.</DemoNote>
        <div className="flex gap-2">
          <button type="button" onClick={onDone} className="btn btn-line btn-sm">
            Cancel
          </button>
          <button type="submit" className="btn btn-forest btn-sm">
            {mode === 'add' ? 'Add money' : 'Withdraw'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function FundDialog({ open, goalId, direction = 'add', onClose }: { open: boolean; goalId?: string; direction?: 'add' | 'withdraw'; onClose: () => void }) {
  const { state } = useDemo();
  return (
    <Dialog open={open} onClose={onClose} title="Move money">
      <FundForm key={`${goalId}-${direction}`} goalId={goalId ?? state.goals[0]?.id ?? ''} direction={direction} onDone={onClose} />
    </Dialog>
  );
}
