import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

/**
 * Declarative scroll reveals. Mark elements in a section and call `reveals(root)` once:
 *
 *   data-lines            children of each `.mask` rise from below their baseline
 *   data-fade             fades up
 *   data-image            a photograph unveils from the bottom while it settles from a slight zoom
 *   data-image="left"     unveils from the left
 *   data-stagger          direct children fade up one after another
 *   data-delay="0.2"      extra delay in seconds
 *
 * Reveals that fire while a page transition is still covering the screen wait for it.
 */

let holdUntil = 0;
/** Ask reveals that are about to fire to wait `ms` (used by the page transition). */
export function holdReveals(ms: number) {
  holdUntil = performance.now() + ms;
}

function arm(el: Element, tween: gsap.core.Tween | gsap.core.Timeline, start = 'top 88%') {
  ScrollTrigger.create({
    trigger: el,
    start,
    once: true,
    onEnter: () => {
      const wait = Math.max(0, holdUntil - performance.now()) / 1000;
      gsap.delayedCall(wait, () => tween.play());
    },
  });
}

export function reveals(root: HTMLElement) {
  if (prefersReducedMotion()) return;
  const delayOf = (el: HTMLElement) => Number(el.dataset.delay ?? 0);

  root.querySelectorAll<HTMLElement>('[data-lines]').forEach((el) => {
    const lines = el.querySelectorAll('.mask > *');
    if (!lines.length) return;
    gsap.set(lines, { yPercent: 118 });
    arm(el, gsap.to(lines, { yPercent: 0, duration: 1.35, ease: 'expo.out', stagger: 0.1, delay: delayOf(el), paused: true }));
  });

  root.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
    gsap.set(el, { autoAlpha: 0, y: 26 });
    arm(el, gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: delayOf(el), paused: true }));
  });

  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
    const items = Array.from(el.children);
    gsap.set(items, { autoAlpha: 0, y: 30 });
    arm(el, gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: delayOf(el), paused: true }), 'top 86%');
  });

  root.querySelectorAll<HTMLElement>('[data-image]').forEach((el) => {
    const from = el.dataset.image === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(100% 0% 0% 0%)';
    const inner = el.querySelector('img');
    gsap.set(el, { clipPath: from });
    if (inner) gsap.set(inner, { scale: 1.16 });
    const tl = gsap.timeline({ paused: true, delay: delayOf(el) });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0);
    if (inner) tl.to(inner, { scale: 1, duration: 2, ease: 'power3.out' }, 0.1);
    arm(el, tl, 'top 90%');
  });
}
