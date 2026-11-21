import { useRef, useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { CRAFT_CHAPTERS } from '../data/content';
import { ScrollTrigger } from '../lib/gsap';
import { Picture } from '../components/Picture';

/** G · Atelier & craftsmanship: four chapters. On wide screens the photograph stays while the text passes. */
export function Craft() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const wide = useMediaQuery('(min-width: 1024px)');

  useReveals(root, [wide], () => {
    if (!wide) return;
    root.current?.querySelectorAll<HTMLElement>('.craft-chapter').forEach((el, i) => {
      ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(i) });
    });
  });

  return (
    <section ref={root} id="atelier" className="relative bg-ivory pb-24 pt-20 lg:pb-40 lg:pt-36" aria-labelledby="atelier-title">
      <div className="gutter">
        <div className="flex items-center justify-between border-b border-ink/15 pb-5" data-fade>
          <p className="label">G · Atelier &amp; craftsmanship</p>
          <p className="label hidden text-smoke sm:block">Forty-one people, one roof</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 lg:mt-20 lg:grid-cols-12 lg:items-end">
          <h2 id="atelier-title" className="serif text-[clamp(2.5rem,9vw,4rem)] leading-[1.02] lg:col-span-8 lg:text-[clamp(3.4rem,5.6vw,6.8rem)]" data-lines>
            <span className="mask">
              <span>Made slowly,</span>
            </span>
            <span className="mask">
              <span>
                by people <span className="serif-i text-bordeaux">we can name.</span>
              </span>
            </span>
          </h2>
          <p className="body max-w-md text-ink/80 lg:col-span-4 lg:pb-3" data-fade data-delay="0.15">
            Materials, tailoring and the attention that goes into what nobody sees. Four stages, in the order a piece passes through the house.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-8 lg:mt-24 lg:grid-cols-12">
          {/* the photograph that stays */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[4/5] overflow-hidden bg-shell" data-image>
                {CRAFT_CHAPTERS.map((c, i) => (
                  <div
                    key={c.no}
                    className="absolute inset-0 transition-[clip-path] duration-[1100ms] ease-couture"
                    style={{ clipPath: i <= active ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)', zIndex: i }}
                    aria-hidden={i !== active}
                  >
                    <Picture
                      src={c.image}
                      alt={c.alt}
                      sizes="48vw"
                      className={`size-full object-cover transition-transform duration-[1800ms] ease-silk ${i === active ? 'scale-100' : 'scale-110'}`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="label-sm text-smoke">
                  Chapter {CRAFT_CHAPTERS[active].no} · {CRAFT_CHAPTERS[active].english}
                </p>
                <ol className="flex gap-2" aria-hidden="true">
                  {CRAFT_CHAPTERS.map((c, i) => (
                    <li key={c.no} className={`h-px w-9 transition-colors duration-500 ${i <= active ? 'bg-bordeaux' : 'bg-ink/20'}`} />
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* the chapters */}
          <ol className="lg:col-span-5 lg:col-start-8">
            {CRAFT_CHAPTERS.map((c, i) => (
              <li key={c.no} className={`craft-chapter border-t border-ink/15 py-12 first:border-t-0 first:pt-0 lg:flex lg:min-h-[72vh] lg:flex-col lg:justify-center lg:py-16 ${i === active ? '' : 'lg:opacity-40'} transition-opacity duration-700`}>
                <div className="mb-8 aspect-[4/3] overflow-hidden bg-shell lg:hidden" data-image>
                  <Picture src={c.image} alt={c.alt} sizes="100vw" className="size-full object-cover" />
                </div>
                <p className="flex items-baseline gap-5">
                  <span className="serif-i text-[2.6rem] leading-none text-bordeaux">{c.no}</span>
                  <span className="label text-smoke">{c.english}</span>
                </p>
                <h3 className="serif mt-5 text-[clamp(2.4rem,4vw,4.2rem)] leading-none">{c.title}</h3>
                <p className="body mt-6 max-w-md text-ink/80">{c.body}</p>
                <p className="mt-9 flex items-end gap-5 border-t border-ink/15 pt-6">
                  <span className="serif tabular text-[4rem] leading-[0.8] text-bordeaux">{c.figure}</span>
                  <span className="label-sm max-w-[11rem] pb-1 text-smoke">{c.unit}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
