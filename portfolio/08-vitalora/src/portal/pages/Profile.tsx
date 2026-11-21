// Profile and settings: the sample patient's details, notification and display preferences, and a reset.
import { useId, useState, type FormEvent } from 'react';
import { Icon } from '../../components/ui/Icon';
import { DemoNote, Dialog, Field, Switch } from '../../components/ui/kit';
import { LANGUAGES, seedProfile, type Profile as ProfileData } from '../../data/patient';
import { useDemo, type Prefs } from '../../store/demo';
import { useToast } from '../../store/toast';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Errors = Partial<Record<keyof ProfileData, string>>;

function validate(p: ProfileData): Errors {
  const e: Errors = {};
  if (p.name.trim().length < 2) e.name = 'Enter a name of at least two characters.';
  if (!p.preferred.trim()) e.preferred = 'Enter the name you would like to be greeted with.';
  if (!p.email.trim()) e.email = 'Enter an email address.';
  else if (!EMAIL.test(p.email.trim())) e.email = 'That address is missing an @ or a domain, for example name@example.com.';
  if (p.phone.trim() && p.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter at least seven digits, or leave this empty.';
  return e;
}

const PREFS: { group: string; items: { key: keyof Prefs; label: string; text: string }[] }[] = [
  {
    group: 'Notifications',
    items: [
      { key: 'remindAppointments', label: 'Appointment reminders', text: 'A nudge the day before each visit.' },
      { key: 'remindMedications', label: 'Medication reminders', text: 'A prompt at the time you chose.' },
      { key: 'labAlerts', label: 'Lab report alerts', text: 'Know when a new report is ready.' },
      { key: 'wellnessTips', label: 'Wellness tips', text: 'An occasional idea for your routine.' },
    ],
  },
  {
    group: 'Display and privacy',
    items: [
      { key: 'largeText', label: 'Larger text', text: 'Makes everything in the portal a size bigger.' },
      { key: 'hideValues', label: 'Hide health values', text: 'Keeps numbers out of sight on shared screens.' },
    ],
  },
];

export function Profile() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [draft, setDraft] = useState<ProfileData>(state.profile);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [resetting, setResetting] = useState(false);
  const dirty = (Object.keys(draft) as (keyof ProfileData)[]).some((k) => draft[k] !== state.profile[k]);

  const set = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (tried) setErrors(validate(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validate(draft);
    setErrors(found);
    const firstBad = (['name', 'preferred', 'email', 'phone'] as const).find((k) => found[k]);
    if (firstBad) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    const clean = { ...draft, name: draft.name.trim(), preferred: draft.preferred.trim(), email: draft.email.trim(), phone: draft.phone.trim() };
    dispatch({ type: 'profile', profile: clean });
    setDraft(clean);
    setTried(false);
    toast('Profile saved in this browser');
  };
  const input = (key: 'name' | 'preferred' | 'email' | 'phone', props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={`${uid}-${key}`} name={key} className="field" autoComplete="off" value={draft[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={errors[key] ? true : undefined} aria-describedby={errors[key] ? `${uid}-${key}-error` : undefined} {...props} />
  );
  const initials = (state.profile.name || 'Sample Patient')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-12">
      <section aria-label="Your details" className="card self-start p-5 md:p-7 xl:col-span-7">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 flex-none place-items-center rounded-full bg-gradient-to-br from-mint to-sky text-xl font-bold text-deep" aria-hidden>
            {initials}
          </span>
          <div className="min-w-0">
            <h2 className="title truncate text-[1.5rem]" data-testid="profile-name">
              {state.profile.name}
            </h2>
            <p className="flex flex-wrap items-center gap-2 text-sm text-slate">
              <span className="tag tag-amber">Sample patient</span> A made-up person for the demonstration
            </p>
          </div>
        </div>

        <form noValidate onSubmit={submit} className="mt-6 grid grid-cols-1 gap-4" data-testid="profile-form">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor={`${uid}-name`} error={errors.name}>
              {input('name')}
            </Field>
            <Field label="Preferred name" htmlFor={`${uid}-preferred`} error={errors.preferred} hint="Used in the greeting on the overview.">
              {input('preferred')}
            </Field>
            <Field label="Email" htmlFor={`${uid}-email`} error={errors.email}>
              {input('email', { type: 'email', inputMode: 'email' })}
            </Field>
            <Field label="Phone" htmlFor={`${uid}-phone`} error={errors.phone} optional>
              {input('phone', { type: 'tel', inputMode: 'tel' })}
            </Field>
            <Field label="Language" htmlFor={`${uid}-language`} hint="A preference only: the demo itself stays in English.">
              <select id={`${uid}-language`} name="language" className="field" value={draft.language} onChange={(e) => set('language', e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
          </div>
          <DemoNote>Please keep to made-up details. Whatever you type is stored only in this browser and is never sent anywhere.</DemoNote>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={!dirty}
              onClick={() => {
                setDraft(state.profile);
                setErrors({});
                setTried(false);
              }}
              className="btn btn-ghost btn-sm"
            >
              Discard changes
            </button>
            <button type="submit" disabled={!dirty} className="btn btn-deep">
              Save changes
            </button>
          </div>
        </form>
      </section>

      <div className="grid grid-cols-1 content-start gap-4 md:gap-5 xl:col-span-5">
        <section aria-label="Preferences" className="card p-5 md:p-6">
          {PREFS.map((g, gi) => (
            <div key={g.group} className={gi ? 'mt-6 border-t border-line pt-5' : ''}>
              <h2 className="title text-[1.2rem]">{g.group}</h2>
              <ul className="mt-3 grid grid-cols-1 gap-1">
                {g.items.map((p) => (
                  <li key={p.key} className="flex items-center gap-4 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.9375rem] font-semibold">{p.label}</p>
                      <p className="text-[0.8125rem] text-slate">{p.text}</p>
                    </div>
                    <Switch checked={state.prefs[p.key]} onChange={(v) => dispatch({ type: 'pref', key: p.key, value: v })} label={p.label} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="mt-4 text-xs text-slate">Notification settings are remembered, but this demonstration never sends a message.</p>
        </section>

        <section aria-label="Demo data" className="leaf-r bg-sky-soft p-5 md:p-6">
          <h2 className="title text-[1.2rem] text-deep">Demo data</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-deep/80">Visits you request, doses you tick and goals you log are kept in this browser so the demo feels continuous. Start again whenever you like.</p>
          <button type="button" onClick={() => setResetting(true)} className="btn btn-soft btn-sm mt-4">
            <Icon name="refresh" className="h-4 w-4" /> Reset demo data
          </button>
        </section>
      </div>

      <Dialog open={resetting} onClose={() => setResetting(false)} title="Reset the demo?" width="sm:max-w-md">
        <p className="leading-relaxed text-slate">Everything returns to the original sample patient: profile, visits, reminders, goals, notifications and preferences.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => setResetting(false)} className="btn btn-ghost btn-sm">
            Keep my changes
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'reset' });
              setDraft(seedProfile());
              setErrors({});
              setTried(false);
              setResetting(false);
              toast('Demo data reset', 'info');
            }}
            className="btn btn-danger"
            data-testid="reset-confirm"
          >
            Reset everything
          </button>
        </div>
      </Dialog>
    </div>
  );
}
