import { useRef, type ElementType, type ReactNode } from 'react';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface LinesProps {
  /** each entry is one masked line */
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  id?: string;
  label?: string;
  delay?: number;
  /** leave the animation to a parent timeline (targets `.line-inner`) */
  manual?: boolean;
}

/** Headline that rises line by line from behind a mask, with a slight skew — like a title card. */
export function MaskLines({ lines, as: Tag = 'h2', className = '', id, label, delay = 0, manual = false }: LinesProps) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (manual || prefersReducedMotion()) return;
    gsap.from(ref.current!.querySelectorAll('.line-inner'), {
      yPercent: 108,
      skewY: 5,
      duration: 1.25,
      ease: 'expo.out',
      stagger: 0.09,
      delay,
      scrollTrigger: { trigger: ref.current, start: 'top 86%', once: true },
    });
  });
  return (
    <Tag ref={ref} className={className} id={id} aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className="line-mask" aria-hidden={label ? true : undefined}>
          <span className="line-inner origin-left">{line}</span>
        </span>
      ))}
    </Tag>
  );
}

interface FadeProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
}

export function FadeUp({ children, className = '', delay = 0, y = 32, as: Tag = 'div' }: FadeProps) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    gsap.from(ref.current, { autoAlpha: 0, y, duration: 1.2, ease: 'expo.out', delay, scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true } });
  });
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/** "03 — Engineering" chapter marker with a red tick that draws in. */
export function Chapter({ index, title, className = '' }: { index: string; title: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: ref.current, start: 'top 92%', once: true };
    gsap.from(ref.current!.querySelector('.chapter-tick'), { scaleX: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: st });
    gsap.from(ref.current!.querySelectorAll('.chapter-text'), { autoAlpha: 0, x: -14, duration: 0.9, stagger: 0.08, delay: 0.15, scrollTrigger: st });
  });
  return (
    <div ref={ref} className={`flex items-center gap-4 ${className}`}>
      <span className="chapter-text label !text-red">{index}</span>
      <span className="chapter-tick h-px w-14 origin-left bg-red" />
      <span className="chapter-text label !text-silver">{title}</span>
    </div>
  );
}
