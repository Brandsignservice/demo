import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { EXPERIENCES, type Experience } from '../data/content';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

/** Each experience carries its own palette, type treatment and picture shape. */
const THEMES: Record<Experience['theme'], { vars: CSSProperties; title: string; second: string; frame: string; inset: string; button: string; decor: ReactNode }> = {
  island: {
    vars: { '--bg': '#dcefee', '--fg': '#0c3b54', '--accent': '#1d8a99', '--soft': 'rgb(12 59 84 / 0.66)' } as CSSProperties,
    title: 'serif-i normal-case',
    second: 'serif-i normal-case',
    frame: 'rounded-full aspect-square',
    inset: 'rounded-full',
    button: 'btn-ocean',
    decor: (
      <span className="absolute left-1/2 top-1/2 -z-10 h-[125%] w-[125%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute inset-0 rounded-full border border-[color:var(--accent)]/40" style={{ animation: `ripple 6s ease-out ${i * 2}s infinite` }} />
        ))}
      </span>
    ),
  },
  safari: {
    vars: { '--bg': '#2a1c11', '--fg': '#f5e6cb', '--accent': '#e9953f', '--soft': 'rgb(245 230 203 / 0.72)' } as CSSProperties,
    title: 'display text-[0.8em] !tracking-[0.02em] !font-[480]',
    second: 'display text-[0.8em] !tracking-[0.02em] !font-[480]',
    frame: 'rounded-[2.25rem] aspect-[4/5]',
    inset: 'rounded-[1.5rem]',
    button: 'btn-sun',
    decor: <span className="absolute -right-[12%] -top-[10%] -z-10 h-[62%] w-[62%] rounded-full bg-[radial-gradient(circle,rgb(233_149_63/0.55)_0%,rgb(233_149_63/0.22)_38%,transparent_68%)]" aria-hidden />,
  },
  mountain: {
    vars: { '--bg': '#eef1f1', '--fg': '#1b2a32', '--accent': '#56788a', '--soft': 'rgb(27 42 50 / 0.68)' } as CSSProperties,
    title: 'display !font-[280] !tracking-[-0.05em]',
    second: 'display !font-[280] !tracking-[-0.05em]',
    frame: 'arch aspect-[4/5]',
    inset: 'rounded-[1.5rem]',
    button: 'btn-ocean',
    decor: <span className="absolute -left-[14%] top-[3%] -z-10 h-[40%] w-[40%] rounded-full border border-[color:var(--accent)]/45 bg-white/60" aria-hidden />,
  },
  ocean: {
    vars: { '--bg': '#0c3b54', '--fg': '#fcf8f1', '--accent': '#86d3d6', '--soft': 'rgb(252 248 241 / 0.76)' } as CSSProperties,
    title: 'display',
    second: 'serif-i normal-case text-[color:var(--accent)]',
    frame: 'rounded-full aspect-[4/5]',
    inset: 'rounded-full',
    button: 'btn-sun',
    decor: (
      <svg viewBox="0 0 400 120" className="absolute -bottom-[6%] -left-[20%] -z-10 w-[140%] text-[color:var(--accent)] opacity-50" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M0 ${24 + i * 22}c25-14 50-14 75 0s50 14 75 0 50-14 75 0 50 14 75 0 50-14 75 0 25 7 25 7`} />
        ))}
      </svg>
    ),
  },
};

export function Experiences() {
  const { openModal } = useSite();
  const root = useRef<HTMLElement>(null);
  const stack = useMediaQuery('(min-width: 1024px) and (min-height: 680px)');

  useReveals(root, [stack], () => {
    const panels = gsap.utils.toArray<HTMLElement>('[data-chapter]');
    panels.forEach((panel, i) => {
      const img = panel.querySelector('[data-chapter-img]');
      if (img) gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } });
      const inset = panel.querySelector('[data-chapter-inset]');
      if (inset) gsap.fromTo(inset, { yPercent: 28 }, { yPercent: -28, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } });
      // as the next chapter slides over, this one settles back and dims
      const next = panels[i + 1];
      const inner = panel.querySelector('[data-chapter-inner]');
      if (stack && next && inner) {
        gsap.to(inner, { scale: 0.93, opacity: 0.35, ease: 'none', transformOrigin: '50% 100%', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
      }
    });
  });

  return (
    <section id="experiences" ref={root} className="relative" aria-labelledby="experiences-title">
      <div className="wrap pb-[clamp(3rem,6vw,5rem)] pt-[clamp(4rem,9vw,8rem)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p data-fade className="label eyebrow text-ink/60">
              Signature experiences
            </p>
            <h2 id="experiences-title" data-lines className="display mt-4 text-[clamp(2.5rem,6.4vw,6rem)]">
              <span className="mask">
                <span>Four ways</span>
              </span>
              <span className="mask">
                <span>
                  to be <span className="serif-i text-ember">elsewhere.</span>
                </span>
              </span>
            </h2>
          </div>
          <p data-fade className="max-w-sm text-[1.0625rem] leading-relaxed text-ink/70">
            Not packages — points of view. Each is a way of travelling we return to again and again, shaped afresh for whoever is going.
          </p>
        </div>
      </div>

      <div className="relative">
        {EXPERIENCES.map((x, i) => {
          const t = THEMES[x.theme];
          return (
            <article
              key={x.id}
              id={`experience-${x.id}`}
              data-chapter
              className={`relative overflow-hidden rounded-t-[2rem] bg-[color:var(--bg)] text-[color:var(--fg)] md:rounded-t-[3rem] ${stack ? 'sticky top-0 h-[100svh]' : ''} ${i > 0 && !stack ? '-mt-8' : ''}`}
              style={{ ...t.vars, zIndex: i + 1 }}
              aria-labelledby={`chapter-${x.id}`}
            >
              <div data-chapter-inner className={`wrap grid h-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8 ${stack ? 'py-10' : 'pb-24 pt-14 md:pb-28 md:pt-20'}`}>
                <div className={`lg:col-span-6 ${i % 2 ? 'lg:order-2 lg:col-start-7 lg:pl-10' : 'lg:pr-6'}`}>
                  <p data-fade className="label flex items-center gap-4 text-[color:var(--soft)]">
                    <span className="serif-i text-3xl normal-case tracking-normal text-[color:var(--accent)]">{x.chapter}</span>
                    <span className="h-px w-10 bg-current opacity-50" />
                    {x.kicker}
                  </p>
                  <h3 id={`chapter-${x.id}`} data-lines className="mt-6 text-[clamp(2.6rem,5.4vw,5.4rem)] leading-[0.94]">
                    <span className="mask">
                      <span className={t.title}>{x.title[0]}</span>
                    </span>
                    <span className="mask">
                      <span className={t.second}>{x.title[1]}</span>
                    </span>
                  </h3>
                  <p data-fade className="mt-7 max-w-[32rem] text-[1.0625rem] leading-relaxed text-[color:var(--soft)]">
                    {x.story}
                  </p>
                  <dl data-stagger className="mt-8 grid max-w-[32rem] grid-cols-3 gap-4 border-t border-current/20 pt-5">
                    {x.facts.map((f) => (
                      <div key={f.label}>
                        <dt className="label text-[color:var(--soft)]">{f.label}</dt>
                        <dd className="serif mt-1.5 text-[1.05rem] leading-tight sm:text-lg">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div data-fade className="mt-9">
                    <button type="button" onClick={() => openModal({ kind: 'inquiry', prefill: { style: x.mood, subject: `${x.title[0]} ${x.title[1]}` } })} className={`btn ${t.button}`}>
                      Enquire about this <Arrow />
                    </button>
                  </div>
                </div>

                <div className={`relative lg:col-span-6 ${i % 2 ? 'lg:order-1' : ''}`}>
                  <div className={`relative isolate mx-auto w-[min(100%,24rem)] ${stack ? 'lg:w-[min(100%,calc((100svh_-_9rem)*0.78))]' : 'lg:w-[min(100%,30rem)]'}`}>
                    {t.decor}
                    <div data-image className={`relative overflow-hidden ${t.frame}`}>
                      <div data-chapter-img className="absolute -inset-y-[9%] inset-x-0">
                        <Picture src={x.image} alt={x.alt} sizes="(min-width: 1024px) 520px, 384px" className="h-full w-full object-cover" />
                      </div>
                    </div>
                    <div data-chapter-inset className={`absolute bottom-[6%] w-[36%] ${i % 2 ? '-right-[4%] lg:-right-[12%]' : '-left-[4%] lg:-left-[12%]'}`}>
                      <div data-fade className={`aspect-square overflow-hidden ring-[6px] ring-[color:var(--bg)] ${t.inset}`}>
                        <Picture src={x.inset} alt={x.insetAlt} sizes="190px" className="h-full w-full object-cover" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
