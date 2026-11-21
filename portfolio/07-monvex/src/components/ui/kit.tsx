// Small shared controls: switch, segmented control, money, counting numbers, progress ring, dialog and drawer.
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { money } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { Icon } from './Icon';

export const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ switch */
export function Switch({ checked, onChange, label, disabled = false, dark = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; dark?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 flex-none rounded-full transition-colors duration-300 disabled:opacity-40 ${checked ? (dark ? 'bg-volt' : 'bg-jade-ink') : dark ? 'bg-white/20' : 'bg-ink/15'}`}
    >
      <span className={`absolute left-1 top-1 h-5 w-5 rounded-full shadow-sm transition-transform duration-300 ease-[var(--ease-out-quint)] ${checked ? 'translate-x-5' : ''} ${dark && checked ? 'bg-night' : 'bg-white'}`} />
    </button>
  );
}

/* --------------------------------------------------------------- segmented */
export function Segmented<T extends string>({ value, onChange, options, label, dark = false, size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; dark?: boolean; size?: 'sm' | 'md' }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex max-w-full rounded-full p-1 ${dark ? 'bg-white/10' : 'bg-ink/[0.06]'}`}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative rounded-full font-semibold transition-colors ${size === 'sm' ? 'min-h-8 px-3 text-[0.8125rem]' : 'min-h-9 px-4 text-sm'} ${on ? (dark ? 'text-night' : 'text-white') : dark ? 'text-white/70 hover:text-white' : 'text-fog hover:text-ink'}`}
          >
            {on && <motion.span layoutId={`seg-${id}`} className={`absolute inset-0 rounded-full ${dark ? 'bg-volt' : 'bg-forest'}`} transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------- money */
/** An amount that respects the "hide balances" preference. */
export function Money({ value, sign, whole, className = '', sensitive = true }: { value: number; sign?: boolean; whole?: boolean; className?: string; sensitive?: boolean }) {
  const { state } = useDemo();
  const hidden = sensitive && state.prefs.hideBalances;
  return (
    <span className={`nums ${hidden ? 'veil' : ''} ${className}`} aria-label={hidden ? 'Hidden amount' : undefined}>
      {money(value, { sign, whole })}
    </span>
  );
}

/** Counts up from zero the first time it is seen, then glides between values. */
export function CountUp({ value, format = (n: number) => money(n), className = '', sensitive = false }: { value: number; format?: (n: number) => string; className?: string; sensitive?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const started = useRef(false);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const { state } = useDemo();
  const hidden = sensitive && state.prefs.hideBalances;

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) {
      shown.current = value;
      el.textContent = format(value);
      return;
    }
    const first = !started.current;
    started.current = true;
    const controls = animate(shown.current, value, {
      duration: first ? 1.3 : 0.7,
      ease: EASE,
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce]);

  return (
    <span className={`nums ${hidden ? 'veil' : ''} ${className}`}>
      <span ref={ref} aria-hidden>
        {format(0)}
      </span>
      <span className="sr-only">{hidden ? 'Hidden amount' : format(value)}</span>
    </span>
  );
}

/* ----------------------------------------------------------- progress ring */
export function ProgressRing({ value, size = 96, stroke = 9, color = 'var(--color-jade)', track = 'rgb(11 31 23 / 0.08)', children, label }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="relative flex-none" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(v)}% complete`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ scroll lock */
let locks = 0;
function useScrollLock() {
  useEffect(() => {
    locks++;
    document.documentElement.classList.add('locked');
    return () => {
      locks--;
      if (locks === 0) document.documentElement.classList.remove('locked');
    };
  }, []);
}

function useRestoreFocus() {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      if (opener && document.contains(opener)) window.setTimeout(() => opener.focus({ preventScroll: true }), 40);
    };
  }, []);
}

/* ------------------------------------------------------------------ dialog */
function DialogBody({ onClose, title, children, width }: { onClose: () => void; title: string; children: ReactNode; width: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useScrollLock();
  useRestoreFocus();
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" initial="closed" animate="open" exit="closed">
      <motion.div className="absolute inset-0 bg-night/55" variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-paper p-5 shadow-[0_30px_80px_-24px_rgb(4_19_14/0.55)] outline-none sm:rounded-[1.75rem] sm:p-7 ${width}`}
        variants={{ closed: { opacity: 0, y: 28, scale: 0.97 }, open: { opacity: 1, y: 0, scale: 1 } }}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="title text-[1.5rem]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid h-10 w-10 flex-none place-items-center rounded-full text-fog transition-colors hover:bg-ink/[0.06] hover:text-ink">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Dialog({ open, onClose, title, children, width = 'sm:max-w-lg' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: string }) {
  return <AnimatePresence>{open && <DialogBody key="dialog" onClose={onClose} title={title} width={width}>{children}</DialogBody>}</AnimatePresence>;
}

/* ------------------------------------------------------------------ drawer */
function DrawerBody({ onClose, title, children, footer }: { onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useScrollLock();
  useRestoreFocus();
  return (
    <motion.div className="fixed inset-0 z-[90] flex justify-end" initial="closed" animate="open" exit="closed">
      <motion.div className="absolute inset-0 bg-night/45" variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden />
      <motion.aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative flex h-full w-full max-w-[27rem] flex-col bg-paper shadow-[-24px_0_60px_-30px_rgb(4_19_14/0.5)] outline-none sm:rounded-l-[1.75rem]"
        variants={{ closed: { x: '100%' }, open: { x: 0 } }}
        transition={{ type: 'spring', stiffness: 360, damping: 38 }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="title text-[1.35rem]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close panel" className="grid h-10 w-10 flex-none place-items-center rounded-full text-fog transition-colors hover:bg-ink/[0.06] hover:text-ink">
            <Icon name="x" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="border-t border-line px-5 py-4 sm:px-6">{footer}</div>}
      </motion.aside>
    </motion.div>
  );
}

export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  return <AnimatePresence>{open && <DrawerBody key="drawer" onClose={onClose} title={title} footer={footer}>{children}</DrawerBody>}</AnimatePresence>;
}

/* ------------------------------------------------------------- form field */
export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[0.8125rem] font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-coral">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[0.8125rem] text-fog">{hint}</p>
      ) : null}
    </div>
  );
}

/** The small print that keeps the concept honest. */
export function DemoNote({ children = 'Simulated data — no real money moves.', dark = false }: { children?: ReactNode; dark?: boolean }) {
  return (
    <p className={`inline-flex items-center gap-2 text-[0.8125rem] ${dark ? 'text-white/70' : 'text-fog'}`}>
      <span className={`h-1.5 w-1.5 flex-none rounded-full ${dark ? 'bg-volt' : 'bg-jade'}`} />
      {children}
    </p>
  );
}
