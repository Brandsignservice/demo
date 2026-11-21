import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface Props {
  progress: number;
  onDone: () => void;
}

/**
 * Ignition sequence: the tachometer climbs with real load progress, then two
 * diagonal blades — red, then black — cut across the frame to open the film.
 */
export function Preloader({ progress, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const rpm = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  const leaving = useRef(false);
  const [gone, setGone] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pre-letter', { yPercent: 110, skewY: 8, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.1 });
      gsap.from('.pre-meta', { autoAlpha: 0, duration: 0.6, delay: 0.4 });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const target = progress * 100;
    const tween = gsap.to(shown.current, {
      v: target,
      duration: prefersReducedMotion() ? 0.2 : target >= 100 ? 0.9 : 1.5,
      ease: 'power2.out',
      onUpdate: () => {
        const v = shown.current.v;
        if (rpm.current) rpm.current.textContent = String(Math.round(v * 90)).padStart(4, '0');
        root.current?.querySelectorAll<HTMLElement>('.pre-seg').forEach((seg, i, all) => {
          const on = i / all.length < v / 100;
          seg.style.opacity = on ? '1' : '0.16';
        });
      },
      onComplete: () => {
        if (target < 100 || leaving.current) return;
        leaving.current = true;
        gsap
          .timeline({ onComplete: () => setGone(true) })
          .to('.pre-letter', { yPercent: -110, duration: 0.55, ease: 'expo.in', stagger: 0.03 }, 0.1)
          .to('.pre-meta', { autoAlpha: 0, duration: 0.3 }, 0.1)
          .fromTo('.pre-red', { xPercent: -130 }, { xPercent: 130, duration: 1.25, ease: 'expo.inOut' }, 0.45)
          .add(() => done.current(), 0.95)
          .to('.pre-black', { xPercent: 130, duration: 1.1, ease: 'expo.inOut' }, 0.62);
      },
    });
    return () => {
      tween.kill();
    };
  }, [progress]);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" role="status" aria-label="Loading VELOX">
      <div className="pre-black absolute inset-y-0 -left-[15%] w-[130%] -skew-x-[14deg] bg-void" />
      <div className="pre-red absolute inset-y-0 -left-[15%] w-[130%] -skew-x-[14deg] bg-red" style={{ transform: 'translateX(-130%) skewX(-14deg)' }} />
      <div className="absolute inset-0 grid place-items-center">
        <div className="display flex overflow-hidden text-[clamp(3.5rem,13vw,10rem)] font-800 tracking-[0.04em]" aria-hidden="true">
          {'VELOX'.split('').map((l, i) => (
            <span key={i} className="pre-letter metal inline-block pr-[0.06em]">
              {l}
            </span>
          ))}
        </div>
      </div>
      <div className="pre-meta absolute inset-x-0 bottom-0 px-[var(--pad)] pb-8">
        <div className="mb-4 flex items-end justify-between">
          <span className="label">Ignition</span>
          <span className="label !text-white">
            <span ref={rpm} className="tabular">
              0000
            </span>{' '}
            RPM
          </span>
        </div>
        <div className="flex gap-[3px]" aria-hidden="true">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} className={`pre-seg h-2.5 flex-1 -skew-x-[20deg] transition-opacity duration-150 ${i > 39 ? 'bg-red' : 'bg-silver'}`} style={{ opacity: 0.16 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
