import { useRef } from 'react';
import { Fade, Lines, Marker, Plate } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const PLATES = [
  { src: '/images/mat-stone', name: 'Stone', kind: 'Travertino Romano', note: 'Vein-cut, honed, filled only where a hand will rest. It is floor, bench and basin in the same block.', swatch: '#c9b79a', alt: 'A coursed travertine wall raked by low sun, with a floating stone bench and a water trough.', cls: 'md:col-span-6 md:col-start-1 lg:col-span-5 lg:col-start-1' },
  { src: '/images/mat-wood', name: 'Wood', kind: 'European oak', note: 'Quarter-sawn, oiled, never lacquered. A screen of it will comb an afternoon into lines.', swatch: '#9a744b', alt: 'An oak slatted screen casting lines of light across an oak floor, bench and plaster wall.', cls: 'md:col-span-5 md:col-start-8 md:mt-32 lg:col-span-4 lg:col-start-8 lg:mt-44' },
  { src: '/images/mat-concrete', name: 'Concrete', kind: 'Board-marked, cast in place', note: 'Poured against sawn larch so the timber leaves its grain behind. Structure and finish in one act.', swatch: '#9c9891', alt: 'Two board-marked concrete walls meeting at a stair, with a cantilevered slab casting a hard shadow.', cls: 'md:col-span-5 md:col-start-2 md:mt-16 lg:col-span-4 lg:col-start-2 lg:-mt-16' },
  { src: '/images/mat-glass', name: 'Glass', kind: 'Low-iron, steel-framed', note: 'Held in the thinnest frame we can engineer, so that a wall can become a garden at dusk.', swatch: '#7f8f8a', alt: 'Slender steel-framed glazing at dusk, a warmly lit room and pendant lamp visible behind it.', cls: 'md:col-span-6 md:col-start-7 md:mt-40 lg:col-span-4 lg:col-start-7 lg:mt-32' },
  { src: '/images/mat-detail', name: 'Detail', kind: 'Brass, marble, plaster', note: 'Where three materials meet we draw at full size. The junction is where a building tells the truth.', swatch: '#b08d4f', alt: 'A brass-lined wall niche with a marble shelf, a ceramic vessel and books, between oak panelling and plaster.', cls: 'md:col-span-5 md:col-start-1 md:mt-16 lg:col-span-4 lg:col-start-3 lg:-mt-8' },
];

export function Materials() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.swatch', { scaleY: 0, duration: 1.4, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.swatches', start: 'top 88%', once: true } });
  });

  return (
    <section ref={root} id="materials" className="relative bg-cream pb-28 pt-24 lg:pb-44 lg:pt-36" aria-labelledby="materials-title">
      <div className="frame">
        <Marker index="05" title="Materials & details" />
        <div className="mt-12 grid items-end gap-x-12 gap-y-10 lg:mt-20 lg:grid-cols-12">
          <Lines id="materials-title" label="A short palette, used honestly." className="display text-[clamp(2.8rem,7.4vw,8rem)] lg:col-span-8" lines={['A short palette,', <span className="italic text-bronze-deep">used honestly.</span>]} />
          <Fade className="lg:col-span-4 lg:pb-4">
            <p className="max-w-sm text-ink">Five materials account for almost everything we build. We would rather know a few of them completely than many of them slightly.</p>
            <ul className="swatches mt-8 flex gap-2" aria-label="Material palette">
              {PLATES.map((p) => (
                <li key={p.name} className="flex-1">
                  <span className="swatch block h-16 origin-bottom" style={{ background: p.swatch }} />
                  <span className="caption mt-2 block text-stone">{p.name}</span>
                </li>
              ))}
            </ul>
          </Fade>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-12 md:gap-y-0 lg:mt-32">
          {PLATES.map((p, i) => (
            <figure key={p.name} className={`group ${p.cls}`}>
              <Plate src={p.src} small={550} width={1100} height={1375} alt={p.alt} sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/5]">
                <span className="caption absolute left-5 top-5 text-ivory mix-blend-difference">0{i + 1}</span>
              </Plate>
              <figcaption className="mt-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5">
                <span className="display text-[clamp(1.9rem,2.8vw,2.9rem)] transition-[font-style,color] duration-700 group-hover:italic group-hover:text-bronze-deep">{p.name}</span>
                <span className="caption justify-self-end text-stone">{p.kind}</span>
                <span className="col-span-2 mt-3 max-w-sm text-[0.98rem] leading-relaxed text-ink">{p.note}</span>
              </figcaption>
            </figure>
          ))}
          <Fade className="flex items-end md:col-span-6 md:col-start-7 md:pb-10 lg:col-span-4 lg:col-start-8">
            <p className="display text-[clamp(1.6rem,2.4vw,2.5rem)] leading-[1.2] text-ink">
              “A material is honest when you can tell, by touching it, <span className="italic text-bronze-deep">how it was made.”</span>
            </p>
          </Fade>
        </div>
      </div>
    </section>
  );
}
