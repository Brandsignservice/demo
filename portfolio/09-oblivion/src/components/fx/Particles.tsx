// An interactive ember field on a 2D canvas. Shards drift upward, twinkle and scatter away from the pointer.
// It pauses when off screen or when the tab is hidden, and draws one still frame under reduced motion.
import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const COLOURS = ['139,71,255', '139,71,255', '183,154,255', '255,46,77', '255,46,77', '180,255,57', '243,241,250'];

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  c: string;
  a: number;
  p: number;
  r: number;
}

export function Particles({ className = '', density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let shards: Shard[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const spawn = (anywhere: boolean): Shard => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.15 + Math.random() * 0.55),
      s: 0.8 + Math.random() * 2.6,
      c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      a: 0.25 + Math.random() * 0.65,
      p: Math.random() * Math.PI * 2,
      r: Math.random() * Math.PI,
    });
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, Math.max(26, (w * h) / 13000)) * density * (w < 640 ? 0.6 : 1));
      shards = Array.from({ length: count }, () => spawn(true));
      draw(0);
    };
    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of shards) {
        if (dt) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 150 * 150 && d2 > 1) {
              const d = Math.sqrt(d2);
              const f = ((150 - d) / 150) * 0.9;
              p.vx += (dx / d) * f;
              p.vy += (dy / d) * f;
            }
          }
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 - 0.012 * (0.5 + p.s / 3);
          p.x += p.vx * dt + Math.sin(p.p) * 0.12;
          p.y += p.vy * dt;
          p.p += 0.02 * dt;
          p.r += 0.01 * dt;
          if (p.y < -12 || p.x < -20 || p.x > w + 20) Object.assign(p, spawn(false));
        }
        const twinkle = 0.55 + 0.45 * Math.sin(p.p * 2.3);
        ctx.fillStyle = `rgba(${p.c},${(p.a * twinkle).toFixed(3)})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillRect(-p.s, -p.s * 0.35, p.s * 2, p.s * 0.7);
        ctx.restore();
      }
    };
    let last = 0;
    const loop = (now: number) => {
      const dt = Math.min(2.5, (now - last) / 16.7 || 1);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      const should = visible && !document.hidden && !reduce;
      if (should && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = e.pointerType !== 'touch';
    };
    const onLeave = () => (pointer.active = false);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const ro = new ResizeObserver(resize);
    resize();
    io.observe(canvas);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', update);
    };
  }, [reduce, density]);

  return <canvas ref={ref} className={`pointer-events-none block h-full w-full ${className}`} aria-hidden data-testid="particles" />;
}
