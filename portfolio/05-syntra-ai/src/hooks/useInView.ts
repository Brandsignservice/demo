import { useEffect, useState, type RefObject } from 'react';

/** True while the element is on screen. Used to pause canvases, timers and loops that nobody can see. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '0px', threshold = 0.05) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, threshold]);
  return inView;
}
