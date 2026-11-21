import { useRef } from 'react';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const LINES = [
  { top: '18%', width: '46%', from: -60, to: 150, opacity: 1 },
  { top: '42%', width: '70%', from: -110, to: 120, opacity: 0.7 },
  { top: '58%', width: '30%', from: -40, to: 260, opacity: 0.9 },
  { top: '82%', width: '58%', from: -90, to: 140, opacity: 0.55 },
];

/**
 * Section transition: red light trails that shoot across the page as you
 * scroll past, like tail lamps on a long exposure.
 */
export function Streaks({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    ref.current!.querySelectorAll<HTMLElement>('.streak').forEach((el, i) => {
      const l = LINES[i];
      gsap.fromTo(
        el,
        { xPercent: flip ? l.to : l.from },
        { xPercent: flip ? l.from : l.to, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 + i * 0.25 } },
      );
    });
  });
  return (
    <div ref={ref} className={`pointer-events-none relative h-28 overflow-hidden lg:h-40 ${className}`} aria-hidden="true">
      {LINES.map((l, i) => (
        <span key={i} className="streak" style={{ top: l.top, width: l.width, left: 0, opacity: l.opacity }} />
      ))}
    </div>
  );
}
