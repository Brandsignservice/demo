import { useRef } from 'react';
import { useReveals } from '../hooks/useReveals';
import { TIMELINE } from '../data/content';
import { gsap } from '../lib/gsap';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';

/** F · The Maison: the story of the house, told as an editorial. */
export function Maison() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    gsap.fromTo('.maison-dome', { scaleY: 0.35 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 35%', scrub: true } });
    gsap.fromTo('.maison-band img', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.maison-band', start: 'top bottom', end: 'bottom top', scrub: true } });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.fromTo('.maison-archive', { y: 70 }, { y: -50, ease: 'none', scrollTrigger: { trigger: '.maison-archive', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });

  return (
    <section ref={root} id="maison" className="relative bg-bordeaux text-ivory" aria-labelledby="maison-title">
      {/* the dome that carries the burgundy up into the page above */}
      <div className="maison-dome pointer-events-none absolute inset-x-[-12%] -top-[9vw] h-[18vw] origin-bottom rounded-[50%] bg-bordeaux" aria-hidden="true" />

      <div className="gutter relative pb-24 pt-10 lg:pb-40 lg:pt-16">
        <div className="flex items-center justify-between border-b border-ivory/20 pb-5" data-fade>
          <p className="label">F · The Maison</p>
          <p className="label hidden text-ivory/60 sm:block">Paris, since 1962</p>
        </div>

        <h2 id="maison-title" className="display mt-12 text-[clamp(2.35rem,10.4vw,4.6rem)] lg:mt-20 lg:text-[clamp(3.6rem,6.3vw,8rem)]" data-lines aria-label="Crafted with purpose. Worn with confidence.">
          <span className="mask" aria-hidden="true">
            <span>
              Crafted <span className="serif-i text-[0.66em] lowercase text-champagne-light">with</span> purpose.
            </span>
          </span>
          <span className="mask" aria-hidden="true">
            <span className="lg:pl-[0.9em]">
              Worn <span className="serif-i text-[0.66em] lowercase text-champagne-light">with</span> confidence.
            </span>
          </span>
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 lg:mt-24 lg:grid-cols-12">
          <figure className="mx-auto w-[78%] max-w-sm lg:col-span-4 lg:col-start-1 lg:mx-0 lg:w-full lg:max-w-none">
            <div className="arch aspect-[3/4] bg-bordeaux-deep" data-image>
              <Picture src="/images/maison-facade" alt="The limestone façade of a Parisian townhouse at dusk, with an arched burgundy double door and lit windows." sizes="(min-width: 1024px) 30vw, 78vw" className="size-full object-cover" />
            </div>
            <figcaption className="label-sm mt-5 text-center text-ivory/60">9, rue de Varenne · the burgundy door</figcaption>
          </figure>

          <div className="lg:col-span-6 lg:col-start-6 lg:pt-10">
            <p className="serif text-[clamp(1.45rem,2.3vw,2.25rem)] leading-[1.25] first-letter:float-left first-letter:mr-[0.08em] first-letter:mt-[0.06em] first-letter:text-[3.5em] first-letter:leading-[0.76] first-letter:text-champagne-light" data-fade>
              Hélène Élan opened her atelier in 1962 with three rooms, two seamstresses and one conviction: that a garment should serve the person inside it, and never the other way round.
            </p>
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2" data-fade data-delay="0.1">
              <p className="body text-ivory/75">
                She cut coats without linings so that nothing was hidden, and refused to put her name on the outside of anything. Clients were measured in the salon and fitted by the tailor who would sew for them. Very little of that has changed.
              </p>
              <p className="body text-ivory/75">
                Sixty-four collections later the house still works from the same address, with forty-one people under one roof. We make fewer pieces than we could sell, because that is the only way we know to make them properly.
              </p>
            </div>
            <blockquote className="mt-12 border-l border-champagne/60 pl-7" data-fade data-delay="0.15">
              <p className="serif-i text-[clamp(1.5rem,2.4vw,2.3rem)] leading-[1.2] text-champagne-light">“Elegance is not what you wear. It is the attitude you wear it with.”</p>
              <footer className="label-sm mt-5 text-ivory/60">Hélène Élan, to her atelier, 1962</footer>
            </blockquote>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-12 lg:mt-32 lg:grid-cols-12 lg:items-end">
          <figure className="maison-archive lg:col-span-5 lg:col-start-2">
            <div className="aspect-[4/3] overflow-hidden bg-bordeaux-deep" data-image>
              <Picture src="/images/maison-archive" alt="Archive photograph: a couturière in a white work coat kneels to pin the hem of an evening gown during a fitting." sizes="(min-width: 1024px) 38vw, 100vw" className="size-full object-cover" />
            </div>
            <figcaption className="label-sm mt-4 flex justify-between text-ivory/60">
              <span>A first fitting in the salon</span>
              <span>House archive</span>
            </figcaption>
          </figure>
          <figure className="lg:col-span-4 lg:col-start-8 lg:mb-24">
            <div className="aspect-[4/3] overflow-hidden bg-bordeaux-deep" data-image data-delay="0.15">
              <Picture src="/images/maison-sketches" alt="Pencil fashion sketches, fabric swatches, brass scissors and a tape measure on an oak worktable." sizes="(min-width: 1024px) 30vw, 100vw" className="size-full object-cover" />
            </div>
            <figcaption className="label-sm mt-4 text-ivory/60">Collection Nº 64, first drawings</figcaption>
          </figure>
        </div>

        <ol className="mt-20 grid grid-cols-1 gap-x-8 gap-y-10 border-t border-ivory/20 pt-10 sm:grid-cols-2 lg:mt-28 lg:grid-cols-4" data-stagger>
          {TIMELINE.map((item) => (
            <li key={item.year}>
              <p className="serif tabular text-[3.2rem] leading-none text-champagne-light lg:text-[4rem]">{item.year}</p>
              <p className="mt-4 max-w-[17rem] text-[0.92rem] leading-relaxed text-ivory/75">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <figure className="maison-band relative h-[62vh] min-h-[22rem] overflow-hidden lg:h-[86vh]">
        <Picture src="/images/maison-salon" alt="The empty couture salon in morning light: ivory panelling, tall windows, and a dress form wearing a half-finished burgundy gown." sizes="100vw" className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" aria-hidden="true" />
        <figcaption className="gutter absolute inset-x-0 bottom-0 flex flex-col gap-5 pb-8 sm:flex-row sm:items-end sm:justify-between lg:pb-12">
          <p className="serif max-w-xl text-[clamp(1.5rem,2.8vw,2.7rem)] leading-[1.1]">
            The salon, eight in the morning. <span className="serif-i text-champagne-light">Everything we make is shown in the room it was fitted in.</span>
          </p>
          <Link to="/#atelier" className="label group inline-flex shrink-0 items-center gap-4">
            <span className="drawn">Into the atelier</span>
            <Arrow direction="down" className="w-6 transition-transform duration-500 group-hover:translate-y-1" />
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
