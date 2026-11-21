import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite, type InquiryPrefill } from '../../context/Site';
import { DESTINATIONS, MONTHS, MOODS, destination, moodLabel, type Mood } from '../../data/content';
import { Arrow, Check, Minus, Plus } from '../Icons';
import { Mark } from '../Logo';
import { Sheet } from '../Sheet';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Values {
  name: string;
  email: string;
  destination: string;
  month: string;
  travellers: number;
  style: Mood | '';
  notes: string;
  understood: boolean;
}
type Errors = Partial<Record<'name' | 'email' | 'destination' | 'understood', string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please tell us your name.';
  if (!v.email.trim()) e.email = 'Please add an email address.';
  else if (!EMAIL.test(v.email.trim())) e.email = 'That email address does not look complete — check for an @ and a domain.';
  if (!v.destination) e.destination = 'Choose a destination, or “Not sure yet”.';
  if (!v.understood) e.understood = 'Please confirm you understand this is a concept site.';
  return e;
}

export function InquiryModal({ prefill }: { prefill?: InquiryPrefill }) {
  const { closeModal } = useSite();
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({
    name: '',
    email: '',
    destination: prefill?.destination ?? '',
    month: prefill?.month ? String(prefill.month) : '',
    travellers: 2,
    style: prefill?.style ?? '',
    notes: '',
    understood: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (tried) setErrors(validate(next));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const found = validate(values);
    setErrors(found);
    const first = (['name', 'email', 'destination', 'understood'] as const).find((k) => found[k]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSent(true);
  };

  const where = values.destination === 'unsure' ? 'Somewhere new' : (destination(values.destination)?.name ?? '');
  const field = (name: keyof Errors) => ({
    name,
    'aria-invalid': errors[name] ? (true as const) : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined,
  });
  const error = (name: keyof Errors) =>
    errors[name] && (
      <p id={`${uid}-${name}-error`} className="mt-1.5 text-sm text-ember">
        {errors[name]}
      </p>
    );

  return (
    <Sheet label="Plan your journey — enquiry form" onClose={closeModal} width="max-w-[60rem]">
      <div className="grid md:grid-cols-[0.8fr_1.2fr]">
        <div className="grain relative overflow-hidden rounded-t-[2rem] bg-ocean p-7 text-shell md:rounded-l-[2rem] md:rounded-tr-none md:p-9">
          <Mark className="h-9 w-9" />
          <h2 className="display mt-6 text-[clamp(2.1rem,4vw,3.2rem)]">
            Plan your <span className="serif-i normal-case">journey</span>
          </h2>
          <p className="mt-4 text-[0.9688rem] leading-relaxed text-shell/80">Tell us where your mind keeps wandering. A curator would normally reply within a day with first ideas.</p>
          {prefill?.subject && (
            <p className="mt-6 rounded-2xl bg-white/10 px-4 py-3 text-sm">
              <span className="label block text-shell/60">Enquiring about</span>
              <span className="serif mt-1 block text-lg">{prefill.subject}</span>
            </p>
          )}
          <p className="mt-6 flex gap-3 rounded-2xl border border-white/20 px-4 py-3 text-sm leading-relaxed text-shell/85">
            <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-sunset" />
            <span>
              This is a portfolio concept. <strong className="font-semibold text-shell">No booking is made and nothing you type is sent or stored.</strong>
            </span>
          </p>
        </div>

        <div className="p-6 md:p-9">
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div key="done" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} role="status" className="flex h-full flex-col justify-center py-6">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-sunset text-abyss">
                  <Check className="h-6 w-6" />
                </span>
                <h3 className="serif mt-6 text-[2rem] leading-tight">Thank you, {values.name.trim().split(' ')[0]}.</h3>
                <p className="mt-3 leading-relaxed text-ink/75">
                  Your enquiry passed every check. On a live site it would now be on its way to a curator — here, on a concept website, it stops with you: nothing was sent, stored or booked.
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 rounded-[1.5rem] bg-sand/60 p-5 text-sm">
                  <div>
                    <dt className="label text-ink/55">Where</dt>
                    <dd className="serif mt-1 text-lg">{where}</dd>
                  </div>
                  <div>
                    <dt className="label text-ink/55">When</dt>
                    <dd className="serif mt-1 text-lg">{values.month ? MONTHS[Number(values.month) - 1] : 'Flexible'}</dd>
                  </div>
                  <div>
                    <dt className="label text-ink/55">Travellers</dt>
                    <dd className="serif mt-1 text-lg">{values.travellers}</dd>
                  </div>
                  <div>
                    <dt className="label text-ink/55">Style</dt>
                    <dd className="serif mt-1 text-lg">{values.style ? moodLabel(values.style) : 'Open to ideas'}</dd>
                  </div>
                </dl>
                <button type="button" onClick={closeModal} className="btn btn-ocean mt-7 self-start">
                  Back to the journey
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" ref={form} noValidate onSubmit={submit} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }} className="grid gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-name`} className="label text-ink/65">
                      Your name
                    </label>
                    <input id={`${uid}-name`} className="field mt-2" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} {...field('name')} />
                    {error('name')}
                  </div>
                  <div>
                    <label htmlFor={`${uid}-email`} className="label text-ink/65">
                      Email
                    </label>
                    <input id={`${uid}-email`} type="email" inputMode="email" className="field mt-2" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={(e) => set('email', e.target.value)} {...field('email')} />
                    {error('email')}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-destination`} className="label text-ink/65">
                      Destination
                    </label>
                    <select id={`${uid}-destination`} className="field mt-2" value={values.destination} onChange={(e) => set('destination', e.target.value)} {...field('destination')}>
                      <option value="">Choose…</option>
                      {DESTINATIONS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                      <option value="unsure">Not sure yet — surprise me</option>
                    </select>
                    {error('destination')}
                  </div>
                  <div>
                    <label htmlFor={`${uid}-month`} className="label text-ink/65">
                      Preferred month
                    </label>
                    <select id={`${uid}-month`} name="month" className="field mt-2" value={values.month} onChange={(e) => set('month', e.target.value)}>
                      <option value="">Flexible</option>
                      {MONTHS.map((m, i) => (
                        <option key={m} value={i + 1}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
                  <div role="group" aria-labelledby={`${uid}-trav`}>
                    <span id={`${uid}-trav`} className="label text-ink/65">
                      Travellers
                    </span>
                    <div className="mt-2 flex h-[3.25rem] w-max items-center gap-1 rounded-2xl border border-ink/20 bg-shell px-1.5">
                      <button type="button" onClick={() => set('travellers', Math.max(1, values.travellers - 1))} disabled={values.travellers <= 1} aria-label="Fewer travellers" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-ink/6 disabled:opacity-30">
                        <Minus />
                      </button>
                      <output className="serif w-9 text-center text-xl" aria-live="polite" aria-label={`${values.travellers} travellers`}>
                        {values.travellers}
                      </output>
                      <button type="button" onClick={() => set('travellers', Math.min(12, values.travellers + 1))} disabled={values.travellers >= 12} aria-label="More travellers" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-ink/6 disabled:opacity-30">
                        <Plus />
                      </button>
                    </div>
                  </div>
                  <fieldset>
                    <legend className="label text-ink/65">Travel style</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {MOODS.map((m) => {
                        const on = values.style === m.id;
                        return (
                          <button key={m.id} type="button" aria-pressed={on} onClick={() => set('style', on ? '' : m.id)} className={`chip !min-h-10 transition-colors ${on ? '!border-ocean bg-ocean text-shell' : 'hover:border-ink/50'}`}>
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                <div>
                  <label htmlFor={`${uid}-notes`} className="label text-ink/65">
                    Anything we should know <span className="normal-case tracking-normal text-ink/45">(optional)</span>
                  </label>
                  <textarea id={`${uid}-notes`} name="notes" rows={3} className="field mt-2 resize-y" placeholder="An anniversary, a child who loves turtles, a fear of small planes…" value={values.notes} onChange={(e) => set('notes', e.target.value)} />
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/80">
                    <input type="checkbox" className="mt-1 h-5 w-5 flex-none accent-[var(--color-ocean)]" checked={values.understood} onChange={(e) => set('understood', e.target.checked)} {...field('understood')} />
                    I understand this is a concept website and that no real booking or enquiry will be made.
                  </label>
                  {error('understood')}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button type="submit" className="btn btn-sun">
                    Send enquiry <Arrow />
                  </button>
                  {tried && Object.keys(errors).length > 0 && (
                    <p role="alert" className="text-sm text-ember">
                      {Object.keys(errors).length === 1 ? 'One field needs attention.' : `${Object.keys(errors).length} fields need attention.`}
                    </p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Sheet>
  );
}
