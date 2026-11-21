import { useRef } from 'react';
import { Fade, Lines, Marker, Plate } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const CHAPTERS = [
  {
    n: 'i',
    title: 'Material',
    body: 'We choose four or five materials for a house and ask each to do as much as it can. Stone that is floor, bench and basin. Oak that is stair, shelf and door. A short palette ages together.',
  },
  {
    n: 'ii',
    title: 'Light',
    body: 'Before we draw a room we find out where the sun will be at eight in the morning in February. A slot in a roof can do more for a wall than any finish we could specify.',
  },
  {
    n: 'iii',
    title: 'Space',
    body: 'Proportion is free. A ceiling ten centimetres higher, a doorway moved to face a tree — these cost nothing and decide everything. We draw them first and defend them longest.',
  },
  {
    n: 'iv',
    title: 'Human experience',
    body: 'A building is finished by the people who use it: where they put their keys, where they read, which step they sit on. We design for the Tuesday, not the photograph.',
  },
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>('.phil-chapter').forEach((el) => {
      const st = { trigger: el, start: 'top 86%', once: true };
      gsap.from(el.querySelector('.phil-rule'), { scaleX: 0, duration: 2, ease: 'expo.out', scrollTrigger: st });
      gsap.from(el.querySelectorAll('.phil-fade'), { autoAlpha: 0, y: 24, duration: 1.6, ease: 'expo.out', stagger: 0.12, scrollTrigger: st });
    });
  });

  return (
    <section ref={root} id="philosophy" className="relative bg-night text-ivory" aria-labelledby="philosophy-title">
      <div className="frame pb-28 pt-24 lg:pb-44 lg:pt-36">
        <Marker index="03" title="Our philosophy" light />
        <Lines
          id="philosophy-title"
          label="Less, but meaningful."
          className="display-caps mt-14 text-[clamp(3rem,11.4vw,13.5rem)] leading-[0.92] lg:mt-24"
          lines={['Less,', <span className="italic text-sand lg:pl-[1.1em]">but meaningful.</span>]}
        />

        <div className="mt-20 grid gap-x-12 gap-y-14 lg:mt-36 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <figure className="lg:sticky lg:top-28">
              <Plate
                src="/images/philosophy"
                small={600}
                width={1200}
                height={1600}
                sizes="(min-width: 1024px) 40vw, 100vw"
                alt="A bare concrete room: sunlight falls through a slot in the roof and washes down one board-marked wall above a stone bench."
                className="aspect-[3/4] !bg-charcoal"
                drift={4}
              />
              <figcaption className="caption mt-4 flex justify-between text-ivory/50">
                <span>Light study, The Monolith</span>
                <span>Fig. 03</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Fade>
              <p className="display text-[clamp(1.7rem,2.7vw,2.9rem)] leading-[1.18] text-ivory/90">
                We do not believe in empty rooms. We believe in rooms where everything present has earned its place — and where what is absent leaves
                space for <span className="italic text-sand">the people who live there.</span>
              </p>
            </Fade>
            <ol className="mt-16 lg:mt-24">
              {CHAPTERS.map((c) => (
                <li key={c.title} className="phil-chapter relative grid grid-cols-[3rem_1fr] gap-x-4 py-9 lg:grid-cols-[5rem_1fr] lg:py-12">
                  <span className="phil-rule absolute inset-x-0 top-0 h-px origin-left bg-ivory/20" />
                  <span className="phil-fade display pt-1 text-2xl italic text-bronze">{c.n}.</span>
                  <div>
                    <h3 className="phil-fade display text-[clamp(2rem,3.2vw,3.4rem)]">{c.title}</h3>
                    <p className="phil-fade mt-4 max-w-lg leading-relaxed text-ivory/65">{c.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="h-px bg-ivory/20" />
          </div>
        </div>
      </div>
    </section>
  );
}
