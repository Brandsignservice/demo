import { useEffect, useRef } from 'react';
import { Button } from '../components/Button';
import { Embers } from '../components/Embers';
import { WatchSlot, makePose } from '../components/WatchSlot';
import { useExperience } from '../context/Experience';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const LINES = ['TIME.', 'REDEFINED.'];

function Headline() {
  return (
    <h1
      aria-label="Time. Redefined."
      className="display pointer-events-none absolute inset-x-0 top-[12svh] z-10 select-none whitespace-nowrap px-[var(--gutter)] text-[16.2vw] text-bone sm:top-[14svh] lg:top-1/2 lg:-translate-y-[56%] lg:text-[min(17.2vw,36svh)]"
    >
      {LINES.map((line, i) => (
        <span key={line} className={`hero-line hero-line-${i} block ${i === 1 ? 'text-right' : ''}`} aria-hidden="true">
          {line.split('').map((ch, j) => (
            <span key={j} className="mask">
              <span className="hero-char">{ch}</span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

const STATS = [
  { value: '14', unit: 'days', label: 'Battery life' },
  { value: '2,000', unit: 'nits', label: 'Sapphire display' },
  { value: '10', unit: 'ATM', label: 'Water resistance' },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { entered, stage } = useExperience();
  const pose = useRef(makePose({ rx: 0.1, ry: -0.5, rz: 0.05, fitW: 0.54, fitH: 0.52 })).current;

  // entrance — fires when the loader shutters open
  useGsap(
    root,
    () => {
      if (prefersReducedMotion()) return;
      if (!entered) {
        gsap.set('.hero-char', { yPercent: 115 });
        gsap.set('.hero-fade', { autoAlpha: 0, y: 26 });
        gsap.set('.hero-ring', { autoAlpha: 0, scale: 0.8 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.hero-char', { yPercent: 115, duration: 1.5, stagger: { each: 0.04, from: 'start' } }, 0.1)
        .from('.hero-ring', { autoAlpha: 0, scale: 0.8, duration: 2.2, stagger: 0.15 }, 0.2)
        .from('.hero-fade', { autoAlpha: 0, y: 26, duration: 1.3, stagger: 0.09 }, 0.95);

      // scroll-out choreography
      gsap.to('.hero-line-0', { xPercent: -9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-line-1', { xPercent: 9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-ui', { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { trigger: root.current, start: '12% top', end: '55% top', scrub: true } });
      gsap.to('.hero-glow', { yPercent: 18, scale: 1.15, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(pose, { ry: 0.25, rx: 0.3, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
    },
    [entered],
  );

  // bring the watch itself on stage
  useEffect(() => {
    if (!stage || !entered) return;
    if (prefersReducedMotion()) {
      stage.intro.value = 1;
      return;
    }
    const tween = gsap.to(stage.intro, { value: 1, duration: 2.8, ease: 'expo.out', delay: 0.15 });
    return () => {
      tween.kill();
    };
  }, [stage, entered]);

  return (
    <section ref={root} id="top" className="h-svh-safe relative min-h-[40rem] overflow-clip">
      {/* atmosphere */}
      <div className="absolute inset-0" aria-hidden="true">
        <div
          className="hero-glow absolute left-1/2 top-[58%] aspect-square w-[min(150vw,125svh)] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,96,36,0.62), rgba(255,90,31,0.3) 34%, rgba(255,90,31,0.1) 60%, transparent 78%)',
            animation: 'drift 14s ease-in-out infinite',
          }}
        />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 85% at 50% 45%, transparent 50%, rgba(6,6,7,0.8) 100%)' }} />
        <div className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-ink via-ink/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-ink to-transparent" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="hero-ring absolute left-1/2 top-1/2 size-[min(64vw,60svh)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]">
            <div className="absolute inset-0" style={{ animation: 'orbit 28s linear infinite' }}>
              <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember shadow-[0_0_14px_3px_rgba(255,90,31,0.8)]" />
            </div>
          </div>
          <div className="hero-ring absolute left-1/2 top-1/2 size-[min(96vw,90svh)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.05]" />
          <div className="hero-ring absolute left-1/2 top-1/2 size-[min(132vw,124svh)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]">
            <div className="absolute inset-0" style={{ animation: 'orbit 60s linear infinite reverse' }}>
              <span className="absolute left-1/2 top-0 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-silver/70" />
            </div>
          </div>
        </div>
        <Embers className="absolute inset-0 size-full" />
      </div>

      <Headline />
      <WatchSlot pose={pose} className="absolute inset-x-0 bottom-[25%] top-[27%] lg:bottom-[8%] lg:top-[8%]" fallbackScale={1.15} />

      {/* foreground UI */}
      <div className="hero-ui absolute inset-0 z-30">
        <div className="wrap absolute inset-x-0 top-[5.5rem] hidden items-center justify-between lg:flex">
          <span className="hero-fade eyebrow">
            <span className="mr-3 inline-block size-1.5 translate-y-[-1px] rounded-full bg-ember align-middle" style={{ animation: 'blink 2.4s ease-in-out infinite' }} />
            N° 01 — Series One
          </span>
          <span className="hero-fade eyebrow">44 mm · Grade 5 Titanium · Sapphire</span>
        </div>

        <div className="wrap absolute inset-x-0 bottom-0 grid grid-cols-1 items-end gap-6 pb-7 lg:grid-cols-[1fr_auto_1fr] lg:pb-10">
          <div>
            <p className="hero-fade max-w-[24rem] text-[0.9375rem] leading-relaxed text-bone/75 lg:text-base">
              Meet <span className="text-bone">NEXORA Series One</span>. Aerospace titanium, a sapphire dome and on-device intelligence — engineered to
              run fourteen days between charges.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 lg:mt-7">
              <span className="hero-fade">
                <Button href="#design" size="lg" icon="down">
                  Discover Nexora
                </Button>
              </span>
              <span className="hero-fade">
                <Button href="#technology" variant="ghost" size="lg">
                  Explore features
                </Button>
              </span>
            </div>
          </div>

          <a
            href="#design"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#design');
            }}
            className="hero-fade hidden flex-col items-center gap-3 pb-1 lg:flex"
            aria-label="Scroll to design philosophy"
          >
            <span className="eyebrow">Scroll</span>
            <span className="relative block h-14 w-px overflow-hidden bg-white/15">
              <span className="absolute inset-0 bg-ember" style={{ animation: 'scroll-line 2.2s cubic-bezier(0.76,0,0.24,1) infinite' }} />
            </span>
          </a>

          <dl className="hidden justify-end gap-10 lg:flex">
            {STATS.map((s) => (
              <div key={s.label} className="hero-fade">
                <dd className="tabular text-[1.75rem] font-light leading-none tracking-tight">
                  {s.value}
                  <span className="ml-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-ember">{s.unit}</span>
                </dd>
                <dt className="eyebrow mt-3">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
