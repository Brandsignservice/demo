import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SectionLabel } from '../components/SectionLabel';
import { WatchSlot, makePose } from '../components/WatchSlot';
import { useExperience } from '../context/Experience';
import { useGsap } from '../hooks/useGsap';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';
import type { AnchorId } from '../lib/watch/createWatch';

interface Step {
  id: string;
  anchor: AnchorId;
  kicker: string;
  title: string;
  accent: string;
  body: string;
  specs: Array<[string, string]>;
  pose: { rx: number; ry: number; rz: number };
}

const TAU = Math.PI * 2;

const STEPS: Step[] = [
  {
    id: 'dome',
    anchor: 'display',
    kicker: 'Front',
    title: 'Sapphire',
    accent: 'dome display',
    body: 'A 1.9-inch LTPO panel floats beneath a double-domed sapphire crystal. Two thousand nits at noon; a single nit at midnight.',
    specs: [
      ['Panel', 'LTPO 3 OLED · 1–120 Hz'],
      ['Peak brightness', '2,000 nits'],
      ['Crystal', 'Sapphire · AR both sides'],
    ],
    pose: { rx: 0.14, ry: -0.42, rz: 0.02 },
  },
  {
    id: 'crown',
    anchor: 'crown',
    kicker: 'Profile',
    title: 'Haptic',
    accent: 'crown',
    body: 'Forty-four knurled teeth and a linear motor that answers every degree of rotation. Scroll a list and feel each line pass.',
    specs: [
      ['Mechanism', 'Optical encoder · 0.5°'],
      ['Feedback', 'Linear resonant actuator'],
      ['Detail', 'Anodised signal ring'],
    ],
    pose: { rx: 0.08, ry: -1.32, rz: 0 },
  },
  {
    id: 'sensor',
    anchor: 'sensor',
    kicker: 'Case-back',
    title: 'BioCore',
    accent: 'sensor array',
    body: 'Eight photodiodes, four LED clusters and a titanium ECG electrode under a second sapphire lens, reading you 100 times a second.',
    specs: [
      ['Optical', 'PPG · 4 wavelengths'],
      ['Electrical', 'Single-lead ECG'],
      ['Thermal', 'Skin temperature ±0.1 °C'],
    ],
    pose: { rx: -0.16, ry: -TAU / 2 - 0.38, rz: 0.03 },
  },
  {
    id: 'band',
    anchor: 'lug',
    kicker: 'Lugs',
    title: 'Quick-release',
    accent: 'band system',
    body: 'Sculpted lugs carry a 22 mm FKM band on tool-free spring bars. Swap from boardroom to basalt in four seconds flat.',
    specs: [
      ['Lug width', '22 mm'],
      ['Band', 'FKM fluoroelastomer'],
      ['Buckle', 'Titanium pin, micro-blasted'],
    ],
    pose: { rx: 0.78, ry: -TAU - 0.3, rz: -0.08 },
  },
];

export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const dragZone = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const lineEnd = useRef<HTMLSpanElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const { stage } = useExperience();
  const pose = useRef(makePose({ ...STEPS[0].pose, fitW: 0.56, fitH: 0.37, parallax: 0.5, float: 0.6 })).current;

  // scroll-scrubbed rotation between the four views
  useGsap(root, () => {
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 0.56 },
      scrollTrigger: {
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: prefersReducedMotion() ? true : 0.5,
        onUpdate: (self) => {
          const next = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
          if (progressBar.current) progressBar.current.style.transform = `scaleY(${self.progress})`;
          if (next !== activeRef.current) {
            activeRef.current = next;
            setActive(next);
          }
        },
      },
    });
    STEPS.slice(1).forEach((step, i) => {
      tl.to(pose, { ...step.pose }, i + 0.72);
    });
    tl.to({}, { duration: 0.1 }, STEPS.length - 0.1);
  });

  // release any manual rotation when the chapter changes
  useEffect(() => {
    if (!stage) return;
    gsap.to(stage.drag, { yaw: 0, pitch: 0, duration: 1, ease: 'power3.out', overwrite: true });
  }, [active, stage]);

  // drag to rotate
  useEffect(() => {
    const zone = dragZone.current;
    if (!zone || !stage) return;
    let dragging = false;
    let lx = 0;
    let ly = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // keep vertical scrolling natural on phones
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      gsap.killTweensOf(stage.drag);
      zone.setPointerCapture(e.pointerId);
      zone.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      stage.drag.yaw += (e.clientX - lx) * 0.008;
      stage.drag.pitch = gsap.utils.clamp(-0.9, 0.9, stage.drag.pitch + (e.clientY - ly) * 0.006);
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      zone.style.cursor = '';
      if (zone.hasPointerCapture(e.pointerId)) zone.releasePointerCapture(e.pointerId);
    };
    zone.addEventListener('pointerdown', down);
    zone.addEventListener('pointermove', move);
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
    return () => {
      zone.removeEventListener('pointerdown', down);
      zone.removeEventListener('pointermove', move);
      zone.removeEventListener('pointerup', up);
      zone.removeEventListener('pointercancel', up);
      stage.drag.yaw = 0;
      stage.drag.pitch = 0;
    };
  }, [stage]);

  // pin the callout to the live 3D anchor
  useEffect(() => {
    if (!stage) return;
    const out = { x: 0, y: 0, visible: false };
    return stage.onFrame(() => {
      const d = dot.current;
      const l = line.current;
      const section = root.current;
      if (!d || !section) return;
      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.35 && rect.bottom > window.innerHeight * 0.75;
      stage.project(STEPS[activeRef.current].anchor, out);
      const show = inView && out.visible;
      d.style.opacity = show ? '1' : '0';
      d.style.transform = `translate3d(${out.x}px, ${out.y}px, 0)`;
      if (l && lineEnd.current) {
        const end = lineEnd.current.getBoundingClientRect();
        l.setAttribute('x1', String(end.right + 14));
        l.setAttribute('y1', String(end.top + end.height / 2));
        l.setAttribute('x2', String(out.x));
        l.setAttribute('y2', String(out.y));
        l.style.opacity = show && end.width > 0 ? '1' : '0';
      }
    });
  }, [stage]);

  const goTo = (i: number) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === root.current);
    if (!st) return;
    scrollToTarget(st.start + ((st.end - st.start) * (i + 0.45)) / STEPS.length);
  };

  const step = STEPS[active];

  return (
    <section ref={root} id="showcase" className="relative h-[460svh]" aria-labelledby="showcase-title">
      <div className="h-svh-safe sticky top-0 overflow-clip">
        <div className="absolute inset-0 bg-coal" aria-hidden="true">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 60% at 62% 50%, rgba(255,255,255,0.07), transparent 70%)' }} />
          <div
            className="absolute left-[62%] top-1/2 aspect-square w-[min(90vw,90svh)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] max-lg:left-1/2 max-lg:top-[34%]"
            style={{ maskImage: 'linear-gradient(180deg, #000, transparent 85%)' }}
          />
          <div className="absolute inset-x-0 top-0 h-px bg-white/[0.07]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.07]" />
        </div>

        {/* drag surface (the canvas itself never takes pointer events) */}
        <div
          ref={dragZone}
          data-cursor="Drag"
          className="absolute inset-y-[14%] left-[38%] right-[8%] z-30 hidden cursor-grab touch-pan-y lg:block"
          aria-hidden="true"
        />
        <WatchSlot pose={pose} className="absolute inset-x-0 top-[9%] h-[52%] lg:inset-y-0 lg:left-[28%] lg:right-[4%] lg:h-auto" />

        {/* live callout */}
        <svg className="pointer-events-none fixed inset-0 z-30 hidden size-full lg:block" aria-hidden="true">
          <line ref={line} stroke="var(--color-ember)" strokeWidth="1" strokeDasharray="2 4" style={{ opacity: 0, transition: 'opacity 0.4s' }} />
        </svg>
        <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-30 opacity-0 transition-opacity duration-300" aria-hidden="true">
          <span className="absolute -left-1.5 -top-1.5 size-3 rounded-full bg-ember shadow-[0_0_18px_4px_rgba(255,90,31,0.7)]" />
          <span className="absolute -left-1.5 -top-1.5 size-3 rounded-full border border-ember" style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
        </div>

        <div className="wrap relative z-30 flex h-full flex-col pb-7 pt-24 lg:pb-10 lg:pt-28 pointer-events-none">
          <SectionLabel index="02" label="Interactive showcase" meta="Scroll or drag to rotate" />
          <h2 id="showcase-title" className="sr-only">
            Interactive product showcase
          </h2>

          <div className="mt-auto grid grid-cols-1 lg:mb-auto lg:max-w-[30rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-4">
                  <span className="tabular font-mono text-xs text-ember">
                    0{active + 1}
                    <span className="text-fog"> / 0{STEPS.length}</span>
                  </span>
                  <span ref={lineEnd} className="eyebrow !text-bone/80">
                    {step.kicker}
                  </span>
                </div>
                <h3 className="headline mt-4 text-[clamp(2.25rem,5.2vw,5rem)] lg:mt-6">
                  {step.title} <span className="serif-accent text-ember">{step.accent}</span>
                </h3>
                <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-mist lg:mt-6 lg:text-base">{step.body}</p>
                <dl className="mt-5 hidden max-w-md sm:block lg:mt-9">
                  {step.specs.map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-6 border-t border-white/10 py-3">
                      <dt className="eyebrow">{k}</dt>
                      <dd className="text-right text-sm text-bone/90">{v}</dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between lg:mt-0">
            <div className="pointer-events-auto flex gap-2" role="tablist" aria-label="Product views">
              {STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`${s.title} ${s.accent}`}
                  onClick={() => goTo(i)}
                  className={`group h-9 rounded-full border px-4 font-mono text-[0.625rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
                    i === active ? 'border-ember bg-ember text-ink' : 'border-white/15 text-mist hover:border-white/40 hover:text-bone'
                  }`}
                >
                  <span className="sm:hidden">0{i + 1}</span>
                  <span className="hidden sm:inline">{s.kicker}</span>
                </button>
              ))}
            </div>
            <span className="eyebrow hidden items-center gap-3 lg:flex">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M1 9h16M4.5 5.5 1 9l3.5 3.5M13.5 5.5 17 9l-3.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Drag to rotate
            </span>
          </div>
        </div>

        {/* chapter progress */}
        <div className="absolute right-[var(--gutter)] top-1/2 z-30 hidden h-40 w-px -translate-y-1/2 bg-white/12 lg:block" aria-hidden="true">
          <div ref={progressBar} className="h-full w-px origin-top scale-y-0 bg-ember" />
        </div>
      </div>
    </section>
  );
}
