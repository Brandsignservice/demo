import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface Props {
  /** 0 → 1 real loading progress */
  progress: number;
  onDone: () => void;
}

const LETTERS = 'NEXORA'.split('');

/**
 * Opening curtain: a counter that chases real load progress, the wordmark
 * rising letter by letter, then two shutters that part to reveal the hero.
 */
export function Loader({ progress, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const shown = useRef({ value: 0 });
  const [gone, setGone] = useState(false);
  const exiting = useRef(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.loader-letter', { yPercent: 120, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 0.15 });
      gsap.from('.loader-meta', { autoAlpha: 0, duration: 0.8, delay: 0.5 });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const target = Math.round(progress * 100);
    const tween = gsap.to(shown.current, {
      value: target,
      duration: prefersReducedMotion() ? 0.2 : target === 100 ? 1.1 : 1.6,
      ease: 'power2.out',
      onUpdate: () => {
        const v = Math.round(shown.current.value);
        if (counter.current) counter.current.textContent = String(v).padStart(3, '0');
        if (bar.current) bar.current.style.transform = `scaleX(${shown.current.value / 100})`;
      },
      onComplete: () => {
        if (target < 100 || exiting.current) return;
        exiting.current = true;
        const tl = gsap.timeline({
          onComplete: () => setGone(true),
        });
        tl.to('.loader-letter', { yPercent: -120, duration: 0.7, ease: 'expo.in', stagger: 0.035 }, 0.15)
          .to('.loader-meta', { autoAlpha: 0, duration: 0.4 }, 0.1)
          .add(() => done.current(), 0.75)
          .to('.loader-shutter-top', { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, 0.7)
          .to('.loader-shutter-bottom', { yPercent: 100, duration: 1.15, ease: 'expo.inOut' }, 0.7);
      },
    });
    return () => {
      tween.kill();
    };
  }, [progress]);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-live="polite" aria-label="Loading NEXORA">
      <div className="loader-shutter-top absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div className="loader-shutter-bottom absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex overflow-hidden text-[clamp(1.75rem,5vw,3.5rem)] font-medium uppercase leading-none tracking-[0.5em] text-bone" aria-hidden="true">
          {LETTERS.map((l, i) => (
            <span key={i} className="loader-letter inline-block pl-[0.5em] first:pl-0">
              {l}
            </span>
          ))}
        </div>
      </div>
      <div className="loader-meta absolute inset-x-0 bottom-0 px-[var(--gutter)] pb-8">
        <div className="mb-4 flex items-end justify-between">
          <span className="eyebrow">Series One — Calibrating</span>
          <span ref={counter} className="tabular font-mono text-sm tracking-[0.2em] text-bone">
            000
          </span>
        </div>
        <div className="h-px w-full bg-white/10">
          <div ref={bar} className="h-px w-full origin-left scale-x-0 bg-ember" />
        </div>
      </div>
    </div>
  );
}
