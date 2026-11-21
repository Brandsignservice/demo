// Section A: what Oblivion is. Layered artwork that drifts at different speeds, and three ways in.
import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { Brackets } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { useGsap } from '../hooks/useGsap';
import { gsap } from '../lib/gsap';
import { scrollToId } from '../lib/router';
import { Reveal, SectionHead, Ticker } from './parts';

const WAYS: { n: string; icon: IconName; title: string; text: string; cta: string; to: string }[] = [
  { n: '01', icon: 'swords', title: 'Compete', text: 'A season-long circuit across six titles, from open qualifiers to invitation-only majors.', cta: 'See tournaments', to: 'tournaments' },
  { n: '02', icon: 'users', title: 'Connect', text: 'Find a squad, scrim against rivals and follow the teams that define each game.', cta: 'Meet the teams', to: 'teams' },
  { n: '03', icon: 'trend', title: 'Ascend', text: 'Every match moves the ladder. Track your climb and chase the players above you.', cta: 'View rankings', to: 'players' },
];

export function Universe() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useGsap(
    root,
    () => {
      if (reduce) return;
      // each layer of the collage travels a different distance while the section crosses the screen
      gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
        const amount = Number(el.dataset.drift);
        gsap.fromTo(el, { yPercent: amount }, { yPercent: -amount, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
      gsap.fromTo('[data-zoom]', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '[data-zoom]', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    },
    [reduce],
  );

  return (
    <section id="universe" ref={root} className="relative isolate overflow-clip bg-void pt-[clamp(5rem,10vw,9rem)]" aria-labelledby="universe-title">
      <div className="glow-volt pointer-events-none absolute -left-[20%] top-[10%] -z-10 h-[60%] w-[60%] opacity-40" aria-hidden />
      <div className="wrap grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHead id="universe-title" n="01" name="The gaming universe" lines={['One universe.', 'Every arena.']} accent={1}>
            <p>Oblivion is a home for competitive players: six original titles, a season-long circuit and a community that plays to win. Find your game, find your squad, and climb.</p>
          </SectionHead>
          <Reveal delay={0.3} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            {[
              ['6', 'original titles'],
              ['8', 'pro teams'],
              ['S04', 'season in play'],
            ].map(([v, k]) => (
              <p key={k} className="flex items-baseline gap-2.5">
                <span className="figure text-[2.6rem] text-acid">{v}</span>
                <span className="label text-mist">{k}</span>
              </p>
            ))}
          </Reveal>
          <p className="label mt-3 text-dim">All of it fictional, built for this concept.</p>
        </div>

        {/* the collage */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-[5/6] w-full max-w-[34rem] lg:ml-auto lg:mr-0" aria-hidden>
            <div data-drift="-6" className="cut-clip absolute inset-y-[4%] left-0 w-[78%] overflow-hidden [--c:28px]">
              <div data-zoom className="h-full w-full">
                <Picture src="/images/env-station" alt="" sizes="(min-width: 1024px) 480px, 80vw" className="h-full w-full object-cover" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/30" />
              <div className="scan absolute inset-0" />
              <p className="label absolute bottom-4 left-4 flex items-center gap-2 text-bone">
                <span className="h-2 w-2 bg-acid" /> Arena district · sector 07
              </p>
            </div>
            <div data-drift="14" className="cut-clip absolute right-0 top-0 w-[44%] overflow-hidden [--c:18px]">
              <Picture src="/images/fog" alt="" sizes="260px" className="aspect-[4/5] w-full object-cover" />
              <div className="absolute inset-0 bg-volt/25 mix-blend-color" />
            </div>
            <div data-drift="24" className="absolute bottom-[2%] right-[4%] w-[48%]">
              <div className="cut-clip overflow-hidden [--c:18px]">
                <Picture src="/images/crowd" alt="" sizes="280px" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div className="absolute -inset-3">
                <Brackets className="text-acid" size={14} />
              </div>
            </div>
            <p data-drift="34" className="label absolute -left-2 bottom-[18%] bg-rage px-2.5 py-1.5 text-void sm:-left-6">
              Play harder
            </p>
          </div>
        </div>
      </div>

      {/* three ways in */}
      <div className="wrap mt-[clamp(3.5rem,7vw,6rem)]">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WAYS.map((w, i) => (
            <Reveal key={w.n} as="li" delay={i * 0.08}>
              <button type="button" onClick={() => scrollToId(w.to)} className="cut group relative block h-full w-full overflow-hidden bg-panel p-6 text-left transition-colors duration-300 hover:bg-panel-2 [--c:18px] md:p-7">
                <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-acid transition-transform duration-500 ease-[var(--ease-snap)] group-hover:scale-x-100 group-focus-visible:scale-x-100" aria-hidden />
                <span className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center bg-volt/20 text-volt-hi transition-colors duration-300 group-hover:bg-acid group-hover:text-void">
                    <Icon name={w.icon} className="h-6 w-6" />
                  </span>
                  <span className="figure text-5xl text-white/10 transition-colors duration-300 group-hover:text-white/25">{w.n}</span>
                </span>
                <span className="display mt-6 block text-[3rem]">{w.title}</span>
                <span className="mt-2 block leading-relaxed text-mist">{w.text}</span>
                <span className="label mt-6 flex items-center gap-2 text-acid">
                  {w.cta} <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>

      <Ticker className="display hollow mt-[clamp(3.5rem,7vw,6rem)] border-y border-line py-5 text-[clamp(3rem,8vw,6.5rem)] opacity-70 [-webkit-text-stroke-width:1px]" items={['Compete harder', 'Play smarter', 'Rise above', 'Enter the next level']} speed={46} />
    </section>
  );
}
