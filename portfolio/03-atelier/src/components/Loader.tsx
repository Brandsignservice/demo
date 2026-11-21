import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface Props {
  progress: number;
  onDone: () => void;
}

const LETTERS = 'ATELIER'.split('');

/** Opening: the wordmark settles, a line is drawn, then the whole sheet lifts like tracing paper. */
export function Loader({ progress, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const rule = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  const leaving = useRef(false);
  const [gone, setGone] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.ld-letter', { yPercent: 110, duration: 1.6, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
      gsap.from('.ld-meta', { autoAlpha: 0, duration: 1.2, delay: 0.6 });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const target = progress * 100;
    const tween = gsap.to(shown.current, {
      v: target,
      duration: prefersReducedMotion() ? 0.2 : target >= 100 ? 1.2 : 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(shown.current.v)).padStart(3, '0');
        if (rule.current) rule.current.style.transform = `scaleX(${shown.current.v / 100})`;
      },
      onComplete: () => {
        if (target < 100 || leaving.current) return;
        leaving.current = true;
        gsap
          .timeline({ onComplete: () => setGone(true) })
          .to('.ld-meta', { autoAlpha: 0, duration: 0.6 }, 0.1)
          .to('.ld-letter', { yPercent: -110, duration: 1.1, ease: 'expo.in', stagger: 0.045 }, 0.15)
          .add(() => done.current(), 1.0)
          .to(root.current, { yPercent: -100, duration: 1.6, ease: 'expo.inOut' }, 0.95);
      },
    });
    return () => {
      tween.kill();
    };
  }, [progress]);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-ivory" role="status" aria-label="Loading ATELIER">
      <div className="absolute inset-0 grid place-items-center">
        <div className="display-caps flex overflow-hidden text-[clamp(2rem,6.5vw,5rem)] tracking-[0.42em] text-charcoal" aria-hidden="true">
          {LETTERS.map((l, i) => (
            <span key={i} className="ld-letter inline-block pl-[0.42em] first:pl-0">
              {l}
            </span>
          ))}
        </div>
      </div>
      <div className="ld-meta absolute inset-x-0 bottom-0 px-[var(--pad)] pb-9">
        <div className="mb-4 flex items-end justify-between text-ink">
          <span className="caption">Architecture &amp; Interiors</span>
          <span ref={count} className="caption tabular">
            000
          </span>
        </div>
        <div className="h-px w-full bg-charcoal/12">
          <span ref={rule} className="block h-px w-full origin-left scale-x-0 bg-bronze" />
        </div>
      </div>
    </div>
  );
}
