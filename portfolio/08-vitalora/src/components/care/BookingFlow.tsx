// The appointment request flow: specialist → visit type → date and time → details → confirmation.
// It is a frontend simulation. Contact details stay in this component and are never saved or sent;
// only the visit itself (doctor, type, date, time) is added to the demo store.
import { useId, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DOCTORS, HORIZON, SPECIALTIES, VISIT_TYPES, availabilityLabel, doctor, face, nextAvailable, slotsFor, type Specialty, type VisitType } from '../../data/doctors';
import { REASONS } from '../../data/patient';
import { TODAY } from '../../lib/clock';
import { addDays, dateLong, dayOfMonth, hash01, monthShort, time12, weekdayShort } from '../../lib/format';
import { Link } from '../../lib/router';
import { takenTimes, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Icon } from '../ui/Icon';
import { Avatar, DemoNote, EASE, Field } from '../ui/kit';
import { VISIT_ICON } from './Doctors';

export interface BookingPreset {
  doctorId?: string;
  date?: string;
  time?: string;
}

const STEPS = ['Specialist', 'Visit type', 'Date & time', 'Your details'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'consent', string>>;

export function BookingFlow({ preset, variant = 'section', onViewPortal }: { preset?: BookingPreset; variant?: 'section' | 'dialog'; onViewPortal?: () => void }) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const startDoctor = preset?.doctorId && doctor(preset.doctorId) ? preset.doctorId : '';
  const [doctorId, setDoctorId] = useState(startDoctor);
  const [visit, setVisit] = useState<VisitType | ''>(() => (startDoctor && preset?.time ? doctor(startDoctor)!.visitTypes[0] : ''));
  const [date, setDate] = useState(preset?.date ?? '');
  const [time, setTime] = useState(preset?.time ?? '');
  const [step, setStep] = useState(() => (startDoctor ? (preset?.time ? 2 : 1) : 0));
  const [filter, setFilter] = useState<Specialty | 'all'>('all');
  const [hint, setHint] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', phone: '', reason: REASONS[0], consent: false });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<{ ref: string } | null>(null);

  const d = doctor(doctorId);
  const dates = useMemo(() => Array.from({ length: HORIZON + 1 }, (_, i) => addDays(TODAY, i)), []);
  const slots = useMemo(() => (d && date ? slotsFor(d, date, takenTimes(state, d.id, date)) : []), [d, date, state]);
  const openDays = useMemo(() => (d ? Object.fromEntries(dates.map((x) => [x, slotsFor(d, x, takenTimes(state, d.id, x)).length])) : {}), [d, dates, state]);
  const list = DOCTORS.filter((x) => filter === 'all' || x.specialty === filter);

  const pickDoctor = (id: string) => {
    const next = doctor(id)!;
    setDoctorId(id);
    if (visit && !next.visitTypes.includes(visit)) setVisit('');
    setDate('');
    setTime('');
    setHint('');
  };
  const pickDate = (x: string) => {
    setDate(x);
    setTime('');
    setHint('');
  };

  const validate = (c = contact): Errors => {
    const e: Errors = {};
    if (c.name.trim().length < 2) e.name = 'Enter a name of at least two characters.';
    if (!c.email.trim()) e.email = 'Enter an email address.';
    else if (!EMAIL.test(c.email.trim())) e.email = 'That address is missing an @ or a domain, for example name@example.com.';
    if (c.phone.trim() && c.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter at least seven digits, or leave this empty.';
    if (!c.consent) e.consent = 'Please confirm you understand this is a demonstration.';
    return e;
  };
  const setField = <K extends keyof typeof contact>(key: K, value: (typeof contact)[K]) => {
    const next = { ...contact, [key]: value };
    setContact(next);
    if (tried) setErrors(validate(next));
  };

  const next = () => {
    if (step === 0 && !doctorId) return setHint('Choose a specialist to continue.');
    if (step === 1 && !visit) return setHint('Choose how you would like to meet.');
    if (step === 2 && !date) return setHint('Choose a date to see the available times.');
    if (step === 2 && !time) return setHint('Choose a time to continue.');
    setHint('');
    setStep((s) => s + 1);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validate();
    setErrors(found);
    const first = (['name', 'email', 'phone', 'consent'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!d || !visit) return;
    dispatch({ type: 'appointment/create', doctorId: d.id, visit, date, time, reason: contact.reason });
    setDone({ ref: `VT-${String(Math.floor(hash01(`${d.id}${date}${time}${state.seq}`) * 9000) + 1000)}` });
    toast('Request received — simulated, no clinic contacted');
  };

  const reset = () => {
    setDoctorId('');
    setVisit('');
    setDate('');
    setTime('');
    setStep(0);
    setContact({ name: '', email: '', phone: '', reason: REASONS[0], consent: false });
    setErrors({});
    setTried(false);
    setDone(null);
  };

  const summary = (
    <dl className="grid grid-cols-1 gap-3.5 text-sm" data-testid="booking-summary">
      <div className="flex items-center gap-3">
        {d ? <Avatar src={face(d.id)} size="h-12 w-12" /> : <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-white/10"><Icon name="user" /></span>}
        <div className="min-w-0">
          <dt className="text-white/60">Specialist</dt>
          <dd className="truncate font-semibold">{d ? d.name : 'Not chosen yet'}</dd>
        </div>
      </div>
      {(
        [
          ['Visit type', visit ? VISIT_TYPES[visit].label : 'Not chosen yet', visit ? VISIT_ICON[visit] : 'video'],
          ['Date', date ? dateLong(date) : 'Not chosen yet', 'calendar'],
          ['Time', time ? time12(time) : 'Not chosen yet', 'clock'],
        ] as const
      ).map(([k, v, icon]) => (
        <div key={k} className="flex items-center gap-3">
          <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-white/10">
            <Icon name={icon} />
          </span>
          <div className="min-w-0">
            <dt className="text-white/60">{k}</dt>
            <dd className="truncate font-semibold">{v}</dd>
          </div>
        </div>
      ))}
    </dl>
  );

  if (done && d && visit) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className={`grid grid-cols-1 gap-8 ${variant === 'section' ? 'card p-6 md:grid-cols-[1fr_auto] md:items-center md:p-10' : ''}`} role="status" data-testid="booking-done">
        <div>
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }} className="grid h-16 w-16 place-items-center rounded-full bg-mint text-deep">
            <Icon name="check" className="h-7 w-7" strokeWidth={2.4} />
          </motion.span>
          <h3 className="display mt-6 text-[clamp(1.8rem,4vw,2.6rem)]">Request received.</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-slate">
            This is a demonstration: no clinic was contacted and no real appointment exists. On a live platform, {d.name.replace('Dr. ', 'Dr. ')} would now confirm the time with you.
          </p>
          <dl className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 rounded-3xl bg-ice p-5 text-sm">
            <div>
              <dt className="text-slate">Reference</dt>
              <dd className="nums mt-0.5 font-semibold" data-testid="booking-ref">{done.ref}</dd>
            </div>
            <div>
              <dt className="text-slate">Specialist</dt>
              <dd className="mt-0.5 font-semibold">{d.name}</dd>
            </div>
            <div>
              <dt className="text-slate">When</dt>
              <dd className="mt-0.5 font-semibold">
                {dateLong(date)}, {time12(time)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">How</dt>
              <dd className="mt-0.5 font-semibold">{VISIT_TYPES[visit].label}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[0.8125rem] text-slate">Your contact details were not saved or sent anywhere.</p>
        </div>
        <div className="flex flex-col gap-2.5 md:min-w-[15rem]">
          {onViewPortal ? (
            <button type="button" onClick={onViewPortal} className="btn btn-deep">
              See your appointments <Icon name="arrowRight" className="go h-4 w-4" />
            </button>
          ) : (
            <Link to="/portal/appointments" className="btn btn-deep">
              See it in the patient portal <Icon name="arrowRight" className="go h-4 w-4" />
            </Link>
          )}
          <button type="button" onClick={reset} className="btn btn-soft">
            Book another visit
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={variant === 'section' ? 'grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]' : ''} data-testid="booking" data-step={step}>
      <div className={variant === 'section' ? 'card min-w-0 p-5 sm:p-8' : 'min-w-0'}>
        {/* progress */}
        <ol className="flex items-center gap-1.5 sm:gap-2.5" aria-label="Booking steps">
          {STEPS.map((label, i) => {
            const state2 = i < step ? 'done' : i === step ? 'current' : 'todo';
            return (
              <li key={label} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
                <button type="button" disabled={i > step} onClick={() => { setHint(''); setStep(i); }} aria-current={i === step ? 'step' : undefined} aria-label={`Step ${i + 1}: ${label}${state2 === 'done' ? ', completed' : ''}`} className="flex min-w-0 items-center gap-2 rounded-full text-left disabled:cursor-default">
                  <span className={`grid h-9 w-9 flex-none place-items-center rounded-full text-sm font-bold transition-colors duration-300 ${state2 === 'done' ? 'bg-mint text-deep' : state2 === 'current' ? 'bg-deep text-white' : 'bg-frost text-slate'}`}>
                    {state2 === 'done' ? <Icon name="check" className="h-4 w-4" strokeWidth={2.6} /> : i + 1}
                  </span>
                  <span className={`hidden truncate text-sm font-semibold md:block ${state2 === 'todo' ? 'text-slate' : ''}`}>{label}</span>
                </button>
                {i < STEPS.length - 1 && <span className={`h-0.5 min-w-3 flex-1 rounded-full transition-colors duration-500 ${i < step ? 'bg-mint' : 'bg-frost'}`} />}
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.35, ease: EASE }} className="mt-7">
            {step === 0 && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h3 className="title text-[1.5rem]">Choose a specialist</h3>
                  <select aria-label="Filter specialists by specialty" className="field !min-h-10 !w-auto !rounded-full !py-1.5" value={filter} onChange={(e) => setFilter(e.target.value as Specialty | 'all')}>
                    <option value="all">All specialties</option>
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div role="radiogroup" aria-label="Specialist" className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {list.map((x) => {
                    const on = x.id === doctorId;
                    return (
                      <button key={x.id} type="button" role="radio" aria-checked={on} onClick={() => pickDoctor(x.id)} className={`flex items-center gap-3 rounded-3xl p-2.5 pr-4 text-left transition-all duration-300 ${on ? 'bg-deep text-white shadow-[var(--shadow-soft)]' : 'bg-ice hover:bg-frost'}`}>
                        <Avatar src={face(x.id)} size="h-14 w-14" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{x.name}</span>
                          <span className={`block truncate text-[0.8125rem] ${on ? 'text-white/75' : 'text-slate'}`}>
                            {x.specialty} · {availabilityLabel(nextAvailable(x, (dt) => takenTimes(state, x.id, dt))).replace('Available ', '').replace('Next: ', '')}
                          </span>
                        </span>
                        <span className={`grid h-6 w-6 flex-none place-items-center rounded-full transition-colors ${on ? 'bg-mint text-deep' : 'bg-white text-transparent'}`}>
                          <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.8} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && d && (
              <div>
                <h3 className="title text-[1.5rem]">How would you like to meet {d.name}?</h3>
                <div role="radiogroup" aria-label="Visit type" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(Object.keys(VISIT_TYPES) as VisitType[]).map((v) => {
                    const offered = d.visitTypes.includes(v);
                    const on = visit === v;
                    return (
                      <button key={v} type="button" role="radio" aria-checked={on} disabled={!offered} onClick={() => { setVisit(v); setHint(''); }} className={`flex flex-col rounded-3xl p-5 text-left transition-all duration-300 disabled:opacity-45 ${on ? 'bg-deep text-white shadow-[var(--shadow-soft)]' : 'bg-ice enabled:hover:bg-frost'}`}>
                        <span className={`grid h-12 w-12 place-items-center rounded-2xl ${on ? 'bg-mint text-deep' : 'bg-white text-deep'}`}>
                          <Icon name={VISIT_ICON[v]} />
                        </span>
                        <span className="mt-4 font-semibold">{VISIT_TYPES[v].label}</span>
                        <span className={`mt-1 text-[0.8125rem] leading-relaxed ${on ? 'text-white/75' : 'text-slate'}`}>{offered ? VISIT_TYPES[v].text : 'Not offered by this specialist.'}</span>
                        <span className={`mt-3 text-xs font-semibold ${on ? 'text-mint' : 'text-teal'}`}>About {VISIT_TYPES[v].minutes} minutes</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && d && (
              <div>
                <h3 className="title text-[1.5rem]">Pick a date and time</h3>
                <p className="mt-1 text-sm text-slate">Demonstration availability for the next two weeks.</p>
                <div role="radiogroup" aria-label="Date" className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-2 no-scrollbar sm:-mx-8 sm:px-8">
                  {dates.map((x) => {
                    const free = openDays[x] ?? 0;
                    const on = x === date;
                    return (
                      <button key={x} type="button" role="radio" aria-checked={on} disabled={free === 0} onClick={() => pickDate(x)} aria-label={`${dateLong(x)}, ${free === 0 ? 'no times' : `${free} times available`}`} data-date={x} className={`flex w-[4.25rem] flex-none flex-col items-center rounded-3xl py-3 transition-all duration-300 disabled:opacity-40 ${on ? 'bg-deep text-white shadow-[var(--shadow-soft)]' : 'bg-ice enabled:hover:bg-frost'}`}>
                        <span className={`text-xs font-semibold ${on ? 'text-white/75' : 'text-slate'}`}>{x === TODAY ? 'Today' : weekdayShort(x)}</span>
                        <span className="figure mt-0.5 text-[1.4rem] leading-tight">{dayOfMonth(x)}</span>
                        <span className={`text-xs ${on ? 'text-white/75' : 'text-slate'}`}>{monthShort(x)}</span>
                        <span className={`mt-1.5 h-1.5 w-1.5 rounded-full ${free === 0 ? 'bg-transparent' : on ? 'bg-mint' : 'bg-lagoon'}`} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-5 min-h-[9rem]" aria-live="polite">
                  {!date ? (
                    <p className="rounded-3xl bg-ice px-5 py-8 text-center text-sm text-slate">Choose a date to see the times {d.name} has open.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {(
                        [
                          ['Morning', slots.filter((t) => t < '12:00')],
                          ['Afternoon', slots.filter((t) => t >= '12:00' && t < '17:00')],
                          ['Evening', slots.filter((t) => t >= '17:00')],
                        ] as const
                      )
                        .filter(([, list2]) => list2.length)
                        .map(([label, list2]) => (
                          <div key={label} role="radiogroup" aria-label={`${label} times`}>
                            <p className="mb-2 text-[0.8125rem] font-semibold text-slate">{label}</p>
                            <div className="flex flex-wrap gap-2">
                              {list2.map((t) => (
                                <button key={t} type="button" role="radio" aria-checked={time === t} onClick={() => { setTime(t); setHint(''); }} data-time={t} className="chip !min-h-11 !px-4">
                                  {time12(t)}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 3 && d && (
              <form noValidate onSubmit={submit} id={`${uid}-form`} className="grid grid-cols-1 gap-4">
                <div>
                  <h3 className="title text-[1.5rem]">Your details</h3>
                  <DemoNote className="mt-2">Please use made-up details and no medical information. Nothing you type is saved or sent.</DemoNote>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor={`${uid}-name`} error={errors.name}>
                    <input id={`${uid}-name`} name="name" autoComplete="off" className="field" placeholder="Alex Sample" value={contact.name} onChange={(e) => setField('name', e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-name-error` : undefined} />
                  </Field>
                  <Field label="Email" htmlFor={`${uid}-email`} error={errors.email}>
                    <input id={`${uid}-email`} name="email" type="email" inputMode="email" autoComplete="off" className="field" placeholder="alex@example.com" value={contact.email} onChange={(e) => setField('email', e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-email-error` : undefined} />
                  </Field>
                  <Field label="Phone" htmlFor={`${uid}-phone`} error={errors.phone} optional>
                    <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="off" className="field" placeholder="(555) 010-0100" value={contact.phone} onChange={(e) => setField('phone', e.target.value)} aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? `${uid}-phone-error` : undefined} />
                  </Field>
                  <Field label="Reason for the visit" htmlFor={`${uid}-reason`}>
                    <select id={`${uid}-reason`} name="reason" className="field" value={contact.reason} onChange={(e) => setField('reason', e.target.value)}>
                      {REASONS.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-ice p-4 text-sm leading-relaxed">
                    <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 flex-none accent-[var(--color-teal)]" checked={contact.consent} onChange={(e) => setField('consent', e.target.checked)} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? `${uid}-consent-error` : undefined} />
                    <span>I understand Vitalora is a demonstration, not a healthcare provider, and that this request books nothing.</span>
                  </label>
                  {errors.consent && (
                    <p id={`${uid}-consent-error`} role="alert" className="mt-1.5 text-sm font-medium text-coral">
                      {errors.consent}
                    </p>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => { setHint(''); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0} className="btn btn-ghost btn-sm disabled:invisible">
            <Icon name="arrowLeft" className="h-4 w-4" /> Back
          </button>
          <div className="flex items-center gap-3">
            {hint && (
              <p role="alert" className="text-sm font-medium text-coral">
                {hint}
              </p>
            )}
            {step < 3 ? (
              <button type="button" onClick={next} className="btn btn-deep">
                Continue <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
            ) : (
              <button type="submit" form={`${uid}-form`} className="btn btn-deep">
                Send request <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {variant === 'section' ? (
        <aside className="on-deep leaf-r relative self-start overflow-clip bg-deep p-6 text-white lg:sticky lg:top-28" aria-label="Your request so far">
          <span className="wash-mint pointer-events-none absolute -right-16 -top-16 h-48 w-48 opacity-40" />
          <h3 className="title relative text-[1.25rem]">Your request</h3>
          <div className="relative mt-5">{summary}</div>
          <DemoNote light className="relative mt-6">
            A simulated request. No clinic is contacted.
          </DemoNote>
        </aside>
      ) : null}
    </div>
  );
}
