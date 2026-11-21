// Hover-driven image distortion. One shared SVG displacement filter is applied to whichever picture the
// pointer is over, and its strength is driven by GSAP: the picture tears sideways, then snaps back.
import { useCallback, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

const FILTER_ID = 'oblivion-warp';

/** Mount once, anywhere. */
export function WarpDefs() {
  return (
    <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden focusable="false">
      <filter id={FILTER_ID} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.002 0.34" numOctaves="1" seed="4" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** Spread the returned handlers on the hover target; put `ref` on the element to distort. */
export function useWarp<T extends HTMLElement>(strength = 70) {
  const ref = useRef<T>(null);
  const tween = useRef<gsap.core.Timeline | null>(null);

  const play = useCallback(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const map = document.querySelector<SVGFEDisplacementMapElement>(`#${FILTER_ID} feDisplacementMap`);
    const noise = document.querySelector<SVGFETurbulenceElement>(`#${FILTER_ID} feTurbulence`);
    if (!map || !noise) return;
    tween.current?.kill();
    noise.setAttribute('seed', String(Math.floor(Math.random() * 90) + 1));
    el.style.filter = `url(#${FILTER_ID})`;
    const state = { scale: 0 };
    tween.current = gsap
      .timeline({
        onUpdate: () => map.setAttribute('scale', state.scale.toFixed(1)),
        onComplete: () => {
          el.style.filter = '';
        },
      })
      .to(state, { scale: strength, duration: 0.12, ease: 'power2.in' })
      .to(state, { scale: strength * 0.25, duration: 0.1, ease: 'none' })
      .to(state, { scale: strength * 0.7, duration: 0.08, ease: 'none' })
      .to(state, { scale: 0, duration: 0.34, ease: 'power3.out' });
  }, [strength]);

  return { ref, handlers: { onPointerEnter: play } };
}
