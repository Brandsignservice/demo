import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let lenis: Lenis | null = null;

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

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('scroll-locked', locked);
}
