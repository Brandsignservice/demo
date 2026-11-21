import { useId, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Icon, type IconName } from '../../components/ui/Icon';
import { DemoNote, Dialog, Field, Segmented, Switch } from '../../components/ui/kit';
import { PLANS, annualTotal, perMonth, type PlanId } from '../../data/plans';
import { DEMO_NOW } from '../../data/seed';
import { money, relativeTime } from '../../lib/format';
import { useDemo, type Prefs } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Card, CardHead, Page, rise } from '../widgets';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PREFS: { key: keyof Prefs; label: string; text: string; group: 'prefs' | 'security' }[] = [
  { key: 'hideBalances', label: 'Hide balances', text: 'Blur amounts across the dashboard until you choose to show them.', group: 'prefs' },
  { key: 'notifyPayments', label: 'Payment alerts', text: 'Tell me whenever money moves in or out.', group: 'prefs' },
  { key: 'notifyInsights', label: 'Spending insights', text: 'Point out unusual spending and budget progress.', group: 'prefs' },
  { key: 'weeklyDigest', label: 'Weekly digest', text: 'A short summary every Monday morning.', group: 'prefs' },
  { key: 'twoStep', label: 'Two-step sign-in', text: 'Ask for a one-time code as well as a passcode on new devices.', group: 'security' },
  { key: 'biometric', label: 'Biometric unlock', text: 'Open the app with a fingerprint or face instead of a passcode.', group: 'security' },
  { key: 'notifySecurity', label: 'Security alerts', text: 'Tell me about new sign-ins and changes to my cards.', group: 'security' },
];

export default function Settings() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const dirty = name.trim() !== state.profile.name || email.trim() !== state.profile.email;
  const initials = (name.trim() || 'M').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = 'Enter a name of at least two characters.';
    if (!email.trim()) found.email = 'Enter an email address.';
    else if (!EMAIL.test(email.trim())) found.email = 'That email address is missing an @ or a domain.';
    setErrors(found);
    if (found.name || found.email) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${found.name ? 'name' : 'email'}"]`)?.focus();
      return;
    }
    dispatch({ type: 'profile', name: name.trim(), email: email.trim() });
    toast('Profile saved');
  };

  const activity: { icon: IconName; title: string; when: string }[] = [
    ...state.notices.filter((n) => n.kind === 'security' || n.kind === 'card').slice(0, 4).map((n) => ({ icon: (n.kind === 'card' ? 'card' : 'shield') as IconName, title: n.title, when: relativeTime(n.at, DEMO_NOW) })),
    { icon: 'lock', title: 'Passcode changed', when: '2 Nov' },
    { icon: 'phone', title: 'This device was added', when: '14 Jun' },
  ];

  const toggle = (key: keyof Prefs, label: string) => (v: boolean) => {
    dispatch({ type: 'pref', key, value: v });
    toast(`${label} ${v ? 'on' : 'off'}`);
  };

  return (
    <Page>
      <Card className="xl:col-span-7" label="Profile">
        <CardHead title="Profile" hint="A fictional account holder. Change the details to see them across the dashboard and on the cards." />
        <form noValidate onSubmit={save} className="grid gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 flex-none place-items-center rounded-full bg-forest font-[family-name:var(--font-display)] text-xl font-semibold text-volt">{initials}</span>
            <div className="min-w-0">
              <p className="truncate text-[1.0625rem] font-semibold">{state.profile.name}</p>
              <p className="truncate text-sm text-fog">{state.profile.email}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor={`${uid}-name`} error={errors.name}>
              <input id={`${uid}-name`} name="name" autoComplete="off" maxLength={40} className="field" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-name-error` : undefined} />
            </Field>
            <Field label="Email" htmlFor={`${uid}-email`} error={errors.email}>
              <input id={`${uid}-email`} name="email" type="email" inputMode="email" autoComplete="off" className="field" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-email-error` : undefined} />
            </Field>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DemoNote>Stored only in this browser.</DemoNote>
            <div className="flex gap-2">
              <button type="button" disabled={!dirty} onClick={() => { setName(state.profile.name); setEmail(state.profile.email); setErrors({}); }} className="btn btn-line btn-sm">
                Discard
              </button>
              <button type="submit" disabled={!dirty} className="btn btn-forest btn-sm">
                Save profile
              </button>
            </div>
          </div>
        </form>
      </Card>

      <Card className="xl:col-span-5" label="Plan">
        <CardHead title="Plan" hint="Switching is instant in the demo. Nothing is charged.">
          <Segmented label="Billing period" size="sm" value={state.billing} onChange={(billing) => dispatch({ type: 'plan', plan: state.plan, billing })} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual' }]} />
        </CardHead>
        <div role="radiogroup" aria-label="Plan" className="grid gap-2.5">
          {PLANS.map((p) => {
            const on = p.id === state.plan;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (on) return;
                  dispatch({ type: 'plan', plan: p.id as PlanId });
                  toast(`Switched to ${p.name} — simulated, nothing charged`);
                }}
                className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-colors ${on ? 'border-forest bg-forest text-white' : 'border-line bg-white hover:border-ink/40'}`}
              >
                <span className={`grid h-5 w-5 flex-none place-items-center rounded-full border-2 ${on ? 'border-volt' : 'border-ink/30'}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-volt" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.name}</span>
                  <span className={`block truncate text-[0.8125rem] ${on ? 'text-white/70' : 'text-fog'}`}>{p.cards}</span>
                </span>
                <span className="flex-none text-right">
                  <span className="figure block text-lg leading-tight">{p.monthly === 0 ? 'Free' : money(perMonth(p, state.billing), { whole: state.billing === 'monthly' })}</span>
                  {p.monthly > 0 && <span className={`block text-xs ${on ? 'text-white/70' : 'text-fog'}`}>{state.billing === 'annual' ? `${money(annualTotal(p), { whole: true })} a year` : 'a month'}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {(['prefs', 'security'] as const).map((group) => (
        <Card key={group} className="xl:col-span-6" label={group === 'prefs' ? 'Preferences' : 'Security'}>
          <CardHead title={group === 'prefs' ? 'Preferences' : 'Sign-in and security'} hint={group === 'security' ? 'These switches show how the controls would work. They do not secure a real account.' : undefined} />
          <ul className="divide-y divide-line">
            {PREFS.filter((p) => p.group === group).map((p) => (
              <li key={p.key} className="flex items-center justify-between gap-4 py-3.5">
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-semibold">{p.label}</span>
                  <span className="block text-[0.8125rem] text-fog">{p.text}</span>
                </span>
                <Switch label={p.label} checked={state.prefs[p.key]} onChange={toggle(p.key, p.label)} />
              </li>
            ))}
          </ul>
        </Card>
      ))}

      <Card className="xl:col-span-7" label="Recent account activity">
        <CardHead title="Recent account activity" hint="Simulated events. Freezing a card adds to this list." />
        <ul className="grid gap-1">
          {activity.map((a, i) => (
            <li key={`${a.title}-${i}`} className="flex items-center gap-3 rounded-2xl px-1 py-2">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-mist text-ink">
                <Icon name={a.icon} className="h-[1.05rem] w-[1.05rem]" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-medium">{a.title}</span>
              <span className="flex-none text-[0.8125rem] text-fog">{a.when}</span>
            </li>
          ))}
        </ul>
      </Card>

      <motion.section variants={rise} aria-label="Demo data" className="panel min-w-0 p-5 md:p-6 xl:col-span-5">
        <h2 className="title text-[1.125rem]">Demo data</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-fog">Goals, budgets, card settings, categories you changed and your profile are kept in this browser so the demo remembers you. Reset to start again from the original sample data.</p>
        <button type="button" onClick={() => setConfirmReset(true)} className="btn btn-danger btn-sm mt-5">
          <Icon name="refresh" className="h-4 w-4" /> Reset demo data
        </button>
      </motion.section>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset the demo?" width="sm:max-w-md">
        <p className="text-fog">Everything you changed goes back to the original sample data: goals, budgets, cards, notifications and profile.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-line btn-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'reset' });
              setName('Alex Morgan');
              setEmail('alex.morgan@example.com');
              setErrors({});
              setConfirmReset(false);
              toast('Demo data reset', 'info');
            }}
            className="btn btn-danger btn-sm"
          >
            Reset everything
          </button>
        </div>
      </Dialog>
    </Page>
  );
}
