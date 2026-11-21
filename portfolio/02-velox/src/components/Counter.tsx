import { useRef } from 'react';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface Props {
  to: number;
  decimals?: number;
  duration?: number;
  className?: string;
}

const fmt = (v: number, d: number) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Rolls up to its value once, when scrolled into view. The real value stays in the DOM for assistive tech. */
export function Counter({ to, decimals = 0, duration = 2.4, className = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const visual = useRef<HTMLSpanElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion() || !visual.current) return;
    const state = { v: 0 };
    visual.current.textContent = fmt(0, decimals);
    gsap.to(state, {
      v: to,
      duration,
      ease: 'power4.out',
      scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true },
      onUpdate: () => {
        if (visual.current) visual.current.textContent = fmt(state.v, decimals);
      },
    });
  });
  return (
    <span ref={ref} className={`tabular ${className}`}>
      <span className="sr-only">{fmt(to, decimals)}</span>
      <span ref={visual} aria-hidden="true">
        {fmt(to, decimals)}
      </span>
    </span>
  );
}
