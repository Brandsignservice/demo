import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { useGsap } from '../hooks/useGsap';

interface Props {
  to: number;
  decimals?: number;
  duration?: number;
  className?: string;
  /** thousands separator */
  group?: boolean;
}

const format = (v: number, decimals: number, group: boolean) =>
  v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: group });

/** Counts up once when scrolled into view. The final value is always in the DOM for assistive tech. */
export function Counter({ to, decimals = 0, duration = 2.2, className = '', group = true }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const visual = useRef<HTMLSpanElement>(null);

  useGsap(ref, () => {
    if (prefersReducedMotion() || !visual.current) return;
    const state = { v: 0 };
    visual.current.textContent = format(0, decimals, group);
    gsap.to(state, {
      v: to,
      duration,
      ease: 'expo.out',
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
      onUpdate: () => {
        if (visual.current) visual.current.textContent = format(state.v, decimals, group);
      },
    });
  });

  return (
    <span ref={ref} className={`tabular ${className}`}>
      <span className="sr-only">{format(to, decimals, group)}</span>
      <span ref={visual} aria-hidden="true">
        {format(to, decimals, group)}
      </span>
    </span>
  );
}
