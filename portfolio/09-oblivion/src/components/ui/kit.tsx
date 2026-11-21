// Shared controls: segmented control, counting and rolling numbers, meter, dialog, form field.
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { Icon } from './Icon';

export const SNAP = [0.2, 0.9, 0.1, 1] as const;
export const POWER = [0.7, 0, 0.2, 1] as const;

/* --------------------------------------------------------------- segmented */
export function Segmented<T extends string | number>({ value, onChange, options, label, size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; size?: 'sm' | 'md' }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full bg-abyss p-1 shadow-[inset_0_0_0_1px_var(--color-line)]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)} className={`label relative transition-colors duration-200 ${size === 'sm' ? 'min-h-9 px-3' : 'min-h-10 px-4'} ${on ? 'text-void' : 'text-mist hover:text-bone'}`}>
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 bg-acid" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
            <span className="relative whitespace-nowrap">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- counting */
/** Counts up the first time it is seen, then glides between values. */
export function CountUp({ value, format = (n: number) => Math.round(n).toLocaleString('en-US'), className = '', duration = 1.6 }: { value: number; format?: (n: number) => string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const started = useRef(false);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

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
      duration: first ? duration : 0.6,
      ease: SNAP,
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce]);

  return (
    <span className={`nums ${className}`}>
      <span ref={ref} aria-hidden>
        {format(0)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/** A score that rolls: each digit is a strip that slides to its number. */
export function Roll({ value, digits = 2, className = '' }: { value: number; digits?: number; className?: string }) {
  const reduce = useReducedMotion();
  const text = String(Math.max(0, Math.round(value))).padStart(digits, '0');
  return (
    <span className={`nums inline-flex overflow-hidden leading-none ${className}`}>
      <span className="sr-only">{value}</span>
      {text.split('').map((d, i) => (
        <span key={`${i}-${text.length}`} className="relative inline-block h-[1em] overflow-hidden" aria-hidden>
          <span className="invisible">0</span>
          <motion.span className="absolute left-0 top-0 flex flex-col" initial={false} animate={{ y: `-${Number(d)}em` }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}>
            {'0123456789'.split('').map((n) => (
              <span key={n} className="block h-[1em]">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** A segmented progress bar. */
export function Meter({ value, color = 'var(--color-acid)', className = 'h-1.5', label }: { value: number; color?: string; className?: string; label?: string }) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div className={`relative overflow-hidden bg-white/8 ${className}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <motion.div className="h-full origin-left" style={{ background: color }} initial={false} animate={{ width: `${v * 100}%` }} transition={{ duration: 0.6, ease: SNAP }} />
    </div>
  );
}

/* --------------------------------------------------------------- scroll lock */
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

/* -------------------------------------------------------------------- dialog */
function DialogBody({ onClose, title, children, width, bare }: { onClose: () => void; title: string; children: ReactNode; width: string; bare: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useScrollLock();
  useRestoreFocus();
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" initial="closed" animate="open" exit="closed">
      <motion.div className="absolute inset-0 bg-void/80" variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain bg-panel shadow-[inset_0_0_0_1px_var(--color-line-2),0_30px_80px_-20px_rgb(139_71_255/0.45)] outline-none ${bare ? '' : 'p-5 sm:p-8'} ${width}`}
        variants={{ closed: { opacity: 0, y: 30, clipPath: 'inset(0 0 100% 0)' }, open: { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' } }}
        transition={{ duration: 0.4, ease: SNAP }}
      >
        <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-volt via-rage to-acid" aria-hidden />
        {bare ? (
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center bg-void/80 text-bone transition-colors hover:bg-rage hover:text-void">
            <Icon name="x" />
          </button>
        ) : (
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="title text-[1.7rem]">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-2 grid h-11 w-11 flex-none place-items-center text-mist transition-colors hover:bg-white/8 hover:text-bone">
              <Icon name="x" />
            </button>
          </div>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Dialogs are drawn on the body, so no animated or clipped ancestor can trap them under other layers. */
export function Dialog({ open, onClose, title, children, width = 'sm:max-w-lg', bare = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: string; bare?: boolean }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <DialogBody key="dialog" onClose={onClose} title={title} width={width} bare={bare}>
          {children}
        </DialogBody>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------------------------------------------------------------- form field */
export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label mb-2 block text-mist">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rage-hi">
          <Icon name="info" className="mt-0.5 h-4 w-4 flex-none" /> {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[0.8125rem] text-mist">{hint}</p>
      ) : null}
    </div>
  );
}

/** The small print that keeps the concept honest. */
export function ConceptNote({ children = 'Concept data for demonstration only.', className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <p className={`flex items-start gap-2 text-[0.8125rem] leading-relaxed text-mist ${className}`}>
      <span className="tag tag-plain mt-px flex-none">Concept</span>
      <span>{children}</span>
    </p>
  );
}

/** Corner brackets that frame a block like a targeting reticle. */
export function Brackets({ className = 'text-line-2', size = 12 }: { className?: string; size?: number }) {
  const s = { width: size, height: size };
  return (
    <span className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <span className="absolute left-0 top-0 border-l-2 border-t-2 border-current" style={s} />
      <span className="absolute right-0 top-0 border-r-2 border-t-2 border-current" style={s} />
      <span className="absolute bottom-0 left-0 border-b-2 border-l-2 border-current" style={s} />
      <span className="absolute bottom-0 right-0 border-b-2 border-r-2 border-current" style={s} />
    </span>
  );
}
