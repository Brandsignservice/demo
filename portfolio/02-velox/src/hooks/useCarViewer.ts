import { useEffect, useState, type RefObject } from 'react';
import type { CarViewer, ViewerOptions } from '../lib/car/CarViewer';

/**
 * Lazily boots a CarViewer on a canvas the first time it nears the viewport,
 * and only lets it render while it is actually on screen.
 */
export function useCarViewer(canvas: RefObject<HTMLCanvasElement | null>, options: ViewerOptions, enabled: boolean) {
  const [viewer, setViewer] = useState<CarViewer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !enabled) return;
    let instance: CarViewer | null = null;
    let cancelled = false;
    let booting = false;

    const boot = async () => {
      if (booting) return;
      booting = true;
      try {
        const { CarViewer } = await import('../lib/car/CarViewer');
        if (cancelled) return;
        instance = new CarViewer(el, options);
        if (visible) instance.start();
        setViewer(instance);
      } catch (err) {
        console.warn('[VELOX] WebGL unavailable — showing photography instead.', err);
        if (!cancelled) setFailed(true);
      }
    };

    let visible = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) boot();
      },
      { rootMargin: '90% 0px' },
    );
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!instance) return;
      if (visible) instance.start();
      else instance.stop();
    });
    near.observe(el);
    onScreen.observe(el);

    return () => {
      cancelled = true;
      near.disconnect();
      onScreen.disconnect();
      instance?.dispose();
      setViewer(null);
    };
    // options are static per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, enabled]);

  return { viewer, failed };
}
