import { useRef } from 'react';
import { ArrowLink } from '../components/Arrow';
import { Fade, Marker, Plate } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const STATEMENT =
  'Atelier is a practice of architects and interior designers. We make houses, villas and quiet public rooms — places where proportion, material and daylight are worked on until nothing is left to add.';
const ITALIC = new Set(['proportion,', 'material', 'daylight']);

export function Studio() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      '.studio-word',
      { opacity: 0.16 },
      { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.studio-statement', start: 'top 82%', end: 'bottom 55%', scrub: 0.8 } },
    );
    gsap.fromTo('.studio-letter', { yPercent: 12 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  return (
    <section ref={root} id="studio" className="relative overflow-x-clip pb-28 pt-24 lg:pb-48 lg:pt-36" aria-labelledby="studio-title">
      <span className="studio-letter display pointer-events-none absolute -right-[4vw] top-[8%] select-none text-[46vw] leading-none text-cream lg:text-[34vw]" aria-hidden="true">
        A
      </span>
      <div className="frame relative">
        <Marker index="01" title="Studio" />
        <div className="mt-14 grid gap-x-10 lg:mt-24 lg:grid-cols-12">
          <h2 id="studio-title" aria-label={STATEMENT} className="studio-statement display text-[clamp(1.9rem,4.15vw,4.5rem)] leading-[1.1] lg:col-span-10">
            {STATEMENT.split(' ').map((w, i) => (
              <span key={i} aria-hidden="true" className={`studio-word ${ITALIC.has(w) ? 'italic text-bronze-deep' : ''}`}>
                {w}{' '}
              </span>
            ))}
          </h2>
        </div>

        <div className="mt-20 grid items-start gap-x-10 gap-y-14 lg:mt-36 lg:grid-cols-12">
          <figure className="lg:col-span-5 lg:col-start-1">
            <Plate
              src="/images/studio"
              small={600}
              width={1200}
              height={1500}
              sizes="(min-width: 1024px) 40vw, 100vw"
              alt="The studio: a long oak table covered in white massing models, a wall of books and samples, tall steel windows."
              className="aspect-[4/5]"
            />
            <figcaption className="caption mt-4 flex justify-between text-stone">
              <span>The studio, Lisbon</span>
              <span>Fig. 01</span>
            </figcaption>
          </figure>

          <div className="lg:col-span-5 lg:col-start-8 lg:pt-24">
            <Fade>
              <p className="display text-[clamp(1.6rem,2.3vw,2.4rem)] leading-[1.2]">
                Founded in 2013, we are twenty-two people working from one long table.
              </p>
            </Fade>
            <Fade className="mt-8 space-y-5 text-ink" delay={0.1}>
              <p>
                We take on a small number of commissions each year and stay with them from the first site walk to the last door handle. Architecture,
                interiors and landscape are drawn by the same hands, so the garden wall knows what the kitchen is doing.
              </p>
              <p>
                Our buildings are rarely loud. They are meant to be lived in for a long time — to weather, to be repaired, and to feel a little better
                every year.
              </p>
            </Fade>
            <Fade className="mt-10 grid grid-cols-2 gap-8 border-t border-charcoal/15 pt-8" delay={0.15}>
              <p>
                <span className="caption mb-2 block text-stone">Offices</span>
                Lisbon · Milan
              </p>
              <p>
                <span className="caption mb-2 block text-stone">Working in</span>
                Eleven countries
              </p>
            </Fade>
            <Fade className="mt-10" delay={0.2}>
              <ArrowLink href="#philosophy">Read our philosophy</ArrowLink>
            </Fade>
          </div>
        </div>
      </div>
    </section>
  );
}
