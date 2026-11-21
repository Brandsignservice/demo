import { useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { useGsap } from '../hooks/useGsap';

type Segment = string | { text: string; className: string };

interface SplitProps {
  /** plain strings, or segments with a className (e.g. serif accent) */
  text: Segment | Segment[];
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  /** when false the animation is left paused for a parent timeline (`.reveal-word`) */
  auto?: boolean;
  id?: string;
  style?: CSSProperties;
}

/**
 * Splits copy into masked words and slides them up when they enter the
 * viewport. Screen readers get the untouched sentence via aria-label.
 */
export function SplitReveal({ text, as: Tag = 'h2', className = '', delay = 0, stagger = 0.045, auto = true, id, style }: SplitProps) {
  const ref = useRef<HTMLElement>(null);
  const segments = Array.isArray(text) ? text : [text];
  const plain = segments.map((s) => (typeof s === 'string' ? s : s.text)).join(' ');

  useGsap(ref, () => {
    if (!auto) return;
    const words = ref.current!.querySelectorAll('.reveal-word');
    if (prefersReducedMotion()) return;
    gsap.from(words, {
      yPercent: 115,
      rotate: 4,
      duration: 1.15,
      ease: 'expo.out',
      stagger,
      delay,
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
    });
  });

  return (
    <Tag ref={ref} className={className} aria-label={plain} id={id} style={style}>
      {segments.map((seg, i) => {
        const str = typeof seg === 'string' ? seg : seg.text;
        const cls = typeof seg === 'string' ? '' : seg.className;
        return str.split(' ').map((word, j) => (
          <span key={`${i}-${j}`} aria-hidden="true">
            <span className="mask">
              <span className={`reveal-word origin-bottom-left ${cls}`}>{word}</span>
            </span>{' '}
          </span>
        ));
      })}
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

/** Simple fade-and-rise for supporting content. */
export function FadeIn({ children, className = '', delay = 0, y = 28, as: Tag = 'div' }: FadeProps) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    gsap.from(ref.current, {
      autoAlpha: 0,
      y,
      duration: 1.2,
      ease: 'expo.out',
      delay,
      scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true },
    });
  });
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
