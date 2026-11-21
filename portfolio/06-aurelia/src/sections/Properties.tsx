import { useRef } from 'react';
import { ArrowUpRight } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { PROPERTIES, euro } from '../data/content';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

export function Properties() {
  const { openModal } = useSite();
  const root = useRef<HTMLElement>(null);
  const two = useMediaQuery('(min-width: 768px)');

  useReveals(root, [two], () => {
    if (!two) return;
    // the right-hand column travels a little faster than the left
    gsap.fromTo('[data-col="b"]', { y: 90 }, { y: -90, ease: 'none', scrollTrigger: { trigger: '[data-grid]', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  const card = (id: string, i: number) => {
    const p = PROPERTIES.find((x) => x.id === id)!;
    return (
      <article key={p.id} className="group relative rounded-[2rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-sunset">
        <div data-image className={`relative overflow-hidden rounded-[2rem] bg-sand ${i % 2 ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}>
          <Picture src={p.images[0].src} alt={p.images[0].alt} sizes="(min-width: 768px) 46vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-tide)] group-hover:scale-[1.06]" />
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-abyss/65 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-shell/90 px-3.5 py-1.5 text-xs font-semibold text-ink backdrop-blur">{p.location}</span>
          <p className="absolute bottom-4 left-5 right-20 text-white">
            <span className="label block text-white/80">From</span>
            <span className="serif text-[1.75rem] leading-tight">
              {euro(p.from)} <span className="text-base text-white/85">/ night*</span>
            </span>
          </p>
          <span className="absolute bottom-4 right-4 grid h-14 w-14 place-items-center rounded-full bg-sunset text-abyss transition-transform duration-700 ease-[var(--ease-tide)] group-hover:rotate-45 group-hover:scale-110" aria-hidden>
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <h3 className="serif mt-6 text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none">
          {/* the button stretches over the whole card */}
          <button type="button" onClick={() => openModal({ kind: 'property', id: p.id })} className="text-left outline-none after:absolute after:inset-0 after:rounded-[2rem] after:content-['']" aria-label={`${p.name}, ${p.location}. View residence details`}>
            {p.name}
          </button>
        </h3>
        <p className="mt-2.5 max-w-md text-ink/70">{p.line}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {p.highlights.slice(0, 3).map((h) => (
            <li key={h} className="chip text-ink/75">
              {h}
            </li>
          ))}
        </ul>
      </article>
    );
  };

  return (
    <section id="properties" ref={root} className="relative z-10 -mt-10 overflow-x-clip rounded-t-[2rem] bg-ivory py-[clamp(4.5rem,10vw,9rem)] md:rounded-t-[3rem]" aria-labelledby="properties-title">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p data-fade className="label eyebrow text-ink/60">
              Featured properties
            </p>
            <h2 id="properties-title" data-lines className="display mt-4 text-[clamp(2.5rem,6.4vw,6rem)]">
              <span className="mask">
                <span>Four addresses,</span>
              </span>
              <span className="mask">
                <span className="serif-i text-ember">kept quiet.</span>
              </span>
            </h2>
          </div>
          <div data-fade className="lg:col-span-4">
            <p className="text-[1.0625rem] leading-relaxed text-ink/70">A lagoon, a valley, a cliff and a garden. Places small enough that someone remembers how you take your coffee.</p>
            <p className="mt-4 inline-flex items-start gap-2.5 rounded-2xl bg-sunset/12 px-4 py-2.5 text-sm text-ember">
              <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-ember" />
              <span>* Fictional concept data. These properties and rates are invented and cannot be booked.</span>
            </p>
          </div>
        </div>

        <div data-grid className="mt-[clamp(2.5rem,6vw,5rem)] grid grid-cols-1 gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-14 md:grid-cols-2">
          <div className="grid grid-cols-1 gap-14 md:gap-24">{[PROPERTIES[0].id, PROPERTIES[2].id].map((id, i) => card(id, i * 2))}</div>
          <div data-col="b" className="grid grid-cols-1 content-start gap-14 md:gap-24 md:pt-28">
            {[PROPERTIES[1].id, PROPERTIES[3].id].map((id, i) => card(id, i * 2 + 1))}
          </div>
        </div>
      </div>
    </section>
  );
}
