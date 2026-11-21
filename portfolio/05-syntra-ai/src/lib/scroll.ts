import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let lenis: Lenis | null = null;
let locked = false;
/** a scroll requested while an overlay had the page locked; runs as soon as it unlocks */
let pending: (() => void) | null = null;

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return () => {};
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (locked) {
    pending = () => scrollToTarget(target, immediate);
    return;
  }
  const reduce = prefersReducedMotion();
  if (lenis) {
    lenis.scrollTo(target, { duration: immediate ? 0 : 1.6, immediate, offset: 0 });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: reduce || immediate ? 'auto' : 'smooth' });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior: reduce || immediate ? 'auto' : 'smooth' });
}

export function lockScroll(lock: boolean) {
  locked = lock;
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('scroll-locked', lock);
  if (!lock && pending) {
    const run = pending;
    pending = null;
    requestAnimationFrame(run);
  }
}
