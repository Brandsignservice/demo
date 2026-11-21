import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

/**
 * A round label that follows the pointer over any descendant carrying `data-cursor="Word"`.
 * Place it inside a positioned section. Fine pointers only; it never intercepts clicks.
 */
export function HoverCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dot.current;
    const host = el?.parentElement;
    if (!el || !host || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' });
    let shown = false;
    const show = (v: boolean) => {
      if (v === shown) return;
      shown = v;
      gsap.to(el, { scale: v ? 1 : 0, autoAlpha: v ? 1 : 0, duration: 0.45, ease: v ? 'back.out(1.6)' : 'power2.in', overwrite: 'auto' });
    };
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      x(e.clientX - rect.left);
      y(e.clientY - rect.top);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      if (target && text.current) text.current.textContent = target.dataset.cursor ?? '';
      show(!!target);
    };
    const onLeave = () => show(false);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={dot} className="pointer-events-none invisible absolute left-0 top-0 z-30 -ml-12 -mt-12 flex size-24 scale-0 items-center justify-center rounded-full bg-bordeaux text-ivory" aria-hidden="true">
      <span ref={text} className="label-sm" />
    </div>
  );
}
