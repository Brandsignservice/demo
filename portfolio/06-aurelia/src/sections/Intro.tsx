import { useRef } from 'react';
import { Picture } from '../components/Picture';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

const STATEMENT =
  'Aurelia is a travel house for people who collect feelings rather than stamps. We plan fewer journeys, slower ones — each drawn around a place we know by heart and the person standing in it.';

const FIGURES = [
  { n: '06', label: 'Destinations we know by heart' },
  { n: '04', label: 'Signature ways to travel' },
  { n: '01', label: 'Curator for every journey' },
];

export function Intro() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    // the statement fills with ink as it is read
    gsap.fromTo('[data-word]', { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 48%', scrub: true } });
    gsap.fromTo('[data-float="a"]', { yPercent: 9 }, { yPercent: -9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('[data-float="b"]', { yPercent: 34 }, { yPercent: -34, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  return (
    <section id="intro" ref={root} className="relative overflow-x-clip py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p data-fade className="label eyebrow text-ink/60">
            A travel house
          </p>
          <p data-statement className="serif mt-7 text-[clamp(1.7rem,3.5vw,3.1rem)] leading-[1.14] text-ocean" aria-label={STATEMENT}>
            {STATEMENT.split(' ').map((w, i) => (
              <span key={i} data-word aria-hidden className="inline-block whitespace-pre">
                {w}{' '}
              </span>
            ))}
          </p>
          <dl data-stagger className="mt-12 grid grid-cols-1 gap-6 border-t border-ink/12 pt-8 xs:grid-cols-3">
            {FIGURES.map((f) => (
              <div key={f.n} className="flex flex-row-reverse items-baseline justify-end gap-4 xs:flex-col-reverse xs:gap-2">
                <dt className="text-sm leading-snug text-ink/65">{f.label}</dt>
                <dd className="serif-i text-[2.6rem] leading-none text-ember xs:text-5xl">{f.n}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[24rem] lg:col-span-5 lg:mr-0 lg:max-w-[27rem]">
          <div data-float="a">
            <div data-image className="arch aspect-[3/4] overflow-hidden">
              <Picture src="/images/intro-arch" alt="A turquoise shoreline with small boats and the long shadows of palms, seen from above" sizes="(min-width: 1024px) 432px, 384px" className="h-full w-full object-cover" />
            </div>
          </div>
          <div data-float="b" className="absolute -left-6 bottom-[8%] w-[38%] sm:-left-12">
            <div data-fade className="aspect-square overflow-hidden rounded-full ring-[6px] ring-ivory">
              <Picture src="/images/intro-round" alt="A palm leaning over a beach at sunset" sizes="170px" className="h-full w-full object-cover" />
            </div>
          </div>
          {/* rotating seal */}
          <div className="absolute -right-3 -top-8 h-28 w-28 text-ocean sm:-right-8 sm:h-32 sm:w-32" aria-hidden>
            <svg viewBox="0 0 120 120" className="h-full w-full" style={{ animation: 'spin-slow 26s linear infinite' }}>
              <defs>
                <path id="seal" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
              </defs>
              <circle cx="60" cy="60" r="59" fill="var(--color-ivory)" />
              <text fill="currentColor" fontSize="10.500" fontFamily="var(--font-sans)" fontWeight="650">
                <textPath href="#seal" textLength="282" lengthAdjust="spacing">
                  THE WORLD IS YOURS · AURELIA ·
                </textPath>
              </text>
            </svg>
            <span className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sunset" />
          </div>
        </div>
      </div>
    </section>
  );
}
