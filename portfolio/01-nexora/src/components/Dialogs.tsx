import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useExperience } from '../context/Experience';
import { lockScroll } from '../lib/scroll';
import { FINISHES, FINISH_ORDER, type FinishId } from '../lib/watch/finishes';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  wide?: boolean;
}

/** Accessible modal shell: focus trap, Escape to close, scroll lock, focus restore. */
function Modal({ open, onClose, label, children, wide = false }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const focusables = () =>
      Array.from(
        panel.current?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [],
      ).filter((el) => !el.hasAttribute('disabled'));
    const raf = requestAnimationFrame(() => (focusables()[0] ?? panel.current)?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-md" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            data-lenis-prevent
            className={`relative max-h-[92svh] w-full overflow-y-auto rounded-t-[1.75rem] border border-white/10 bg-coal shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] outline-none sm:rounded-[1.75rem] ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-white/15 bg-ink/60 text-bone backdrop-blur transition-colors hover:border-ember hover:text-ember"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */

export function ReserveDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { finish, setFinish } = useExperience();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState<string | null>(null);
  const emailId = useId();
  const f = FINISHES[finish];

  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => {
      setTicket(null);
      setError('');
    }, 500);
    return () => window.clearTimeout(t);
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setTicket(String(Math.floor(100 + Math.random() * 4800)).padStart(4, '0'));
  };

  return (
    <Modal open={open} onClose={onClose} label="Reserve NEXORA Series One" wide>
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden min-h-[30rem] overflow-hidden rounded-l-[1.75rem] bg-ink md:block">
          <div className="absolute inset-0 transition-colors duration-700" style={{ background: `radial-gradient(70% 55% at 50% 55%, ${f.glow}, transparent 70%)` }} />
          <AnimatePresence mode="wait">
            <motion.img
              key={f.id}
              src={f.image}
              alt={`NEXORA Series One in ${f.name}`}
              className="absolute inset-0 size-full object-contain p-8"
              initial={{ opacity: 0, scale: 0.94, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </AnimatePresence>
          <span className="eyebrow absolute bottom-6 left-6">Series One — {f.name}</span>
        </div>

        <div className="p-7 sm:p-10">
          <AnimatePresence mode="wait">
            {ticket ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="flex min-h-[24rem] flex-col justify-center"
                aria-live="polite"
              >
                <span className="eyebrow !text-ember">Reservation confirmed</span>
                <p className="headline mt-5 text-4xl sm:text-5xl">
                  Your time <span className="serif-accent text-ember">starts now.</span>
                </p>
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist">
                  Position <span className="tabular font-mono text-bone">N° {ticket}</span> is held for a Series One in {f.name}. We&rsquo;ll write to{' '}
                  <span className="text-bone">{email}</span> when your allocation opens.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 h-12 w-fit rounded-full border border-white/20 px-6 text-[0.6875rem] font-medium uppercase tracking-[0.16em] transition-colors hover:border-ember hover:text-ember"
                >
                  Continue exploring
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <span className="eyebrow !text-ember">Reserve — Spring 2027</span>
                <h2 className="headline mt-5 text-4xl sm:text-5xl">
                  Series One, <span className="serif-accent">held in your name.</span>
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
                  First edition of 5,000 pieces. No payment today — reserve a place in line and choose your finish.
                </p>

                <fieldset className="mt-8">
                  <legend className="eyebrow mb-3">Finish</legend>
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Finish">
                    {FINISH_ORDER.map((id: FinishId) => {
                      const item = FINISHES[id];
                      const selected = id === finish;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setFinish(id)}
                          className={`flex flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors duration-300 ${
                            selected ? 'border-ember bg-ember/[0.08]' : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <span className="size-7 rounded-full ring-1 ring-white/20" style={{ background: item.swatch }} />
                          <span>
                            <span className="block text-sm">{item.name}</span>
                            <span className="tabular block font-mono text-[0.6875rem] text-mist">{item.price}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-6">
                  <label htmlFor={emailId} className="eyebrow mb-3 block">
                    Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${emailId}-error` : undefined}
                    className="h-13 w-full rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5 text-base text-bone placeholder:text-fog transition-colors focus:border-ember focus:outline-none"
                  />
                  <p id={`${emailId}-error`} role="alert" className="mt-2 min-h-5 text-xs text-ember-hot">
                    {error}
                  </p>
                </div>

                <button
                  type="submit"
                  className="mt-2 flex h-14 w-full items-center justify-between rounded-full bg-ember pl-7 pr-2.5 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-ink shadow-[0_10px_40px_-8px_rgba(255,90,31,0.75)] transition-colors hover:bg-ember-hot"
                >
                  Reserve {f.name} — {f.price}
                  <span className="grid size-9 place-items-center rounded-full bg-ink text-ember">
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
                <p className="mt-4 text-[0.6875rem] leading-relaxed text-fog">
                  NEXORA is a concept brand. This form is a demonstration — nothing is stored or sent.
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */

const NOTICES = {
  privacy: {
    title: 'Privacy',
    body: [
      'This website is a design and engineering concept. NEXORA is a fictional brand and no product is offered for sale.',
      'The site sets no cookies, runs no analytics and sends no form data anywhere — the reservation and newsletter forms are demonstrations that live entirely in your browser.',
    ],
  },
  terms: {
    title: 'Terms',
    body: [
      'All specifications, prices, benchmarks and availability dates shown here are illustrative and part of a fictional product narrative.',
      'Product visuals are rendered procedurally in real time. Any resemblance to existing products is coincidental.',
    ],
  },
} as const;

export function NoticeDialog({ kind, onClose }: { kind: 'privacy' | 'terms' | null; onClose: () => void }) {
  const [last, setLast] = useState<'privacy' | 'terms'>('privacy');
  useEffect(() => {
    if (kind) setLast(kind);
  }, [kind]);
  const n = NOTICES[kind ?? last];
  return (
    <Modal open={kind !== null} onClose={onClose} label={n.title}>
      <div className="p-7 sm:p-10">
        <span className="eyebrow !text-ember">Legal</span>
        <h2 className="headline mt-5 text-4xl">{n.title}</h2>
        {n.body.map((p) => (
          <p key={p} className="mt-4 text-sm leading-relaxed text-mist">
            {p}
          </p>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="mt-8 h-12 rounded-full border border-white/20 px-6 text-[0.6875rem] font-medium uppercase tracking-[0.16em] transition-colors hover:border-ember hover:text-ember"
        >
          Understood
        </button>
      </div>
    </Modal>
  );
}
