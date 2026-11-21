import { useRef, useState } from 'react';
import { Fade, Lines, Marker } from '../components/Reveal';
import { PROJECTS, useSite, type Project } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

/** Placement of each project in the 12-column field: deliberately uneven, like plates on a wall. */
const LAYOUT: Record<string, string> = {
  silent: 'md:col-span-5 md:col-start-1 lg:col-span-4 lg:col-start-1',
  aurelia: 'md:col-span-7 md:col-start-6 md:mt-28 lg:col-span-7 lg:col-start-6 lg:mt-40',
  urban: 'md:col-span-5 md:col-start-2 md:mt-16 lg:col-span-4 lg:col-start-2 lg:mt-24',
  verde: 'md:col-span-6 md:col-start-7 md:mt-40 lg:col-span-5 lg:col-start-8 lg:mt-56',
  monolith: 'md:col-span-5 md:col-start-1 md:mt-16 lg:col-span-4 lg:col-start-1 lg:mt-24',
  horizon: 'md:col-span-7 md:col-start-6 md:mt-36 lg:col-span-7 lg:col-start-6 lg:mt-48',
};

function Card({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: ref.current, start: 'top 86%', once: true };
    gsap.fromTo(ref.current!.querySelector('.card-frame'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.9, ease: 'expo.inOut', scrollTrigger: st });
    gsap.fromTo(ref.current!.querySelector('.card-drift'), { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(ref.current!.querySelectorAll('.card-meta'), { autoAlpha: 0, y: 18, duration: 1.5, ease: 'expo.out', stagger: 0.1, delay: 0.7, scrollTrigger: st });
  });
  return (
    <article ref={ref} className={`@container ${LAYOUT[p.id]}`}>
      <button type="button" onClick={onOpen} className="group block w-full text-left" aria-label={`${p.name}, ${p.location} — view project`}>
        <div className="card-frame relative overflow-hidden bg-cream" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
          <div className="card-drift absolute -inset-y-[6%] inset-x-0">
            <img
              src={`${p.image}.webp`}
              srcSet={`${p.image}-${p.small}.webp ${p.small}w, ${p.image}.webp ${p.width}w`}
              sizes="(min-width: 768px) 55vw, 100vw"
              width={p.width}
              height={p.height}
              alt={p.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-[2200ms] ease-soft group-hover:scale-[1.045] group-focus-visible:scale-[1.045]"
            />
          </div>
          {/* hover veil + "view" seal */}
          <div className="absolute inset-0 bg-night/0 transition-colors duration-1000 ease-soft group-hover:bg-night/20 group-focus-visible:bg-night/20" aria-hidden="true" />
          <span
            className="absolute left-1/2 top-1/2 grid size-28 -translate-x-1/2 -translate-y-1/2 scale-75 place-items-center rounded-full border border-ivory/70 text-ivory opacity-0 backdrop-blur-[2px] transition-[opacity,transform] duration-1000 ease-soft group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          >
            <span className="caption">View</span>
          </span>
          <span className="caption absolute left-5 top-5 text-ivory mix-blend-difference">{p.index}</span>
        </div>
        <div className="mt-5 flex flex-col gap-3 @[21rem]:flex-row @[21rem]:items-start @[21rem]:justify-between @[21rem]:gap-6">
          <div className="min-w-0">
            <h3 className="card-meta display text-[clamp(1.75rem,2.6vw,2.7rem)]">
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-1000 ease-soft group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px]">
                {p.name}
              </span>
            </h3>
            <p className="card-meta caption mt-3 text-stone">{p.category}</p>
          </div>
          <p className="card-meta caption text-ink @[21rem]:shrink-0 @[21rem]:pt-2 @[21rem]:text-right">
            {p.location}
            <br />
            <span className="tabular text-stone">{p.year}</span>
          </p>
        </div>
      </button>
    </article>
  );
}

export function Projects() {
  const { openProject } = useSite();
  const [view, setView] = useState<'plates' | 'index'>('plates');
  const [hover, setHover] = useState(0);

  return (
    <section id="projects" className="relative bg-paper pb-28 pt-24 lg:pb-44 lg:pt-36" aria-labelledby="projects-title">
      <div className="frame">
        <Marker index="02" title="Selected projects" />
        <div className="mt-12 flex flex-wrap items-end justify-between gap-8 lg:mt-20">
          <Lines id="projects-title" label="Six houses, six places." className="display text-[clamp(2.8rem,7.4vw,8rem)]" lines={['Six houses,', <span className="italic text-bronze-deep">six places.</span>]} />
          <Fade className="flex items-center gap-6 pb-3">
            <span className="caption text-stone">View</span>
            <div role="tablist" aria-label="Project view" className="flex gap-5">
              {(['plates', 'index'] as const).map((v) => (
                <button key={v} type="button" role="tab" id={`projects-tab-${v}`} aria-selected={view === v} aria-controls="projects-view" onClick={() => setView(v)} className={`caption relative pb-1.5 transition-colors duration-500 ${view === v ? 'text-charcoal' : 'text-stone hover:text-ink'}`}>
                  {v === 'plates' ? 'Plates' : 'Index'}
                  <span className={`absolute inset-x-0 bottom-0 h-px origin-left bg-charcoal transition-transform duration-700 ease-soft ${view === v ? 'scale-x-100' : 'scale-x-0'}`} />
                </button>
              ))}
            </div>
          </Fade>
        </div>

        <div id="projects-view" role="tabpanel" aria-labelledby={`projects-tab-${view}`}>
        {view === 'plates' ? (
          <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-20 md:grid-cols-12 md:gap-y-0 lg:mt-28">
            {PROJECTS.map((p) => (
              <Card key={p.id} p={p} onOpen={() => openProject(p.id)} />
            ))}
          </div>
        ) : (
          <div className="mt-16 grid gap-x-12 lg:mt-24 lg:grid-cols-12">
            <ul className="lg:col-span-8">
              {PROJECTS.map((p, i) => (
                <li key={p.id} className="border-t border-charcoal/15 last:border-b">
                  <button
                    type="button"
                    onClick={() => openProject(p.id)}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    className="group grid w-full grid-cols-[2.5rem_1fr] items-baseline gap-x-4 py-6 text-left sm:grid-cols-[3rem_1.4fr_1fr_4rem] lg:py-8"
                  >
                    <span className="caption text-bronze">{p.index}</span>
                    <span className="display text-[clamp(1.8rem,3.4vw,3.4rem)] transition-[transform,color] duration-700 ease-soft group-hover:translate-x-3 group-hover:italic group-hover:text-bronze-deep">{p.name}</span>
                    <span className="caption col-start-2 mt-2 text-stone sm:col-start-3 sm:mt-0">
                      {p.location}
                      <span className="mt-1 block text-ink">{p.category}</span>
                    </span>
                    <span className="caption tabular hidden text-right text-ink sm:block">{p.year}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="relative hidden lg:col-span-4 lg:block">
              <div className="sticky top-32 aspect-[4/5] overflow-hidden bg-cream">
                {PROJECTS.map((p, i) => (
                  <img
                    key={p.id}
                    src={`${p.image}-${p.small}.webp`}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1400ms] ease-soft ${i === hover ? 'scale-100 opacity-100' : 'scale-110 opacity-0'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
