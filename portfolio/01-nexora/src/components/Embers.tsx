import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/gsap';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
  warm: boolean;
}

/** Slow-rising embers and dust motes. Pauses itself whenever it is off-screen. */
export function Embers({ className = '', density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // pre-rendered soft sprites: far cheaper than shadowBlur per particle
    const sprite = (rgb: string) => {
      const s = document.createElement('canvas');
      s.width = s.height = 64;
      const c = s.getContext('2d')!;
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(0.25, `rgba(${rgb},0.55)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      return s;
    };
    const warm = sprite('255,120,50');
    const cool = sprite('225,228,235');

    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let running = false;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const spawn = (initial: boolean): Particle => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 20,
      r: 1 + Math.random() * Math.random() * 7,
      vy: 6 + Math.random() * 22,
      vx: (Math.random() - 0.5) * 8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.15 + Math.random() * 0.6,
      warm: Math.random() < 0.62,
    });

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000) * density);
      particles = Array.from({ length: count }, () => spawn(true));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * 0.8;
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(p.phase) * 6) * dt;
        if (p.y < -20) particles[i] = spawn(false);
        const fade = Math.min(1, (h - p.y) / (h * 0.25)) * Math.min(1, p.y / (h * 0.3));
        ctx.globalAlpha = Math.max(0, p.alpha * fade * (0.7 + 0.3 * Math.sin(p.phase * 2.3)));
        const size = p.r * 4;
        ctx.drawImage(p.warm ? warm : cool, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [density]);

  return <canvas ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
