import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { useInView } from '../hooks/useInView';
import { NeuralCore } from '../lib/core';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';
import { Arrow } from '../components/Ui';

function layout() {
  const w = window.innerWidth;
  const portrait = window.innerHeight > w;
  if (w < 640) return { anchor: [0.5, 0.31] as [number, number], radius: 0.37 };
  if (w < 1024 || portrait) return { anchor: [0.5, 0.33] as [number, number], radius: 0.3 };
  return { anchor: [0.68, 0.44] as [number, number], radius: 0.37 };
}

/** Telemetry chips that float around the core. The numbers drift a little: they are scripted, not live. */
function useTelemetry(active: boolean) {
  const [v, setV] = useState({ agents: 128, tasks: 2481, latency: 38 });
  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      setV((p) => ({
        agents: Math.min(134, Math.max(122, p.agents + Math.round(Math.random() * 2 - 1))),
        tasks: Math.min(2640, Math.max(2390, p.tasks + Math.round(Math.random() * 60 - 28))),
        latency: Math.min(44, Math.max(34, p.latency + Math.round(Math.random() * 4 - 2))),
      }));
    }, 1800);
    return () => window.clearInterval(t);
  }, [active]);
  return v;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const core = useRef<NeuralCore | null>(null);
  const { entered } = useSite();
  const visible = useInView(root, '0px', 0.02);
  const telemetry = useTelemetry(visible && entered);

  // Build the core once; keep it sized to the hero.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const small = window.innerWidth < 720;
    const instance = new NeuralCore(el, { sphere: true, nodes: small ? 96 : 156, dust: small ? 46 : 96, ribbonLines: small ? 9 : 14, ...layout() });
    core.current = instance;
    const onResize = () => {
      instance.configure(layout());
      instance.resize();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    return () => {
      ro.disconnect();
      instance.destroy();
      core.current = null;
    };
  }, []);

  // Run only while the hero is on screen, and never under reduced motion.
  useEffect(() => {
    const instance = core.current;
    if (!instance) return;
    if (visible && entered && !prefersReducedMotion() && !document.hidden) instance.start();
    else {
      instance.stop();
      instance.draw();
    }
    const onVis = () => (document.hidden ? instance.stop() : visible && entered && !prefersReducedMotion() && instance.start());
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [visible, entered]);

  // The scene leans toward the pointer; the chips drift the other way for depth.
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      core.current?.setPointer(e.clientX - rect.left, e.clientY - rect.top);
      el.style.setProperty('--px', ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
      el.style.setProperty('--py', ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
    };
    const onLeave = () => {
      core.current?.setPointer(null);
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useGsap(
    root,
    () => {
      if (prefersReducedMotion()) return;
      if (!entered) {
        gsap.set('.hero-line', { yPercent: 115 });
        gsap.set('.hero-fade', { autoAlpha: 0, y: 20 });
        gsap.set('.hero-canvas', { autoAlpha: 0, scale: 1.25 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.hero-canvas', { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 2.6, ease: 'power3.out' }, 0)
        .fromTo('.hero-line', { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.35)
        .fromTo('.hero-fade', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out' }, 0.9);
      gsap.to('.hero-canvas', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-copy', { yPercent: -10, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: '15% top', end: '80% top', scrub: true } });
    },
    [entered],
  );

  return (
    <section ref={root} id="top" className="relative flex min-h-[44rem] flex-col overflow-hidden lg:h-[100svh] lg:min-h-[42rem]" style={{ '--px': 0, '--py': 0 } as React.CSSProperties} aria-labelledby="hero-title">
      {/* ambient light */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-[30%] size-[110vw] max-w-[70rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(109,61,245,0.34),rgba(109,61,245,0.08)_55%,transparent)] lg:left-[69%] lg:top-[43%]" />
        <div className="absolute -left-[10%] bottom-[-20%] size-[60vw] max-w-[46rem] rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.12),transparent)]" />
        <div className="grid-floor absolute inset-x-0 bottom-0 h-[55%] origin-bottom [transform:perspective(900px)_rotateX(62deg)_scale(1.6)]" />
      </div>

      <canvas ref={canvas} className="hero-canvas absolute inset-0 size-full" aria-hidden="true" />

      {/* telemetry */}
      <div className="hero-fade pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        {(
          [
            ['Agents online', String(telemetry.agents), 'left-[49%] top-[21%]', -26, 0],
            ['Tasks / min', telemetry.tasks.toLocaleString('en-US'), 'right-[4.5%] top-[30%]', 34, 1.2],
            ['Decision latency', `${telemetry.latency} ms`, 'right-[9%] top-[64%]', 20, 2.1],
          ] as const
        ).map(([label, value, pos, depth, delay]) => (
          <div key={label} className={`absolute ${pos}`} style={{ transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${depth}px), 0)`, transition: 'transform 0.9s cubic-bezier(0.22,1,0.36,1)' }}>
            <div className="panel flex items-center gap-3 rounded-xl px-3.5 py-2.5 backdrop-blur-md" style={{ animation: `drift 7s ease-in-out ${delay}s infinite` }}>
              <span className="relative flex size-2">
                <span className="absolute inset-0 rounded-full bg-cyan" style={{ animation: 'ping 2.4s ease-out infinite' }} />
                <span className="relative size-2 rounded-full bg-cyan" />
              </span>
              <span>
                <span className="eyebrow block text-[0.58rem] text-dim">{label}</span>
                <span className="mono block text-[0.95rem] font-semibold leading-tight text-snow">{value}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* copy */}
      <div className="hero-copy wrap relative z-10 mt-auto pb-10 pt-[62vw] sm:pt-[46vw] lg:pb-14 lg:pt-0">
        <p className="hero-fade eyebrow mb-5 flex items-center gap-3 text-cyan-hi lg:mb-6">
          <span className="relative flex size-1.5">
            <span className="size-1.5 rounded-full bg-cyan" style={{ animation: 'blink 1.8s ease-in-out infinite' }} />
          </span>
          Intelligence in motion
        </p>
        <h1 id="hero-title" className="display text-[clamp(2.3rem,10.4vw,4.4rem)] lg:text-[clamp(3.5rem,6.1vw,5.75rem)]" aria-label="The future thinks differently.">
          <span className="mask" aria-hidden="true">
            <span className="hero-line">The future</span>
          </span>
          <span className="mask" aria-hidden="true">
            <span className="hero-line">
              thinks <span className="ink-signal max-sm:block">differently.</span>
            </span>
          </span>
        </h1>
        <div className="mt-7 flex flex-col gap-7 lg:mt-9 lg:flex-row lg:items-end lg:justify-between">
          <p className="hero-fade lede max-w-[30rem]">One intelligent platform. Endless possibilities. Transform your business with autonomous AI.</p>
          <div className="hero-fade flex flex-col gap-3 xs:flex-row lg:items-center">
            <button type="button" className="btn btn-primary" onClick={() => scrollToTarget('#capabilities')}>
              Explore the platform <Arrow />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => scrollToTarget('#how')}>
              See how it works
            </button>
          </div>
        </div>
        <div className="hero-fade mt-10 hidden items-center justify-between border-t border-line/70 pt-5 lg:flex">
          <button type="button" className="eyebrow group flex items-center gap-4 text-mist hover:text-snow" onClick={() => scrollToTarget('#intro')} aria-label="Scroll to the introduction">
            <span className="relative block h-9 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-cyan" style={{ animation: 'scroll-cue 2.2s cubic-bezier(0.65,0,0.35,1) infinite' }} />
            </span>
            Scroll to explore
          </button>
          <p className="eyebrow text-dim">Concept platform · telemetry on this page is simulated</p>
        </div>
      </div>
    </section>
  );
}
