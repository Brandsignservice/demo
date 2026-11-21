import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { lockScroll } from '../lib/scroll';
import { Button } from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  wide?: boolean;
}

/** Accessible modal: focus trap, Escape, scroll lock, focus restore. */
function Modal({ open, onClose, label, children, wide = false }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const focusables = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter(
        (el) => !el.hasAttribute('disabled'),
      );
    const raf = requestAnimationFrame(() => (focusables()[1] ?? focusables()[0] ?? panel.current)?.focus());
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
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <div className="absolute inset-0 bg-void/85 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            data-lenis-prevent
            className={`relative max-h-[94svh] w-full overflow-y-auto border border-white/12 bg-carbon outline-none ${wide ? 'sm:max-w-5xl' : 'sm:max-w-lg'}`}
            initial={{ y: 50, opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-red" aria-hidden="true" />
            <button type="button" onClick={onClose} aria-label="Close dialog" className="group absolute right-4 top-4 z-10 grid size-10 place-items-center">
              <span className="absolute h-px w-6 rotate-45 bg-white transition-colors group-hover:bg-red" />
              <span className="absolute h-px w-6 -rotate-45 bg-white transition-colors group-hover:bg-red" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const EXPERIENCES = [
  { id: 'viewing', title: 'Private viewing', note: 'One-to-one with the V12, at an atelier near you.' },
  { id: 'track', title: 'Track day', note: 'A day at Autodromo di Modena with our test drivers.' },
  { id: 'atelier', title: 'Atelier commission', note: 'Specify your car with the design studio.' },
] as const;

const fieldCls =
  'w-full border-0 border-b border-white/20 bg-transparent px-0 py-3 text-base text-white placeholder:text-ash transition-colors focus:border-red focus:outline-none focus:ring-0';

export function RequestDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [experience, setExperience] = useState<(typeof EXPERIENCES)[number]['id']>('viewing');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [ref, setRef] = useState<string | null>(null);
  const id = useId();

  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => {
      setRef(null);
      setErrors({});
    }, 500);
    return () => window.clearTimeout(t);
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Please tell us your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'Please enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setRef(`VX-${String(Math.floor(1000 + Math.random() * 9000))}`);
  };

  const chosen = EXPERIENCES.find((x) => x.id === experience)!;

  return (
    <Modal open={open} onClose={onClose} label="Request an exclusive experience" wide>
      <div className="grid md:grid-cols-[0.82fr_1.18fr]">
        <div className="relative hidden min-h-[34rem] overflow-hidden md:block">
          <img src="/images/gallery-5-800.webp" alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon via-transparent to-carbon/40" />
          <div className="absolute inset-x-7 bottom-7">
            <p className="label !text-red">N° 001 — 099</p>
            <p className="display metal mt-3 text-5xl">By invitation.</p>
          </div>
        </div>

        <div className="p-7 sm:p-11">
          <AnimatePresence mode="wait">
            {ref ? (
              <motion.div key="done" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }} className="flex min-h-[28rem] flex-col justify-center" aria-live="polite">
                <p className="label !text-red">Request received</p>
                <p className="display metal mt-5 text-6xl sm:text-7xl">The road is yours.</p>
                <p className="mt-6 max-w-sm text-[0.95rem] font-300 leading-relaxed text-silver">
                  Thank you, {name.trim().split(' ')[0]}. Reference <span className="tabular font-500 text-white">{ref}</span> is reserved for your {chosen.title.toLowerCase()}. A VELOX
                  concierge will write to <span className="text-white">{email}</span> within two working days.
                </p>
                <div className="mt-9">
                  <Button variant="line" onClick={onClose}>
                    Return to the machine
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                <p className="label !text-red">Exclusive invitation</p>
                <h2 className="display mt-5 text-5xl sm:text-6xl">
                  Request your <span className="metal">experience.</span>
                </h2>

                <fieldset className="mt-8">
                  <legend className="label mb-3">Experience</legend>
                  <div role="radiogroup" aria-label="Experience" className="grid gap-px bg-white/10 sm:grid-cols-3">
                    {EXPERIENCES.map((x) => {
                      const on = x.id === experience;
                      return (
                        <button
                          key={x.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setExperience(x.id)}
                          className={`relative p-4 text-left transition-colors duration-300 ${on ? 'bg-graphite' : 'bg-carbon hover:bg-graphite/60'}`}
                        >
                          <span className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-red transition-transform duration-500 ease-out ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                          <span className="font-display text-xl font-600 uppercase tracking-wide">{x.title}</span>
                          <span className="mt-1.5 block text-xs font-300 leading-snug text-steel">{x.note}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${id}-name`} className="label block">
                      Full name
                    </label>
                    <input
                      id={`${id}-name`}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={`${id}-name-err`}
                      className={fieldCls}
                      placeholder="Your name"
                    />
                    <p id={`${id}-name-err`} role="alert" className="mt-1.5 min-h-4 text-xs text-red-hot">
                      {errors.name}
                    </p>
                  </div>
                  <div>
                    <label htmlFor={`${id}-email`} className="label block">
                      Email
                    </label>
                    <input
                      id={`${id}-email`}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={`${id}-email-err`}
                      className={fieldCls}
                      placeholder="you@domain.com"
                    />
                    <p id={`${id}-email-err`} role="alert" className="mt-1.5 min-h-4 text-xs text-red-hot">
                      {errors.email}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <Button type="submit" full>
                    Send request
                  </Button>
                </div>
                <p className="mt-5 text-[0.6875rem] font-300 leading-relaxed text-ash">
                  VELOX is a concept brand. This form is a demonstration — nothing is stored or sent.
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Modal>
  );
}

const NOTICES = {
  privacy: {
    title: 'Privacy',
    body: [
      'This website is a design and engineering concept. VELOX Automotive is a fictional company and no vehicle is offered for sale.',
      'The site sets no cookies, runs no analytics and transmits no form data — the request and newsletter forms live entirely in your browser.',
    ],
  },
  terms: {
    title: 'Terms',
    body: [
      'All specifications, performance figures, prices and locations are fictional concept data.',
      'The vehicle and every image of it are rendered procedurally for this project. Any resemblance to existing vehicles is coincidental.',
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
      <div className="p-7 sm:p-11">
        <p className="label !text-red">Legal</p>
        <h2 className="display mt-5 text-5xl">{n.title}</h2>
        {n.body.map((p) => (
          <p key={p} className="mt-4 text-[0.95rem] font-300 leading-relaxed text-silver">
            {p}
          </p>
        ))}
        <div className="mt-8">
          <Button variant="line" onClick={onClose}>
            Understood
          </Button>
        </div>
      </div>
    </Modal>
  );
}
