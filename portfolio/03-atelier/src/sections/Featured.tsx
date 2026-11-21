import { useRef } from 'react';
import { ArrowLink } from '../components/Arrow';
import { Fade, Lines, Marker, Plate } from '../components/Reveal';
import { useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const FACTS = [
  ['Location', 'Paros, Cyclades'],
  ['Completed', '2025'],
  ['Area', '410 m² on a 2,300 m² site'],
  ['Scope', 'Architecture · Interiors · Landscape'],
  ['Structure', 'Post-tensioned concrete, 9 m cantilever'],
  ['Team', 'Atelier with Kallos Engineers'],
];

const CHAPTERS = [
  { n: 'I', title: 'A room between court and sea', body: 'The brief was one sentence: “We want to wake up in the horizon.” So the main floor is a single glass room with a walled court behind it and the Aegean in front. You see the sea through the house before you have opened the door.' },
  { n: 'II', title: 'Stone that came from the hill', body: 'The plinth is cut into the rock shelf and paved in the travertine that floors the living room, so inside and terrace read as one continuous ground. The pool is simply the place where that ground becomes water.' },
  { n: 'III', title: 'One stair, one slot of sky', body: 'Upstairs is quiet and closed. The only way up is a run of oak treads cantilevered from a plaster wall, lit from a slot in the roof — a sundial that tells the family what time it is.' },
];

export function Featured() {
  const root = useRef<HTMLElement>(null);
  const { openProject } = useSite();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    // the opening plate widens to full bleed as it arrives
    gsap.fromTo('.feat-wide', { clipPath: 'inset(8% 9% 8% 9%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.feat-wide', start: 'top 90%', end: 'top 15%', scrub: 0.8 } });
    gsap.fromTo('.feat-wide img', { scale: 1.25 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.feat-wide', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.feat-title-line', { yPercent: 105, duration: 1.9, ease: 'expo.out', stagger: 0.16, scrollTrigger: { trigger: '.feat-wide', start: 'top 35%', once: true } });
    gsap.utils.toArray<HTMLElement>('.feat-chapter').forEach((el) => {
      gsap.from(el.children, { autoAlpha: 0, y: 26, duration: 1.6, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 84%', once: true } });
    });
  });

  return (
    <section ref={root} id="featured" className="relative bg-paper pt-24 lg:pt-36" aria-labelledby="featured-title">
      <div className="frame">
        <Marker index="07" title="Featured project" />
      </div>

      <div className="feat-wide relative mt-12 h-[78svh] min-h-[30rem] overflow-hidden lg:mt-16 lg:h-[96svh]">
        <img
          src="/images/featured-wide.webp"
          srcSet="/images/featured-wide-1050.webp 1050w, /images/featured-wide.webp 2100w"
          sizes="100vw"
          width={2100}
          height={900}
          alt="The Horizon House at blue hour: a lit glass pavilion and travertine upper storey beside a long pool, on a rock shelf above the sea."
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/75 via-night/10 to-night/20" aria-hidden="true" />
        <div className="frame absolute inset-x-0 bottom-0 pb-10 text-ivory lg:pb-16">
          <p className="caption mb-6 text-ivory/80">Paros, Greece — 2025</p>
          <h2 id="featured-title" aria-label="The Horizon House" className="display-caps text-[clamp(2.8rem,10.6vw,12.5rem)] leading-[0.92]">
            <span className="line-mask" aria-hidden="true">
              <span className="feat-title-line">The Horizon</span>
            </span>
            <span className="line-mask" aria-hidden="true">
              <span className="feat-title-line italic lg:pl-[1.6em]">House</span>
            </span>
          </h2>
        </div>
      </div>

      <div className="frame pb-28 pt-20 lg:pb-44 lg:pt-32">
        <div className="grid gap-x-12 gap-y-16 lg:grid-cols-12">
          {/* the brief + data sheet stay with you while the plates scroll past */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Lines as="p" className="display text-[clamp(1.9rem,2.9vw,3rem)] leading-[1.14]" lines={['“We want to wake up', <span className="italic text-bronze-deep">in the horizon.”</span>]} />
              <Fade className="caption mt-5 text-stone">The clients, first meeting</Fade>
              <Fade as="dl" className="mt-12 border-t border-charcoal/15">
                {FACTS.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-charcoal/15 py-3.5">
                    <dt className="caption pt-1 text-stone">{k}</dt>
                    <dd className="text-[0.95rem]">{v}</dd>
                  </div>
                ))}
              </Fade>
              <Fade className="mt-10">
                <ArrowLink onClick={() => openProject('horizon')}>Open the project sheet</ArrowLink>
              </Fade>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <div className="feat-chapter">
              <p className="caption text-bronze">{CHAPTERS[0].n}</p>
              <h3 className="display mt-4 text-[clamp(2rem,3.4vw,3.6rem)]">{CHAPTERS[0].title}</h3>
              <p className="mt-5 max-w-xl text-ink">{CHAPTERS[0].body}</p>
            </div>
            <figure className="mt-12">
              <Plate
                src="/images/featured-living"
                small={750}
                width={1500}
                height={1000}
                sizes="(min-width: 1024px) 58vw, 100vw"
                alt="The living room of the Horizon House: travertine floor, a low linen sofa and full-height glazing open to the sea and sky."
                className="aspect-[3/2]"
              />
              <figcaption className="caption mt-4 flex justify-between text-stone">
                <span>Living room, 17:40 in May</span>
                <span>Fig. 07 — A</span>
              </figcaption>
            </figure>

            <div className="feat-chapter mt-24 lg:mt-36 lg:pl-[16%]">
              <p className="caption text-bronze">{CHAPTERS[1].n}</p>
              <h3 className="display mt-4 text-[clamp(2rem,3.4vw,3.6rem)]">{CHAPTERS[1].title}</h3>
              <p className="mt-5 max-w-xl text-ink">{CHAPTERS[1].body}</p>
            </div>

            <div className="mt-20 grid items-end gap-x-8 gap-y-12 lg:mt-28 lg:grid-cols-7">
              <figure className="lg:col-span-4">
                <Plate
                  src="/images/featured-stair"
                  small={600}
                  width={1200}
                  height={1500}
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  alt="Oak stair treads cantilevered from a white plaster wall, lit from above by a narrow roof slot."
                  className="aspect-[4/5]"
                />
                <figcaption className="caption mt-4 flex justify-between text-stone">
                  <span>The stair</span>
                  <span>Fig. 07 — B</span>
                </figcaption>
              </figure>
              <div className="feat-chapter lg:col-span-3 lg:pb-16">
                <p className="caption text-bronze">{CHAPTERS[2].n}</p>
                <h3 className="display mt-4 text-[clamp(1.9rem,2.8vw,3rem)]">{CHAPTERS[2].title}</h3>
                <p className="mt-5 text-ink">{CHAPTERS[2].body}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
