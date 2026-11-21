import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { Mark } from './Logo';

interface LoaderProps {
  ready: boolean;
  /** the page may begin its entrance */
  onOpen: () => void;
  onDone: () => void;
}

/** Logo reveal: the signal draws itself between its two nodes, the name resolves, then we dive through the mark. */
export function Loader({ ready, onOpen, onDone }: LoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [introDone, setIntroDone] = useState(false);
  const left = useRef(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setIntroDone(true);
      return;
    }
    const ctx = gsap.context(() => {
      const n = { v: 0 };
      gsap.set('.mark-path', { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set('.mark-node', { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
      gsap.set('.ld-letter', { yPercent: 110, autoAlpha: 0 });
      gsap
        .timeline({ onComplete: () => setIntroDone(true) })
        .to('.mark-path', { strokeDashoffset: 0, duration: 1.25, ease: 'power2.inOut' }, 0.1)
        .to('.mark-node', { scale: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(2.4)' }, 0.95)
        .to('.ld-letter', { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, 0.7)
        .to('.ld-bar', { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0.2)
        .to(n, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => count.current && (count.current.textContent = String(Math.round(n.v)).padStart(3, '0')) }, 0.2);
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || !ready || !introDone || left.current) return;
    left.current = true;
    if (prefersReducedMotion()) {
      onOpen();
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: onDone });
      return;
    }
    const tl = gsap.timeline({ onComplete: onDone });
    tl.to(el.querySelectorAll('.ld-fade'), { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in' }, 0.15)
      .add(onOpen, 0.45)
      .to(el.querySelector('.ld-mark'), { scale: 26, duration: 1.15, ease: 'expo.in' }, 0.3)
      .to(el, { autoAlpha: 0, duration: 0.55, ease: 'power1.in' }, 0.95);
    return () => {
      tl.kill();
    };
  }, [ready, introDone, onOpen, onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-void" role="status" aria-label="SYNTRA AI is starting">
      <div className="flex flex-col items-center">
        <div className="ld-mark">
          <Mark className="size-20" animated />
        </div>
        <p className="ld-fade mt-8 flex overflow-hidden font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[0.34em] text-snow" aria-hidden="true">
          {'SYNTRA'.split('').map((ch, i) => (
            <span key={i} className="ld-letter inline-block">
              {ch}
            </span>
          ))}
        </p>
        <div className="ld-fade mt-8 h-px w-44 overflow-hidden bg-line">
          <span className="ld-bar block h-full w-full origin-left scale-x-0 bg-gradient-to-r from-violet to-cyan" />
        </div>
        <p className="ld-fade eyebrow mt-4 text-dim">
          Intelligence layer <span ref={count} className="mono text-mist">000</span>%
        </p>
      </div>
    </div>
  );
}
