import { useRef, useState } from 'react';
import { Picture } from '../components/Picture';
import { Chapter, FadeUp, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

/** Positions are percentages of the orthographic plan render (6.6 m wide, nose to the right). */
const POINTS = [
  { n: '01', x: 84, y: 37, title: 'Splitter', body: 'Splits the air at the nose: over the body for cooling, under it for grip.' },
  { n: '02', x: 36, y: 25, title: 'Side intake', body: 'The door scallop accelerates air into the intake that feeds the V12.' },
  { n: '03', x: 31, y: 50, title: 'Louvred deck', body: 'Heat leaves through nineteen carbon louvres directly above the engine.' },
  { n: '04', x: 19, y: 66, title: 'Active wing', body: 'Sweeps 0 – 28°, trimming drag on the straight and braking on the way in.' },
];

// streamlines hugging the plan-view silhouette (viewBox 0 0 1000 562)
const FLOW = [
  'M1000 281 C 930 281, 905 281, 880 281',
  'M1000 232 C 930 228, 880 150, 760 128 S 520 138, 420 128 S 180 118, 0 132',
  'M1000 330 C 930 334, 880 412, 760 434 S 520 424, 420 434 S 180 444, 0 430',
  'M1000 180 C 900 170, 860 96, 740 80 S 400 92, 0 84',
  'M1000 382 C 900 392, 860 466, 740 482 S 400 470, 0 478',
  'M1000 120 C 880 104, 800 44, 600 40 S 200 52, 0 40',
  'M1000 442 C 880 458, 800 518, 600 522 S 200 510, 0 522',
];

const DETAILS = [
  { src: '/images/detail-nose', alt: 'Low front view: LED light blades above a full-width intake and carbon splitter.', title: 'The leading edge', meta: 'Fig. A — Nose', cls: 'lg:col-span-6' },
  { src: '/images/detail-intake', alt: 'The scalloped door and side intake, lit by a long white highlight.', title: 'The scallop', meta: 'Fig. B — Flank', cls: 'lg:col-span-4 lg:mt-40' },
  { src: '/images/detail-deck', alt: 'The teardrop canopy and louvred engine cover seen from above and behind.', title: 'The spine', meta: 'Fig. C — Deck', cls: 'lg:col-span-5 lg:col-start-2 lg:-mt-10' },
];

export function Aero() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo('.aero-plan', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.aero-stage', start: 'top bottom', end: 'center center', scrub: 0.5 } });
    gsap.from('.aero-flow path', { strokeDashoffset: 1400, strokeDasharray: 1400, duration: 2.6, ease: 'power2.out', stagger: 0.12, scrollTrigger: { trigger: '.aero-stage', start: 'top 55%', once: true }, clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.from('.aero-point', { autoAlpha: 0, scale: 0, duration: 0.8, ease: 'back.out(2)', stagger: 0.14, scrollTrigger: { trigger: '.aero-stage', start: 'top 45%', once: true } });
    gsap.utils.toArray<HTMLElement>('.aero-detail').forEach((el) => {
      gsap.fromTo(el.querySelector('.aero-detail-frame'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      gsap.fromTo(el.querySelector('img'), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  const p = POINTS[active];

  return (
    <section ref={root} id="aero" className="relative overflow-x-clip pt-6 lg:pt-10" aria-labelledby="aero-title">
      <div className="shell">
        <Chapter index="05" title="Aerodynamic design" />
        <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
          <MaskLines
            id="aero-title"
            label="Shaped by the wind."
            className="display text-[clamp(3.2rem,9.4vw,11rem)] lg:col-span-8"
            lines={[<span className="metal">Shaped by</span>, <span className="outline-text">the wind.</span>]}
          />
          <FadeUp className="grid grid-cols-3 gap-4 lg:col-span-4 lg:pb-4">
            {[
              ['0.31', 'Drag coefficient'],
              ['1,050', 'kg downforce'],
              ['4,000', 'Tunnel hours'],
            ].map(([v, k]) => (
              <div key={k} className="border-l border-white/15 pl-4">
                <p className="display metal text-3xl lg:text-5xl">{v}</p>
                <p className="label mt-2 leading-relaxed">{k}</p>
              </div>
            ))}
          </FadeUp>
        </div>
      </div>

      {/* plan view with live airflow */}
      <div className="aero-stage relative mt-10 lg:mt-16">
        <div className="relative mx-auto aspect-[16/9] w-full max-w-[110rem] overflow-hidden">
          <Picture
            src="/images/aero-top"
            widths={[1200]}
            full={2400}
            ratio={[16, 9]}
            alt="Plan view of the VELOX V12 from directly above: waisted body, teardrop glass canopy and louvred engine cover."
            className="aero-plan absolute inset-0 size-full object-cover"
          />
          <svg viewBox="0 0 1000 562" preserveAspectRatio="none" className="aero-flow pointer-events-none absolute inset-0 size-full" aria-hidden="true">
            {FLOW.map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="rgba(200,204,209,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path
                  d={d}
                  fill="none"
                  stroke={i === 0 ? 'rgba(225,18,10,0)' : 'var(--color-red)'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="60 200"
                  vectorEffect="non-scaling-stroke"
                  style={{ animation: `flow ${2.2 + (i % 3) * 0.5}s linear infinite`, animationDelay: `${-i * 0.37}s` }}
                />
              </g>
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_50%,transparent_55%,#030303_100%)]" aria-hidden="true" />

          {POINTS.map((pt, i) => (
            <button
              key={pt.n}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-pressed={i === active}
              aria-label={`${pt.title}: ${pt.body}`}
              className="aero-point group absolute -translate-x-1/2 -translate-y-1/2 p-3"
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            >
              <span className={`relative grid size-7 place-items-center border font-display text-xs font-600 transition-colors duration-300 lg:size-9 lg:text-sm ${i === active ? 'border-red bg-red text-white' : 'border-white/60 bg-void/70 text-white group-hover:border-red'}`}>
                {pt.n}
                {i === active && <span className="absolute inset-0 border border-red" style={{ animation: 'pulse 2s ease-out infinite' }} />}
              </span>
            </button>
          ))}
        </div>

        <div className="shell">
          <div className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4" role="list">
            {POINTS.map((pt, i) => (
              <button
                key={pt.n}
                type="button"
                role="listitem"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`relative bg-void p-6 text-left transition-colors duration-500 lg:p-8 ${i === active ? '!bg-graphite/80' : ''}`}
              >
                <span className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-red transition-transform duration-700 ease-out ${i === active ? 'scale-x-100' : 'scale-x-0'}`} />
                <span className="label !text-red">{pt.n}</span>
                <span className="mt-3 block font-display text-3xl font-600 uppercase tracking-wide">{pt.title}</span>
                <span className="mt-2 block text-sm font-300 leading-relaxed text-steel">{pt.body}</span>
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {p.title}: {p.body}
          </p>
        </div>
      </div>

      {/* exterior details */}
      <div className="shell mt-20 lg:mt-36">
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 lg:grid-cols-12">
          {DETAILS.map((d, i) => (
            <figure key={d.src} className={`aero-detail group ${d.cls} ${i === 1 ? 'lg:col-start-8' : ''}`}>
              <div className="aero-detail-frame brackets relative aspect-[4/3] overflow-hidden bg-carbon">
                <Picture
                  src={d.src}
                  widths={[800]}
                  full={1600}
                  ratio={[4, 3]}
                  alt={d.alt}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="absolute inset-x-0 -inset-y-[8%] h-[116%] w-full object-cover transition-[scale] duration-[1600ms] ease-out group-hover:scale-[1.06]"
                />
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                <span className="font-display text-2xl font-600 uppercase tracking-wide lg:text-3xl">{d.title}</span>
                <span className="label">{d.meta}</span>
              </figcaption>
            </figure>
          ))}
          <FadeUp className="flex items-end lg:col-span-4 lg:col-start-8">
            <p className="font-display text-3xl font-500 uppercase leading-[1.05] tracking-wide text-silver lg:text-[2.6rem]">
              No surface is styled. <span className="italic text-white">Each one is a decision the air made for us.</span>
            </p>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
