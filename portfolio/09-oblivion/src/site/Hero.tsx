// The hero: a cut-out warrior in front of an eclipse, a poster headline, an interactive ember field and
// a head-up display around the edges. GSAP runs the entrance and the scroll and pointer parallax.
import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Crest } from '../components/esports/Crest';
import { Glitch, Scramble } from '../components/fx/Glitch';
import { Particles } from '../components/fx/Particles';
import { Icon } from '../components/ui/Icon';
import { Brackets } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { team } from '../data/teams';
import { SIM_MATCHES } from '../data/tournaments';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { gsap } from '../lib/gsap';
import { scrollToId } from '../lib/router';
import { Ticker, useIntroDone } from './parts';

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIntroDone();
  const reduce = useReducedMotion();
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const sim = SIM_MATCHES[0];

  useGsap(
    root,
    () => {
      if (reduce) return;
      if (!ready) {
        // hold everything off-stage until the boot sequence has finished
        gsap.set('[data-h]', { autoAlpha: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo('[data-h="ring"]', { autoAlpha: 0, scale: 0.6, rotate: -40 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4 }, 0)
        .fromTo('[data-h="word"]', { autoAlpha: 0, xPercent: 8 }, { autoAlpha: 1, xPercent: 0, duration: 1.4 }, 0.1)
        .fromTo('[data-h="hero"]', { autoAlpha: 0, y: 90, scale: 1.06, filter: 'brightness(2.6)' }, { autoAlpha: 1, y: 0, scale: 1, filter: 'brightness(1)', duration: 1.3 }, 0.15)
        .fromTo('[data-h="line"]', { autoAlpha: 1, yPercent: 110, skewY: 6 }, { yPercent: 0, skewY: 0, duration: 0.9, stagger: 0.11 }, 0.35)
        .fromTo('[data-h="fade"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.8)
        .fromTo('[data-h="hud"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.07, ease: 'steps(3)' }, 1.05);

      // parallax on scroll: the layers leave at different speeds
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 };
      gsap.to('[data-p="hero"]', { yPercent: 9, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-p="word"]', { xPercent: -10, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-p="ring"]', { yPercent: -14, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-p="copy"]', { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: scrub });

      // and a little with the pointer
      if (fine) {
        const layers = [
          { el: '[data-m="hero"]', x: -18, y: -10 },
          { el: '[data-m="ring"]', x: 26, y: 16 },
          { el: '[data-m="word"]', x: 40, y: 8 },
        ].map((l) => ({ ...l, qx: gsap.quickTo(l.el, 'x', { duration: 0.9, ease: 'power3.out' }), qy: gsap.quickTo(l.el, 'y', { duration: 0.9, ease: 'power3.out' }) }));
        const el = root.current!;
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          layers.forEach((l) => {
            l.qx(nx * l.x);
            l.qy(ny * l.y);
          });
        };
        el.addEventListener('pointermove', move);
        return () => el.removeEventListener('pointermove', move);
      }
    },
    [ready, reduce, fine],
  );

  return (
    <section id="top" ref={root} className="relative isolate flex min-h-[100svh] flex-col overflow-clip bg-void" aria-label="Oblivion">
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="gridlines absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_70%_40%,#000_10%,transparent_70%)]" />
        <div className="glow-volt absolute -right-[10%] top-[2%] h-[95%] w-[75%]" style={{ animation: 'drift 16s ease-in-out infinite' }} />
        <div className="glow-rage absolute -bottom-[25%] right-[18%] h-[70%] w-[50%] opacity-80" style={{ animation: 'drift 21s ease-in-out infinite reverse' }} />
        <Picture src="/images/env-beams" alt="" sizes="100vw" priority className="absolute inset-0 h-full w-full object-cover object-[60%_40%] opacity-[0.22] mix-blend-screen [mask-image:linear-gradient(to_right,transparent_15%,#000_60%)]" />
      </div>

      {/* the eclipse */}
      <div data-p="ring" className="pointer-events-none absolute right-[2%] top-[8%] -z-10 aspect-square w-[min(96vw,58rem)] max-lg:left-1/2 max-lg:right-auto max-lg:top-[4%] max-lg:-translate-x-1/2 lg:right-[4%]" aria-hidden>
        <div data-m="ring" className="h-full w-full">
          <svg data-h="ring" viewBox="0 0 600 600" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#b79aff" />
                <stop offset="0.5" stopColor="#8b47ff" />
                <stop offset="1" stopColor="#ff2e4d" />
              </linearGradient>
            </defs>
            <circle cx="300" cy="300" r="214" stroke="url(#hero-ring)" strokeWidth="26" opacity="0.9" />
            <circle cx="300" cy="300" r="214" stroke="#8b47ff" strokeWidth="60" opacity="0.14" />
            <g style={{ transformOrigin: '300px 300px', animation: 'spin-slow 70s linear infinite' }}>
              <circle cx="300" cy="300" r="270" stroke="#b4ff39" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2 14" />
              <path d="M300 22v20M300 558v20M22 300h20M558 300h20" stroke="#b4ff39" strokeWidth="2" />
            </g>
            <g style={{ transformOrigin: '300px 300px', animation: 'spin-slow 110s linear infinite reverse' }}>
              <circle cx="300" cy="300" r="292" stroke="#fff" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="60 22" />
            </g>
          </svg>
        </div>
      </div>

      {/* the name, enormous, behind the figure */}
      <div data-p="word" className="pointer-events-none absolute inset-x-0 top-[9%] -z-10 select-none overflow-hidden lg:left-[45%] lg:top-[11%]" aria-hidden>
        <div data-m="word">
          <p data-h="word" className="display hollow whitespace-nowrap text-center text-[30vw] leading-[0.8] opacity-[0.14] [-webkit-text-stroke-width:1.5px] lg:text-left lg:text-[16.5vw] lg:opacity-[0.2]">
            Oblivion
          </p>
        </div>
      </div>

      {/* the warrior */}
      <div data-p="hero" className="pointer-events-none absolute -z-10 max-lg:left-1/2 max-lg:top-[8%] max-lg:h-[64%] max-lg:-translate-x-1/2 lg:bottom-0 lg:right-[3%] lg:h-[94%] xl:right-[7%]">
        <div data-m="hero" className="h-full">
          <div data-h="hero" className="relative h-full [mask-image:linear-gradient(to_bottom,#000_62%,transparent_96%)] lg:[mask-image:linear-gradient(to_bottom,#000_72%,transparent_98%)]">
            <Picture src="/images/hero" alt="An armoured warrior with a glowing green visor, lit in purple and red, holding a blade low at their side" sizes="(min-width: 1024px) 52vw, 100vw" priority className="h-full w-auto max-w-none" />
            {/* a brief tear across the figure every few seconds */}
            {!reduce && (
              <>
                <img src="/images/hero-640.webp" alt="" className="absolute inset-0 h-full w-full opacity-0 mix-blend-screen" style={{ animation: 'hero-tear-a 7s steps(1,end) 3s infinite', filter: 'hue-rotate(60deg) saturate(2)' }} />
                <img src="/images/hero-640.webp" alt="" className="absolute inset-0 h-full w-full opacity-0 mix-blend-screen" style={{ animation: 'hero-tear-b 7s steps(1,end) 3s infinite', filter: 'hue-rotate(-70deg) saturate(2)' }} />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="absolute inset-0 -z-10">
        <Particles />
      </div>
      <div className="scan pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-void via-void/90 to-transparent lg:h-56 lg:via-void/70" aria-hidden />

      {/* copy */}
      <div data-p="copy" className="wrap relative flex flex-1 flex-col justify-end pb-24 pt-28 lg:justify-center lg:pb-28 lg:pt-24">
        <p data-h="hud" className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-mist">
          <span className="bg-acid px-1.5 py-0.5 text-void">LV.00</span>
          <Scramble text="Season 04 · Enter the next level" delay={1.1} />
        </p>
        <h1 className="display mt-4 text-[clamp(4.2rem,19vw,7.5rem)] lg:text-[clamp(6rem,11.4vw,12.5rem)]" aria-label="Play without limits.">
          <span className="block overflow-hidden pb-[0.05em]" aria-hidden>
            <span data-h="line" className="block">
              Play without
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.07em]" aria-hidden>
            <span data-h="line" className="block">
              <Glitch text="Limits." hover delay={1.5} className="text-volt [text-shadow:0_0_60px_rgb(139_71_255/0.55)]" />
            </span>
          </span>
        </h1>
        <p data-h="fade" className="mt-6 max-w-[30rem] text-lg leading-relaxed text-mist md:text-xl">
          Discover the universe of competitive gaming. <span className="text-bone">Compete harder. Play smarter. Rise above.</span>
        </p>
        <div data-h="fade" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 pl-1.5">
          <button type="button" onClick={() => scrollToId('universe')} className="btn btn-volt btn-lg">
            Enter the universe <Icon name="arrowRight" className="go h-5 w-5" />
          </button>
          <button type="button" onClick={() => scrollToId('tournaments')} className="btn btn-line btn-lg">
            Explore tournaments
          </button>
        </div>

        {/* a simulated match, ticking over in the corner */}
        {sim && sim.a && sim.b && (
          <button data-h="hud" type="button" onClick={() => scrollToId('matches')} className="group absolute bottom-24 right-[clamp(1.1rem,4vw,3.5rem)] hidden w-[17.5rem] bg-void/75 p-4 text-left backdrop-blur-sm transition-colors hover:bg-panel lg:block" aria-label="Open the simulated match center">
            <Brackets className="text-volt" />
            <span className="label flex items-center justify-between text-mist">
              <span className="flex items-center gap-2 text-rage-hi">
                <span className="relative grid h-2 w-2 place-items-center">
                  <span className="absolute h-2 w-2 bg-rage" style={{ animation: 'pulse-dot 1.6s ease-out infinite' }} />
                  <span className="relative h-2 w-2 bg-rage" />
                </span>
                Simulated match
              </span>
              <span>{sim.code}</span>
            </span>
            <span className="mt-3 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <Crest id={sim.a} className="h-9 w-9" />
                <span className="title text-lg">{team(sim.a).tag}</span>
              </span>
              <span className="figure text-[1.9rem]">
                {sim.scoreA}
                <span className="px-1 text-dim">:</span>
                {sim.scoreB}
              </span>
              <span className="flex items-center gap-2">
                <span className="title text-lg">{team(sim.b).tag}</span>
                <Crest id={sim.b} className="h-9 w-9" />
              </span>
            </span>
            <span className="label mt-3 flex items-center gap-1.5 text-acid">
              Watch the simulation <Icon name="arrowRight" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        )}
      </div>

      {/* bottom rail: scroll cue and ticker */}
      <div className="absolute inset-x-0 bottom-0">
        <button data-h="hud" type="button" onClick={() => scrollToId('universe')} className="label absolute bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-mist transition-colors hover:text-acid max-lg:hidden" aria-label="Scroll to the universe">
          Scroll
          <span className="relative block h-10 w-px overflow-hidden bg-line-2">
            <span className="absolute inset-x-0 top-0 h-4 bg-acid" style={{ animation: 'cue 1.8s cubic-bezier(0.7,0,0.2,1) infinite' }} />
          </span>
        </button>
        <Ticker className="label border-y border-line bg-void/80 py-2.5 text-mist" items={['Concept build', 'All games, teams, players and results are fictional', 'Enter the next level', 'Six titles · eight teams · one universe', 'Match data is simulated']} />
      </div>
      <style>{'@keyframes hero-tear-a{0%,100%{opacity:0}2%{opacity:.8;transform:translate(-12px,0);clip-path:inset(18% 0 62% 0)}4%{opacity:.8;transform:translate(9px,0);clip-path:inset(52% 0 30% 0)}6%{opacity:0;transform:none}}@keyframes hero-tear-b{0%,100%{opacity:0}2.5%{opacity:.7;transform:translate(11px,0);clip-path:inset(64% 0 16% 0)}4.5%{opacity:.7;transform:translate(-8px,0);clip-path:inset(30% 0 52% 0)}6.5%{opacity:0;transform:none}}'}</style>
    </section>
  );
}
