import { useRef } from 'react';
import { Counter } from '../components/Counter';
import { Marker } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const STATS = [
  { to: 12, suffix: '+', pad: 2, label: 'Years of experience', note: 'Practising since 2013' },
  { to: 48, suffix: '', pad: 2, label: 'Completed projects', note: 'Across eleven countries' },
  { to: 15, suffix: '', pad: 2, label: 'International collaborations', note: 'With engineers, makers and artists' },
  { to: 8, suffix: '', pad: 2, label: 'Design awards', note: 'For architecture and interiors' },
];

export function Stats() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: '.stat-grid', start: 'top 86%', once: true };
    gsap.from('.stat-rule', { scaleY: 0, duration: 1.8, ease: 'expo.out', stagger: 0.12, scrollTrigger: st });
    gsap.from('.stat-fade', { autoAlpha: 0, y: 20, duration: 1.6, ease: 'expo.out', stagger: 0.08, delay: 0.3, scrollTrigger: st });
  });

  return (
    <section ref={root} id="studio-in-numbers" className="relative pb-28 pt-24 lg:pb-40 lg:pt-32" aria-labelledby="stats-title">
      <div className="frame">
        <Marker index="06" title="The studio in numbers" />
        <h2 id="stats-title" className="sr-only">
          The studio in numbers
        </h2>
        <dl className="stat-grid mt-16 grid grid-cols-2 gap-y-16 lg:mt-24 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`relative px-5 first:pl-0 lg:px-10 ${i % 2 === 0 ? 'max-lg:pl-0' : ''}`}>
              {i > 0 && <span className={`stat-rule absolute left-0 top-0 h-full w-px origin-top bg-charcoal/15 ${i === 2 ? 'max-lg:hidden' : ''}`} />}
              <dd className="display tabular flex items-start text-[clamp(4.5rem,10.5vw,11.5rem)] leading-[0.82]">
                {s.to < 10 && <span aria-hidden="true">0</span>}
                <Counter to={s.to} duration={2.8} />
                {s.suffix && <span className="ml-1 mt-[0.12em] text-[0.4em] text-bronze">{s.suffix}</span>}
              </dd>
              <dt className="stat-fade caption mt-7 text-charcoal">{s.label}</dt>
              <p className="stat-fade mt-2 text-[0.95rem] text-stone">{s.note}</p>
            </div>
          ))}
        </dl>
        <p className="mt-14 text-[0.8125rem] text-stone">Fictional portfolio statistics.</p>
      </div>
    </section>
  );
}
