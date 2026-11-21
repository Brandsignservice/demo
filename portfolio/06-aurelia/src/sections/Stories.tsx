import { useRef } from 'react';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { STORIES } from '../data/content';
import { useReveals } from '../hooks/useReveals';

export function Stories() {
  const { openModal } = useSite();
  const root = useRef<HTMLElement>(null);
  useReveals(root);
  const [lead, ...rest] = STORIES;

  return (
    <section id="journal" ref={root} className="relative bg-sand pb-[clamp(4.5rem,10vw,9rem)]" aria-labelledby="journal-title">
      <div className="wrap">
        <div className="flex flex-col gap-5 border-t border-ink/20 pt-[clamp(3rem,6vw,5rem)] md:flex-row md:items-end md:justify-between">
          <div>
            <p data-fade className="label eyebrow text-ink/60">
              Travel stories
            </p>
            <h2 id="journal-title" data-lines className="display mt-4 text-[clamp(2.5rem,6.4vw,6rem)]">
              <span className="mask">
                <span>
                  The <span className="serif-i text-ember">journal.</span>
                </span>
              </span>
            </h2>
          </div>
          <p data-fade className="label text-ink/55">Issue 06 · Fictional editorial</p>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1 gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-14 lg:grid-cols-12">
          {/* lead story */}
          <article className="group relative lg:col-span-7">
            <div data-image className="relative aspect-[3/2] overflow-hidden rounded-[2rem]">
              <Picture src={lead.image} alt={lead.alt} sizes="(min-width: 1024px) 56vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-tide)] group-hover:scale-[1.05]" />
              <span className="absolute left-4 top-4 rounded-full bg-shell/90 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">Cover story</span>
            </div>
            <div data-fade className="mt-7 max-w-[38rem]">
              <p className="label text-ink/55">
                {lead.kicker} · {lead.read}
              </p>
              <h3 className="serif mt-3 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02]">
                <button type="button" onClick={() => openModal({ kind: 'story', id: lead.id })} className="text-left after:absolute after:inset-0 after:content-['']">
                  {lead.title}
                </button>
              </h3>
              <p className="serif-i mt-4 text-xl leading-snug text-ink/75">{lead.excerpt}</p>
              <span className="label mt-6 inline-flex items-center gap-3 text-ember">
                Read the story <Arrow className="h-3 w-4 transition-transform duration-500 group-hover:translate-x-1.5" />
              </span>
            </div>
          </article>

          {/* two shorter reads */}
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-10">
            {rest.map((s, i) => (
              <article key={s.id} className="group relative grid grid-cols-1 gap-5 lg:grid-cols-[11rem_1fr] lg:items-center xl:grid-cols-[13rem_1fr]">
                <div data-image data-delay={i * 0.12} className={`relative aspect-[4/5] overflow-hidden ${i % 2 ? 'rounded-full' : 'arch'}`}>
                  <Picture src={s.tall ?? s.image} alt={s.alt} sizes="(min-width: 1024px) 210px, (min-width: 640px) 44vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-tide)] group-hover:scale-[1.06]" />
                </div>
                <div data-fade>
                  <p className="label text-ink/55">
                    {s.kicker} · {s.read}
                  </p>
                  <h3 className="serif mt-3 text-[1.75rem] leading-[1.08]">
                    <button type="button" onClick={() => openModal({ kind: 'story', id: s.id })} className="text-left after:absolute after:inset-0 after:content-['']">
                      {s.title}
                    </button>
                  </h3>
                  <p className="mt-3 text-ink/70">{s.excerpt}</p>
                  <span className="label mt-5 inline-flex items-center gap-3 text-ember">
                    Read <Arrow className="h-3 w-4 transition-transform duration-500 group-hover:translate-x-1.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
