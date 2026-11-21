import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Mark } from './Logo';
import { Arrow } from './Ui';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Shell({ titleId, onClose, children }: { titleId: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, true, onClose);
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <motion.div className="absolute inset-0 bg-void/75 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="panel relative max-h-[92dvh] w-full max-w-[32rem] overflow-y-auto overscroll-contain rounded-b-none bg-navy p-6 sm:rounded-[1.25rem] sm:p-9"
        initial={{ opacity: 0, y: 44, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        data-lenis-prevent
      >
        <div className="flex items-start justify-between">
          <Mark className="size-9" />
          <button type="button" className="eyebrow -mr-2 -mt-1 flex h-10 items-center gap-2 px-2 text-mist hover:text-snow" onClick={onClose}>
            Close
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

const SIZES = ['1–10 people', '11–50 people', '51–250 people', '251–1,000 people', 'More than 1,000'];

function AccessForm({ plan, billing, price, onClose }: { plan?: string; billing?: string; price?: string; onClose: () => void }) {
  const titleId = useId();
  const [values, setValues] = useState({ name: '', email: '', size: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const refs = { name: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null), size: useRef<HTMLSelectElement>(null) };

  const check = (v = values) => {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 2) e.name = 'Please tell us your name.';
    if (!v.email.trim()) e.email = 'Please enter your work email.';
    else if (!EMAIL.test(v.email.trim())) e.email = 'That address looks incomplete.';
    if (!v.size) e.size = 'Please choose a team size.';
    return e;
  };
  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (state !== 'idle') return;
    const e = check();
    setErrors(e);
    const first = (['name', 'email', 'size'] as const).find((k) => e[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setState('sending');
    window.setTimeout(() => setState('done'), 1100);
  };
  const set = (k: keyof typeof values, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: check(next)[k] ?? '' }));
  };

  return (
    <Shell titleId={titleId} onClose={onClose}>
      <AnimatePresence mode="wait" initial={false}>
        {state === 'done' ? (
          <motion.div key="done" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} role="status">
            <p className="eyebrow mt-7 text-mint">Request recorded · simulated</p>
            <h2 id={titleId} className="mt-3 font-[family-name:var(--font-display)] text-[1.9rem] font-semibold leading-tight tracking-tight">
              You are on the list, {values.name.trim().split(' ')[0]}.
            </h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-mist">
              SYNTRA AI is a concept, so nothing was sent or stored and no account was created{plan ? ` for the ${plan} plan` : ''}. In a real product, this is where onboarding would begin.
            </p>
            <button type="button" className="btn btn-primary mt-8" onClick={onClose}>
              Back to the site
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" noValidate onSubmit={submit} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
            <p className="eyebrow mt-7 text-violet-hi">{plan ? `${plan} plan${price ? ` · ${price}` : ''}${billing ? ` · billed ${billing}` : ''}` : 'Early access'}</p>
            <h2 id={titleId} className="mt-3 font-[family-name:var(--font-display)] text-[1.9rem] font-semibold leading-tight tracking-tight">
              {plan === 'Enterprise' ? 'Talk to the team.' : 'Start exploring SYNTRA.'}
            </h2>
            <p className="mt-3 text-[0.92rem] leading-relaxed text-mist">A demonstration form. It validates what you type and then confirms, without sending anything.</p>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor={`${titleId}-name`} className="eyebrow text-mist">
                  Name
                </label>
                <input ref={refs.name} id={`${titleId}-name`} className="field mt-2" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${titleId}-name-err` : undefined} placeholder="Ada Lovelace" />
                <p id={`${titleId}-name-err`} role="alert" className="mt-1.5 min-h-4 text-[0.78rem] text-rose">
                  {errors.name}
                </p>
              </div>
              <div>
                <label htmlFor={`${titleId}-email`} className="eyebrow text-mist">
                  Work email
                </label>
                <input ref={refs.email} id={`${titleId}-email`} type="email" className="field mt-2" autoComplete="email" inputMode="email" spellCheck={false} value={values.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${titleId}-email-err` : undefined} placeholder="ada@company.com" />
                <p id={`${titleId}-email-err`} role="alert" className="mt-1.5 min-h-4 text-[0.78rem] text-rose">
                  {errors.email}
                </p>
              </div>
              <div>
                <label htmlFor={`${titleId}-size`} className="eyebrow text-mist">
                  Team size
                </label>
                <select ref={refs.size} id={`${titleId}-size`} className="field mt-2 appearance-none" value={values.size} onChange={(e) => set('size', e.target.value)} aria-invalid={!!errors.size} aria-describedby={errors.size ? `${titleId}-size-err` : undefined}>
                  <option value="">Choose one</option>
                  {SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <p id={`${titleId}-size-err`} role="alert" className="mt-1.5 min-h-4 text-[0.78rem] text-rose">
                  {errors.size}
                </p>
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-4 w-full" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Request access'} <Arrow />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </Shell>
  );
}

function NoticeBody({ eyebrow, title, body, onClose }: { eyebrow?: string; title: string; body: ReactNode; onClose: () => void }) {
  const titleId = useId();
  return (
    <Shell titleId={titleId} onClose={onClose}>
      {eyebrow ? <p className="eyebrow mt-7 text-violet-hi">{eyebrow}</p> : null}
      <h2 id={titleId} className="mt-3 font-[family-name:var(--font-display)] text-[1.8rem] font-semibold leading-tight tracking-tight">
        {title}
      </h2>
      <div className="mt-4 space-y-3 text-[0.95rem] leading-relaxed text-mist">{body}</div>
      <button type="button" className="btn btn-ghost mt-8" onClick={onClose}>
        Understood
      </button>
    </Shell>
  );
}

/** Renders whichever dialog is open. */
export function Dialogs() {
  const { dialog, closeDialog } = useSite();
  return (
    <AnimatePresence>
      {dialog?.kind === 'access' ? <AccessForm key="access" plan={dialog.plan} billing={dialog.billing} price={dialog.price} onClose={closeDialog} /> : null}
      {dialog?.kind === 'notice' ? <NoticeBody key="notice" eyebrow={dialog.eyebrow} title={dialog.title} body={dialog.body} onClose={closeDialog} /> : null}
    </AnimatePresence>
  );
}
