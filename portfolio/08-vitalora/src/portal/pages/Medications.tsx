// Medication reminders: today's checklist, the week at a glance, and the list of reminders to manage.
import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DoseRing, MedChecklist } from '../../components/care/Meds';
import { Icon } from '../../components/ui/Icon';
import { DemoNote, Dialog, EASE, Field, Segmented, Switch } from '../../components/ui/kit';
import type { Medication } from '../../data/patient';
import { TODAY } from '../../lib/clock';
import { dateLong, time12, weekdayShort } from '../../lib/format';
import { adherenceWeek, dosesOn, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';

function AddReminder({ onClose }: { onClose: () => void }) {
  const { dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [form, setForm] = useState({ name: '', dose: '', time: '09:00', schedule: 'daily' as Medication['schedule'] });
  const [tried, setTried] = useState(false);
  const errors = {
    name: form.name.trim().length < 2 ? 'Enter a name of at least two characters.' : '',
    dose: form.dose.trim() ? '' : 'Enter an amount, for example “1 tablet”.',
    time: /^\d{2}:\d{2}$/.test(form.time) ? '' : 'Choose a time of day.',
  };
  const shown = tried ? errors : { name: '', dose: '', time: '' };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const firstBad = (['name', 'dose', 'time'] as const).find((k) => errors[k]);
    if (firstBad) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    dispatch({ type: 'medication/add', name: form.name.trim(), dose: form.dose.trim(), time: form.time, schedule: form.schedule });
    toast(`Reminder added for ${time12(form.time)}`);
    onClose();
  };

  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4" data-testid="add-reminder">
      <DemoNote>For the demonstration only. Use a made-up item: this is not a prescription tool and no reminder is ever sent.</DemoNote>
      <Field label="Name" htmlFor={`${uid}-name`} error={shown.name}>
        <input id={`${uid}-name`} name="name" className="field" placeholder="Vitamin C" autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={shown.name ? true : undefined} aria-describedby={shown.name ? `${uid}-name-error` : undefined} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Amount" htmlFor={`${uid}-dose`} error={shown.dose}>
          <input id={`${uid}-dose`} name="dose" className="field" placeholder="1 tablet" autoComplete="off" value={form.dose} onChange={(e) => setForm({ ...form, dose: e.target.value })} aria-invalid={shown.dose ? true : undefined} aria-describedby={shown.dose ? `${uid}-dose-error` : undefined} />
        </Field>
        <Field label="Time of day" htmlFor={`${uid}-time`} error={shown.time}>
          <input id={`${uid}-time`} name="time" type="time" className="field" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} aria-invalid={shown.time ? true : undefined} aria-describedby={shown.time ? `${uid}-time-error` : undefined} />
        </Field>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-semibold">How often</p>
        <Segmented
          label="How often"
          value={form.schedule}
          onChange={(schedule) => setForm({ ...form, schedule })}
          options={[
            { value: 'daily', label: 'Every day' },
            { value: 'weekdays', label: 'Weekdays' },
          ]}
        />
      </div>
      <div className="mt-2 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
          Cancel
        </button>
        <button type="submit" className="btn btn-deep">
          Add reminder
        </button>
      </div>
    </form>
  );
}

export function Medications() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const today = dosesOn(state);
  const taken = today.filter((d) => d.state === 'taken').length;
  const week = adherenceWeek(state);
  const weekDue = week.reduce((n, d) => n + d.due, 0);
  const weekTaken = week.reduce((n, d) => n + d.taken, 0);

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-12">
      <div className="grid grid-cols-1 content-start gap-4 md:gap-5 xl:col-span-7">
        <section aria-label="Today’s reminders" className="card p-5 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="title text-[1.35rem]">Today</h2>
              <p className="text-sm text-slate">
                {dateLong(TODAY)} ·{' '}
                <span data-testid="taken-line">
                  {taken} of {today.length} taken
                </span>
              </p>
            </div>
            <DoseRing size={84} />
          </div>
          <div className="mt-5">
            <MedChecklist grouped />
          </div>
        </section>

        <section aria-label="This week" className="card p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="title text-[1.35rem]">This week</h2>
              <p className="text-sm text-slate">Earlier days are sample history; today follows your ticks</p>
            </div>
            <p className="text-right">
              <span className="figure block text-[1.6rem] leading-none" data-testid="week-rate">
                {weekDue ? Math.round((weekTaken / weekDue) * 100) : 0}%
              </span>
              <span className="text-xs text-slate">
                {weekTaken} of {weekDue} taken
              </span>
            </p>
          </div>
          <ol className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2.5" aria-label="Doses taken each day this week">
            {week.map((d, i) => {
              const share = d.due ? d.taken / d.due : 0;
              const isToday = d.date === TODAY;
              return (
                <li key={d.date} className="text-center" aria-label={`${dateLong(d.date)}: ${d.taken} of ${d.due} taken`}>
                  <div className={`relative mx-auto flex h-28 w-full max-w-12 items-end overflow-hidden rounded-2xl ${isToday ? 'bg-mint-soft ring-2 ring-mint' : 'bg-ice'}`}>
                    <motion.span className={`block w-full rounded-2xl ${share >= 1 ? 'bg-deep' : 'bg-teal'}`} initial={{ height: 0 }} animate={{ height: `${share * 100}%` }} transition={{ duration: 0.7, ease: EASE, delay: i * 0.05 }} />
                    <span className={`nums absolute inset-x-0 bottom-2 text-xs font-bold ${share > 0.25 ? 'text-white' : 'text-slate'}`}>
                      {d.taken}/{d.due}
                    </span>
                  </div>
                  <span className={`mt-1.5 block text-xs ${isToday ? 'font-bold text-deep' : 'text-slate'}`}>{isToday ? 'Today' : weekdayShort(d.date)}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <section aria-label="Your reminders" className="card self-start p-5 md:p-6 xl:col-span-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="title text-[1.35rem]">Your reminders</h2>
            <p className="text-sm text-slate">{state.medications.length} in the sample plan</p>
          </div>
          <button type="button" onClick={() => setAdding(true)} className="btn btn-deep btn-sm">
            <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} /> Add
          </button>
        </div>

        {state.medications.length === 0 ? (
          <p className="mt-5 rounded-3xl bg-ice px-5 py-10 text-center text-sm text-slate">No reminders yet. Add one to see how the checklist works.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-2.5" data-testid="medications">
            <AnimatePresence initial={false} mode="popLayout">
              {state.medications.map((m) => (
                <motion.li key={m.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: EASE }} className="rounded-3xl bg-ice p-3.5" data-med={m.id}>
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-white text-teal">
                      <Icon name="pill" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{m.name}</p>
                      <p className="truncate text-[0.8125rem] text-slate">
                        {m.dose} · {time12(m.time)} · {m.schedule === 'daily' ? 'every day' : 'weekdays'}
                      </p>
                    </div>
                    <Switch checked={m.reminders} onChange={(v) => dispatch({ type: 'medication/reminders', id: m.id, value: v })} label={`Reminders for ${m.name}`} />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 pl-14">
                    <p className="min-w-0 truncate text-xs text-slate">{m.reminders ? (m.note ?? 'Reminder on') : 'Reminder paused'}</p>
                    {removing === m.id ? (
                      <span className="flex flex-none items-center gap-1.5">
                        <button type="button" onClick={() => setRemoving(null)} className="btn btn-ghost btn-sm !min-h-9 !px-3">
                          Keep
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            dispatch({ type: 'medication/remove', id: m.id });
                            setRemoving(null);
                            toast(`${m.name} removed`, 'info');
                          }}
                          className="btn btn-danger btn-sm !min-h-9 !px-3"
                        >
                          Remove
                        </button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setRemoving(m.id)} aria-label={`Remove ${m.name}`} className="grid h-9 w-9 flex-none place-items-center rounded-full text-slate transition-colors hover:bg-white hover:text-coral">
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
        <DemoNote className="mt-5">A sample list for the demonstration. It is not a prescription and not advice about what to take.</DemoNote>
      </section>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add a reminder" width="sm:max-w-lg">
        <AddReminder onClose={() => setAdding(false)} />
      </Dialog>
    </div>
  );
}
