import { useRef } from 'react';
import { FadeIn } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { WatchSlot, makePose } from '../components/WatchSlot';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const STATEMENT =
  'We removed everything that was not time. What remains is forty-four millimetres of aerospace titanium, a single dome of sapphire, and one orange line that tells you where to begin.';
const ACCENT = new Set(['time.', 'titanium,', 'sapphire,', 'orange']);

const MATERIALS = [
  {
    index: 'A',
    name: 'Grade 5 Titanium',
    spec: 'Ti-6Al-4V · 52 g',
    body: 'Milled from a single aerospace billet, then bead-blasted for forty minutes. Twice the strength of steel at nearly half the weight.',
  },
  {
    index: 'B',
    name: 'Sapphire Crystal',
    spec: '9 Mohs · Double dome',
    body: 'Grown for two weeks, cut with diamond, coated on both faces. Only a diamond will ever leave a mark on it.',
  },
  {
    index: 'C',
    name: 'Ceramic Bezel',
    spec: 'ZrO₂ · Laser-engraved',
    body: 'Zirconia fired at 1,450 °C and engraved to a depth of eighty microns. The scale will outlast the century.',
  },
  {
    index: 'D',
    name: 'FKM Band',
    spec: 'Fluoroelastomer · 22 mm',
    body: 'Dense, cool and indifferent to salt, sweat and sun. Quick-release bars mean it changes in four seconds.',
  },
];

const DIMENSIONS = [
  ['44', 'mm', 'Case diameter'],
  ['10.9', 'mm', 'Case height'],
  ['52', 'g', 'Without band'],
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);
  const pose = useRef(makePose({ rx: 0.28, ry: 0.55, rz: -0.06, fitW: 0.58, fitH: 0.42, parallax: 0.7 })).current;

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      '.statement-word',
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: { trigger: '.statement', start: 'top 78%', end: 'bottom 45%', scrub: 0.6 },
      },
    );
    gsap.to(pose, {
      ry: -1.15,
      rx: 0.12,
      rz: 0.04,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'bottom bottom', scrub: 0.4 },
    });
    gsap.utils.toArray<HTMLElement>('.material-row').forEach((row) => {
      gsap.from(row, { autoAlpha: 0, y: 40, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 90%', once: true } });
      gsap.from(row.querySelector('.material-rule'), {
        scaleX: 0,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: row, start: 'top 92%', once: true },
      });
    });
  });

  return (
    <section ref={root} id="design" className="relative overflow-x-clip pt-28 lg:pt-44" aria-labelledby="design-title">
      <div className="wrap relative z-30">
        <SectionLabel index="01" label="Design philosophy" meta="Form follows time" />
      </div>

      <div className="wrap mt-10 grid grid-cols-1 gap-x-10 lg:mt-20 lg:grid-cols-12">
        {/* the watch docks here: sticky on desktop, a stage of its own on mobile */}
        <div className="relative order-first lg:order-last lg:col-span-5">
          <div className="relative h-[68svh] lg:sticky lg:top-0 lg:h-screen">
            <div
              className="absolute left-1/2 top-1/2 aspect-square w-[130%] -translate-x-1/2 -translate-y-1/2"
              style={{ background: 'radial-gradient(closest-side, rgba(255,90,31,0.16), rgba(255,255,255,0.03) 55%, transparent 72%)' }}
              aria-hidden="true"
            />
            <WatchSlot pose={pose} className="absolute inset-0" />
            <div className="absolute inset-x-0 bottom-6 z-30 flex items-center justify-between lg:bottom-10">
              <span className="eyebrow">Fig. 01 — Profile</span>
              <span className="eyebrow">1 : 1.4</span>
            </div>
          </div>
        </div>

        <div className="relative z-30 pb-24 lg:col-span-7 lg:pb-44 lg:pt-[18vh]">
          <h2 id="design-title" className="statement headline text-[clamp(1.75rem,3.5vw,3.6rem)] leading-[1.08]" aria-label={STATEMENT}>
            {STATEMENT.split(' ').map((word, i) => (
              <span key={i} aria-hidden="true" className={`statement-word ${ACCENT.has(word) ? 'serif-accent text-ember' : ''}`}>
                {word}{' '}
              </span>
            ))}
          </h2>

          <FadeIn className="mt-14 grid max-w-xl grid-cols-3 gap-6 lg:mt-20">
            {DIMENSIONS.map(([value, unit, label]) => (
              <div key={label} className="border-l border-white/12 pl-4">
                <div className="tabular text-3xl font-light tracking-tight lg:text-[2.75rem] lg:leading-none">
                  {value}
                  <span className="ml-1 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-ember">{unit}</span>
                </div>
                <div className="eyebrow mt-3 leading-relaxed">{label}</div>
              </div>
            ))}
          </FadeIn>

          <div className="mt-20 lg:mt-36">
            <p className="eyebrow mb-6">Materials — four, and only four</p>
            <ul>
              {MATERIALS.map((m) => (
                <li key={m.name} className="material-row group relative">
                  <span className="material-rule absolute inset-x-0 top-0 h-px origin-left bg-white/12" />
                  <div className="grid grid-cols-[2.25rem_1fr] gap-x-4 py-7 transition-[padding] duration-500 ease-expo sm:grid-cols-[3rem_1fr_1fr] sm:gap-x-8 lg:py-9 lg:group-hover:pl-3">
                    <span className="font-mono text-xs text-ember">{m.index}</span>
                    <div>
                      <h3 className="text-2xl tracking-tight lg:text-[2rem] lg:leading-tight">{m.name}</h3>
                      <p className="eyebrow mt-3">{m.spec}</p>
                    </div>
                    <p className="col-start-2 mt-4 max-w-sm text-sm leading-relaxed text-mist transition-colors duration-500 group-hover:text-bone/90 sm:col-start-3 sm:mt-1">
                      {m.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="h-px w-full bg-white/12" />
          </div>
        </div>
      </div>
    </section>
  );
}
