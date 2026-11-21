import { useRef } from 'react';
import { Counter } from '../components/Counter';
import { Chapter, FadeUp, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const SEGMENTS = 64;

export function Performance() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    // the shift-light bar sweeps up as the section scrolls through
    const segs = gsap.utils.toArray<HTMLElement>('.rev-seg');
    gsap.fromTo(
      segs,
      { opacity: 0.12 },
      { opacity: 1, ease: 'none', stagger: { each: 0.02 }, duration: 0.1, scrollTrigger: { trigger: '.rev-bar', start: 'top 92%', end: 'top 30%', scrub: 0.4 } },
    );
    gsap.from('.perf-row', { autoAlpha: 0, x: 60, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.perf-rows', start: 'top 82%', once: true } });
    gsap.from('.perf-rule', { scaleX: 0, duration: 1.5, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.perf-rows', start: 'top 82%', once: true } });
    gsap.fromTo('.perf-speed', { xPercent: 4 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.perf-lines span', { xPercent: -60 }, { xPercent: 160, ease: 'none', stagger: 0.05, scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  });

  return (
    <section ref={root} id="performance" className="relative overflow-x-clip py-24 lg:py-40" aria-labelledby="performance-title">
      <div className="perf-lines pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden="true">
        {[12, 27, 49, 66, 88].map((top, i) => (
          <span key={top} className="absolute left-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ top: `${top}%`, width: `${30 + i * 9}%` }} />
        ))}
      </div>

      <div className="shell relative">
        <Chapter index="04" title="Performance statistics" />
        <MaskLines
          id="performance-title"
          label="Measured in heartbeats."
          className="display mt-10 text-[clamp(3.2rem,9.4vw,11rem)] lg:mt-16"
          lines={[<span className="outline-text">Measured in</span>, <span className="metal">heartbeats.</span>]}
        />

        <div className="mt-14 grid gap-x-14 gap-y-16 lg:mt-24 lg:grid-cols-12">
          {/* the headline number */}
          <div className="lg:col-span-7">
            <p className="label">Maximum speed</p>
            <p className="perf-speed display metal mt-2 text-[clamp(9rem,31vw,30rem)] font-800 leading-[0.78]">
              <Counter to={385} duration={3} />
            </p>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-3xl font-600 uppercase tracking-[0.3em] text-red lg:text-5xl">km/h</span>
              <span className="label">Electronically unrestricted</span>
            </div>
            <div className="rev-bar mt-8 flex gap-[3px]" aria-hidden="true">
              {Array.from({ length: SEGMENTS }, (_, i) => (
                <span key={i} className={`rev-seg h-5 flex-1 -skew-x-[22deg] lg:h-7 ${i > SEGMENTS * 0.8 ? 'bg-red' : 'bg-silver'}`} />
              ))}
            </div>
            <div className="mt-3 flex justify-between font-display text-sm font-500 tracking-[0.3em] text-ash" aria-hidden="true">
              {[0, 100, 200, 300, 385].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
          </div>

          {/* the rest */}
          <dl className="perf-rows lg:col-span-5 lg:pt-10">
            <div className="perf-row relative py-8">
              <span className="perf-rule absolute inset-x-0 top-0 h-px origin-left bg-white/20" />
              <dt className="label">0 – 100 km/h</dt>
              <dd className="mt-3 flex items-baseline gap-4">
                <span className="display metal text-[clamp(4.5rem,9vw,9rem)]">
                  <Counter to={2.4} decimals={1} />
                </span>
                <span className="font-display text-2xl font-600 uppercase tracking-[0.25em] text-red lg:text-3xl">seconds</span>
              </dd>
            </div>
            <div className="perf-row relative py-8">
              <span className="perf-rule absolute inset-x-0 top-0 h-px origin-left bg-white/20" />
              <dt className="label">Power</dt>
              <dd className="mt-3 flex items-baseline gap-4">
                <span className="display metal text-[clamp(4.5rem,9vw,9rem)]">
                  <Counter to={1200} />
                </span>
                <span className="font-display text-2xl font-600 uppercase tracking-[0.25em] text-red lg:text-3xl">HP</span>
              </dd>
            </div>
            <div className="perf-row relative py-8">
              <span className="perf-rule absolute inset-x-0 top-0 h-px origin-left bg-white/20" />
              <dt className="label">Engine</dt>
              <dd className="mt-3">
                <span className="display metal block text-[clamp(3.4rem,6.6vw,6.5rem)]">Twin-Turbo V12</span>
                <span className="mt-3 block text-sm font-300 text-steel">6,498 cc · 65° · 48 valves · 9,000 rpm</span>
              </dd>
              <span className="perf-rule absolute inset-x-0 bottom-0 h-px origin-left bg-white/20" />
            </div>
          </dl>
        </div>

        <FadeUp className="mt-12">
          <p className="text-[0.8125rem] font-300 text-ash">Fictional concept specifications.</p>
        </FadeUp>
      </div>
    </section>
  );
}
