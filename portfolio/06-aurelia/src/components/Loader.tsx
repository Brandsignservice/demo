import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { lockScroll } from '../lib/scroll';

const LETTERS = 'AURELIA'.split('');

/**
 * Opening sequence: the sun rises over a line of water, the name follows it up,
 * then the sun opens like an iris onto the first photograph.
 */
export function Loader({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    lockScroll(true);
    const finish = () => {
      lockScroll(false);
      onDone();
    };
    if (prefersReducedMotion()) {
      const t = gsap.timeline({ onComplete: finish });
      t.to(el, { autoAlpha: 0, duration: 0.4, delay: 0.5, onStart: onOpen });
      return () => {
        t.kill();
      };
    }
    const ctx = gsap.context(() => {
      const reach = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 60;
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });
      tl.set(el, { '--hole': '0px' })
        .from('[data-l="line"]', { scaleX: 0, duration: 1.1, ease: 'expo.inOut' }, 0.1)
        .from('[data-l="sun"]', { yPercent: 115, duration: 1.5 }, 0.35)
        .from('[data-l="wave"]', { strokeDashoffset: 1, duration: 1.2, stagger: 0.12, ease: 'power2.inOut' }, 0.5)
        .from('[data-l="letter"]', { yPercent: 120, duration: 1.1, stagger: 0.05 }, 0.7)
        .from('[data-l="tag"]', { autoAlpha: 0, y: 10, duration: 0.9 }, 1.25)
        .to('[data-l="copy"]', { autoAlpha: 0, y: -14, duration: 0.6, ease: 'power2.in' }, 2.15)
        .to('[data-l="water"]', { autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 2.2)
        .to('[data-l="sun"]', { scale: 1.6, yPercent: 0, y: 0, duration: 0.7, ease: 'power3.in' }, 2.2)
        .add(onOpen, 2.75)
        .to('[data-l="sun"]', { autoAlpha: 0, duration: 0.25 }, 2.8)
        .to(el, { '--hole': `${reach}px`, duration: 1.5, ease: 'expo.inOut' }, 2.7);
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] grid place-items-center bg-ivory text-ocean"
      role="status"
      aria-label="Loading Aurelia"
      style={{
        maskImage: 'radial-gradient(circle at 50% 42%, transparent calc(var(--hole, 0px) - 1px), #000 var(--hole, 0px))',
        WebkitMaskImage: 'radial-gradient(circle at 50% 42%, transparent calc(var(--hole, 0px) - 1px), #000 var(--hole, 0px))',
      }}
    >
      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">
        {/* the sun rises from behind the horizon line */}
        <div className="relative h-[4.5rem] w-36 overflow-hidden">
          <div data-l="sun" className="absolute bottom-0 left-1/2 h-[4.5rem] w-[4.5rem] origin-center -translate-x-1/2 translate-y-1/2 rounded-full bg-sunset" />
        </div>
        <div data-l="water">
          <div data-l="line" className="h-px w-36 origin-center bg-ocean" />
          <svg viewBox="0 0 144 22" className="mt-2 h-[22px] w-36" fill="none" aria-hidden>
            {[5, 14].map((y, i) => (
              <path
                key={y}
                data-l="wave"
                d={`M${14 + i * 14} ${y}c6-4 12-4 18 0s12 4 18 0 12-4 18 0 12 4 18 0 12-4 ${i ? 8 : 18} 0`}
                stroke="currentColor"
                strokeWidth="1.300"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="0"
                opacity={i ? 0.5 : 0.9}
              />
            ))}
          </svg>
        </div>
      </div>
      <div data-l="copy" className="absolute left-1/2 top-[calc(42%+5.5rem)] w-max -translate-x-1/2 text-center">
        <div className="serif flex justify-center overflow-hidden text-[2rem] uppercase tracking-[0.34em] sm:text-[2.6rem]" style={{ fontWeight: 400 }} aria-hidden>
          {LETTERS.map((l, i) => (
            <span key={i} data-l="letter" className="inline-block">
              {l}
            </span>
          ))}
        </div>
        <p data-l="tag" className="label mt-4 text-ocean/70">
          The world is yours
        </p>
      </div>
    </div>
  );
}
