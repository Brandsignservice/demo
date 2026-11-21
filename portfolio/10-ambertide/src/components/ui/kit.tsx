// Shared pieces: dialog, form field, stepper, reveal, and the printed decorations (stickers, waves, tape, sleeves).
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { hash01, mulberry32 } from '../../lib/format';
import { Icon } from './Icon';

export const POP = [0.34, 1.56, 0.64, 1] as const;
export const OUT = [0.22, 1, 0.36, 1] as const;
export const INKS = ['#ff4a26', '#1f3fff', '#ffc02e', '#45d3a0', '#ff8cc4'];

/* ---------------------------------------------------------------------- logo */
/** A sun going down behind two waves. */
export function Mark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`flex-none ${className}`} aria-hidden>
      <circle cx="24" cy="21" r="13" fill="#ff4a26" stroke="#19160f" strokeWidth="2.5" />
      <path d="M2 30c5.5-5 11-5 16.5 0s11 5 16.5 0 8-4 11-2v18H2z" fill="#1f3fff" stroke="#19160f" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M2 39c5.5-5 11-5 16.5 0s11 5 16.5 0 8-4 11-2v9H2z" fill="#19160f" />
    </svg>
  );
}
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      <span className="display text-[1.65rem] tracking-normal">Ambertide</span>
    </span>
  );
}

/* -------------------------------------------------------------------- reveal */
export function Reveal({ children, className = '', delay = 0, y = 28, as = 'div' }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.7, ease: OUT, delay }}>
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------------- decorations */
/** A round sticker with text running around its edge. */
export function Sticker({ text, children, color = '#ffc02e', className = '', size = 132, spin = true }: { text: string; children?: ReactNode; color?: string; className?: string; size?: number; spin?: boolean }) {
  const id = useId();
  return (
    <span className={`relative grid flex-none place-items-center ${className}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" style={spin ? { animation: 'spin-slow 22s linear infinite' } : undefined}>
        <circle cx="60" cy="60" r="57" fill={color} stroke="#19160f" strokeWidth="2.5" />
        <path id={id} d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" fill="none" />
        <text fontFamily="var(--font-display)" fontSize="11.5" fontWeight="700" letterSpacing="2.4" fill="#19160f" style={{ textTransform: 'uppercase' }}>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="relative grid place-items-center text-ink">{children}</span>
    </span>
  );
}

/** A wavy edge between two sections. `flip` puts the crest on the other side. */
export function Wave({ fill, className = '', flip = false }: { fill: string; className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-[clamp(1.6rem,4vw,3.4rem)] w-full ${flip ? 'rotate-180' : ''} ${className}`} aria-hidden>
      <path d="M0 30c60-40 120-40 180 0s120 40 180 0 120-40 180 0 120 40 180 0 120-40 180 0 120 40 180 0 120-40 180 0 120 40 180 0v30H0z" fill={fill} />
    </svg>
  );
}

/** A strip of repeating words that never stops. */
export function Tape({ items, className = '', speed = 34, reverse = false }: { items: string[]; className?: string; speed?: number; reverse?: boolean }) {
  const run = (
    <span className="flex flex-none items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-5">{t}</span>
          <svg viewBox="0 0 20 20" className="h-[0.7em] w-[0.7em] flex-none">
            <path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <div className="flex w-max" style={{ animation: `marquee ${speed}s linear infinite ${reverse ? 'reverse' : ''}` }}>
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}

/** Sleeve art for an invented artist: a few printed shapes, chosen by the name, in two inks. */
export function Sleeve({ name, className = '', label = false }: { name: string; className?: string; label?: boolean }) {
  const rand = mulberry32(Math.floor(hash01(name) * 1e9));
  const a = INKS[Math.floor(rand() * INKS.length)];
  let b = INKS[Math.floor(rand() * INKS.length)];
  if (b === a) b = INKS[(INKS.indexOf(a) + 2) % INKS.length];
  const kind = Math.floor(rand() * 5);
  const r1 = 18 + rand() * 16;
  const x1 = 30 + rand() * 40;
  const y1 = 30 + rand() * 40;
  const rot = Math.round(rand() * 360);
  const uid = useId();
  return (
    <svg viewBox="0 0 100 100" className={`block ${className}`} role={label ? 'img' : undefined} aria-label={label ? `Printed sleeve art for ${name}` : undefined} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={`${uid}d`} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.1" fill="#19160f" />
        </pattern>
        <pattern id={`${uid}s`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(${rot})`}>
          <rect width="2.2" height="6" fill="#19160f" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="#fbf5e6" />
      {kind === 0 && (
        <>
          <circle cx={x1} cy={y1} r={r1 + 12} fill={a} />
          <circle cx={100 - x1} cy={100 - y1} r={r1} fill={b} style={{ mixBlendMode: 'multiply' }} />
          <rect x="0" y="62" width="100" height="38" fill={`url(#${uid}d)`} opacity="0.5" />
        </>
      )}
      {kind === 1 && (
        <>
          <rect x="-10" y="10" width="120" height="34" fill={a} transform={`rotate(${(rot % 30) - 15} 50 50)`} />
          <rect x="-10" y="52" width="120" height="26" fill={b} transform={`rotate(${(rot % 30) - 15} 50 50)`} style={{ mixBlendMode: 'multiply' }} />
          <circle cx={x1} cy={y1} r={r1 * 0.7} fill={`url(#${uid}s)`} />
        </>
      )}
      {kind === 2 && (
        <>
          <path d={`M0 ${40 + r1 / 2}c16-22 34-22 50 0s34 22 50 0V100H0z`} fill={a} />
          <path d={`M0 ${58 + r1 / 3}c16-22 34-22 50 0s34 22 50 0V100H0z`} fill={b} style={{ mixBlendMode: 'multiply' }} />
          <circle cx={x1} cy={22 + r1 / 3} r={r1 * 0.62} fill="#19160f" />
        </>
      )}
      {kind === 3 && (
        <>
          <path d="M50 4l46 92H4z" fill={a} transform={`rotate(${rot % 90} 50 50)`} />
          <circle cx={x1} cy={y1} r={r1} fill={b} style={{ mixBlendMode: 'multiply' }} />
          <rect x="56" y="0" width="44" height="100" fill={`url(#${uid}s)`} opacity="0.45" />
        </>
      )}
      {kind === 4 && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx="50" cy="50" r={46 - i * 11} fill={i % 2 ? b : a} style={i ? { mixBlendMode: 'multiply' } : undefined} />
          ))}
          <rect x="0" y="0" width="100" height="30" fill={`url(#${uid}d)`} opacity="0.5" />
        </>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------- dialog */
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
function DialogBody({ onClose, title, children, width, tone }: { onClose: () => void; title: string; children: ReactNode; width: string; tone: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useScrollLock();
  useRestoreFocus();
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" initial="closed" animate="open" exit="closed">
      <motion.div className="absolute inset-0 bg-ink/60" variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.2 }} onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain border-2 border-ink outline-none max-sm:rounded-t-[1.6rem] max-sm:border-b-0 sm:rounded-[1.6rem] sm:shadow-[8px_8px_0_var(--color-ink)] ${tone} ${width}`}
        variants={{ closed: { opacity: 0, y: 60, rotate: -1.5 }, open: { opacity: 1, y: 0, rotate: 0 } }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      >
        {/* the close button comes last in the tab order, so focus starts on the content */}
        {children}
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-card text-ink transition-transform hover:rotate-90">
          <Icon name="x" />
        </button>
      </motion.div>
    </motion.div>
  );
}
/** Dialogs are drawn on the body, so no animated ancestor can trap them under other layers. */
export function Dialog({ open, onClose, title, children, width = 'sm:max-w-xl', tone = 'bg-paper' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: string; tone?: string }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <DialogBody key="dialog" onClose={onClose} title={title} width={width} tone={tone}>
          {children}
        </DialogBody>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------------------------------------------------------------- form parts */
export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label mb-1.5 block">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-ember">
          <Icon name="alert" className="mt-0.5 h-4 w-4" /> {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

/** A quantity control: minus, the number, plus. */
export function Stepper({ value, onChange, min = 0, max, label, testid }: { value: number; onChange: (n: number) => void; min?: number; max: number; label: string; testid?: string }) {
  return (
    <div className="inline-flex items-center rounded-full border-2 border-ink bg-card" role="group" aria-label={label} data-testid={testid}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`One fewer: ${label}`} className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-paper-2 disabled:opacity-35">
        <Icon name="minus" className="h-4 w-4" strokeWidth={2.8} />
      </button>
      <output className="nums w-8 text-center font-bold" aria-live="polite">
        {value}
      </output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`One more: ${label}`} className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-paper-2 disabled:opacity-35">
        <Icon name="plus" className="h-4 w-4" strokeWidth={2.8} />
      </button>
    </div>
  );
}

/** The small print that keeps the concept honest. */
export function Note({ children, className = '', dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <p className={`flex items-start gap-2.5 text-sm leading-relaxed ${dark ? 'text-paper/85' : 'text-ink-soft'} ${className}`}>
      <span className={`tag mt-px flex-none ${dark ? 'tag-sun text-ink' : ''}`}>Concept</span>
      <span>{children}</span>
    </p>
  );
}

/** A section heading in the house style: small label, then very large type. */
export function Heading({ id, kicker, children, className = '', style }: { id?: string; kicker: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style}>
      <p className="label flex items-center gap-2.5">
        <span className="h-2.5 w-2.5 flex-none rounded-full bg-tomato ring-2 ring-ink" aria-hidden />
        {kicker}
      </p>
      <h2 id={id} className="display mt-3 text-[clamp(3rem,9.5vw,7.5rem)]">
        {children}
      </h2>
    </div>
  );
}
