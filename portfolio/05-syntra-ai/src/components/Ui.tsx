import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useInView } from '../hooks/useInView';
import { prefersReducedMotion } from '../lib/gsap';

/** Arrow used on buttons and links. */
export const Arrow = ({ className = '', dir = 'right' }: { className?: string; dir?: 'right' | 'down' | 'up-right' }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" className={className} style={{ transform: dir === 'down' ? 'rotate(90deg)' : dir === 'up-right' ? 'rotate(-45deg)' : undefined }}>
    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Section header: small index label, then the headline. */
export function SectionHead({ index, label, children, className = '' }: { index: string; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="eyebrow flex items-center gap-3 text-violet-hi" data-fade>
        <span className="mono text-dim">{index}</span>
        <span className="h-px w-8 bg-violet/60" aria-hidden="true" />
        {label}
      </p>
      {children}
    </div>
  );
}

/** An on/off switch. */
export function Switch({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-violet' : 'bg-line'}`}
    >
      <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-snow shadow transition-transform duration-300 ease-glide ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );
}

/** Counts up to `value` the first time it scrolls into view. */
export function Counter({ value, format = (v) => Math.round(v).toLocaleString('en-US'), duration = 1800, className = '' }: { value: number; format?: (v: number) => string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, '0px 0px -10% 0px');
  const done = useRef(false);
  const [shown, setShown] = useState(prefersReducedMotion() ? value : 0);
  useEffect(() => {
    if (!seen || done.current) return;
    done.current = true;
    if (prefersReducedMotion()) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setShown(value * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration]);
  return (
    <span ref={ref} className={`mono ${className}`}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/** Status line, bottom centre. Also announced to screen readers. */
export function Toast() {
  const { toast } = useSite();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[85] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast ? (
          <motion.p
            key={toast}
            className="mono flex items-center gap-3 rounded-full bg-indigo-hi/95 px-5 py-3 text-[0.78rem] text-snow shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] ring-1 ring-violet/40 backdrop-blur"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="size-1.5 rounded-full bg-cyan" aria-hidden="true" />
            {toast}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
