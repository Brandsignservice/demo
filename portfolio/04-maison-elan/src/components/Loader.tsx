import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { Monogram } from './Monogram';

interface LoaderProps {
  /** true once fonts and the first campaign frame are ready */
  ready: boolean;
  /** called when the doorway starts to open, so the page can begin its own entrance */
  onOpen: () => void;
  /** called when the loader has left the screen */
  onDone: () => void;
}

/** Path of the full screen with an arched doorway cut out of it (even-odd fill). */
function doorway(w: number, h: number, t: number) {
  // t: 0 = closed, 1 = the doorway is larger than the screen
  const reach = Math.hypot(w, h) * 1.25;
  const dw = t * reach;
  const dh = t * reach * 1.35;
  const cx = w / 2;
  const base = h + 2;
  const r = dw / 2;
  const top = base - dh;
  const outer = `M0 0H${w}V${h}H0Z`;
  if (dw < 0.5) return outer;
  const arch = `M${cx - r} ${base}V${top + r}A${r} ${r} 0 0 1 ${cx + r} ${top + r}V${base}Z`;
  return `${outer}${arch}`;
}

/**
 * Opening sequence: the monogram is drawn, the wordmark rises letter by letter,
 * then the burgundy screen opens like the arched door of the atelier.
 */
export function Loader({ ready, onOpen, onDone }: LoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const [introDone, setIntroDone] = useState(false);
  const opened = useRef(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setIntroDone(true);
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set('.mono-arch', { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set('.mono-bar', { scaleY: 0, transformOrigin: '50% 100%' });
      gsap.set('.loader-letter', { yPercent: 120 });
      gsap.set(['.loader-tag', '.loader-rule'], { autoAlpha: 0 });
      gsap
        .timeline({ defaults: { ease: 'expo.out' }, onComplete: () => setIntroDone(true) })
        .to('.mono-arch', { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0.15)
        .to('.mono-bar', { scaleY: 1, duration: 0.9, stagger: 0.08 }, 0.75)
        .to('.loader-letter', { yPercent: 0, duration: 1.1, stagger: 0.045 }, 0.9)
        .to('.loader-rule', { autoAlpha: 1, scaleX: 1, duration: 1.1 }, 1.3)
        .to('.loader-tag', { autoAlpha: 1, duration: 1 }, 1.5);
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || !ready || !introDone || opened.current) return;
    opened.current = true;
    if (prefersReducedMotion()) {
      onOpen();
      gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: onDone });
      return;
    }
    const state = { t: 0 };
    const paint = () => {
      el.style.clipPath = `path(evenodd, "${doorway(window.innerWidth, window.innerHeight, state.t)}")`;
    };
    const tl = gsap.timeline({ onComplete: onDone });
    tl.to(el.querySelector('.loader-mark'), { autoAlpha: 0, y: -18, duration: 0.6, ease: 'power2.in' }, 0.25)
      .add(onOpen, 0.7)
      .to(state, { t: 1, duration: 1.7, ease: 'expo.inOut', onUpdate: paint }, 0.55);
    return () => {
      tl.kill();
    };
  }, [ready, introDone, onOpen, onDone]);

  const letters = 'MAISON ÉLAN'.split('');

  return (
    <div ref={root} className="fixed inset-0 z-[100] flex items-center justify-center bg-bordeaux text-ivory" role="status" aria-live="polite" aria-label="Maison Élan is opening">
      <div className="loader-mark flex flex-col items-center">
        <Monogram className="h-24 w-auto text-champagne-light sm:h-28" />
        <p className="serif mt-9 flex overflow-hidden pb-1 text-[clamp(1.35rem,3.2vw,2rem)] uppercase leading-none tracking-[0.34em]" aria-hidden="true">
          {letters.map((ch, i) => (
            <span key={i} className="loader-letter inline-block" style={{ minWidth: ch === ' ' ? '0.6em' : undefined }}>
              {ch}
            </span>
          ))}
        </p>
        <span className="loader-rule mt-7 block h-px w-16 origin-center scale-x-0 bg-champagne" />
        <p className="loader-tag label mt-6 text-ivory/70">Elegance is an attitude</p>
      </div>
    </div>
  );
}
