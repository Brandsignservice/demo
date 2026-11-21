// Section B: six games as a row of slats. The one under the pointer (or focus) opens to show its details;
// on small screens they become a grid of cards. Covers tear and warp on hover.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useOverlay } from '../components/esports/Overlays';
import { useWarp } from '../components/fx/Warp';
import { Icon } from '../components/ui/Icon';
import { ConceptNote, SNAP } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { ACCENT, ACCENT_TEXT, GAMES, type Game } from '../data/games';
import { compact } from '../lib/format';
import { Reveal, SectionHead } from './parts';

/** The cover with its colour grade and the ghost layers used by the tear effect. */
function Cover({ g, sizes, warp }: { g: Game; sizes: string; warp?: React.Ref<HTMLDivElement> }) {
  const color = ACCENT[g.accent];
  const ghost = { backgroundImage: `url(${g.cover}-480.webp)`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundBlendMode: 'multiply' as const };
  return (
    <div className="tear absolute inset-0">
      <div ref={warp} className="absolute inset-0">
        <Picture src={g.cover} alt={g.alt} sizes={sizes} className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-snap)] group-hover:scale-[1.06] group-data-[active=true]:scale-[1.04]" />
      </div>
      <span className="tear-ghost a" style={{ ...ghost, backgroundColor: '#ff2e4d' }} aria-hidden />
      <span className="tear-ghost b" style={{ ...ghost, backgroundColor: '#b4ff39' }} aria-hidden />
      <span className="absolute inset-0 mix-blend-color" style={{ background: `linear-gradient(160deg, ${color}66, transparent 55%)` }} aria-hidden />
      <span className="absolute inset-0 bg-gradient-to-t from-void via-void/35 to-void/10" aria-hidden />
      <span className="scan absolute inset-0" aria-hidden />
    </div>
  );
}

function Slat({ g, active, onActive }: { g: Game; active: boolean; onActive: () => void }) {
  const { open } = useOverlay();
  const warp = useWarp<HTMLDivElement>(64);
  return (
    <motion.li layout className="group relative h-[36rem] min-w-0 overflow-hidden" style={{ flex: active ? 5 : 1 }} transition={{ layout: { duration: 0.6, ease: SNAP } }} data-active={active} data-testid="game" data-game={g.id} onMouseEnter={onActive} {...warp.handlers}>
      <Cover g={g} sizes="(min-width: 1024px) 45vw, 90vw" warp={warp.ref} />
      <span className="absolute inset-x-0 top-0 h-1 origin-left transition-transform duration-500 ease-[var(--ease-snap)]" style={{ background: ACCENT[g.accent], transform: active ? 'scaleX(1)' : 'scaleX(0)' }} aria-hidden />

      {/* closed: the title runs up the slat */}
      <button type="button" onClick={onActive} onFocus={onActive} aria-expanded={active} aria-label={`${g.title}, ${g.genre}`} className={`absolute inset-0 flex flex-col items-center justify-between py-6 transition-opacity duration-300 ${active ? 'pointer-events-none opacity-0' : 'opacity-100'}`} tabIndex={active ? -1 : 0}>
        <span className="figure text-2xl text-white/70">{g.index}</span>
        <span className="display whitespace-nowrap text-[2.4rem] [writing-mode:vertical-rl] rotate-180">{g.title}</span>
        <span className="label [writing-mode:vertical-rl] rotate-180" style={{ color: ACCENT_TEXT[g.accent] }}>
          {g.tag}
        </span>
      </button>

      {/* open */}
      <motion.div className="absolute inset-x-0 bottom-0 p-6 xl:p-8" initial={false} animate={{ opacity: active ? 1 : 0, y: active ? 0 : 24 }} transition={{ duration: 0.45, ease: SNAP, delay: active ? 0.18 : 0 }} style={{ pointerEvents: active ? 'auto' : 'none' }} aria-hidden={!active}>
        <div className="w-[min(32rem,40vw)]">
          <p className="label flex items-center gap-3" style={{ color: ACCENT_TEXT[g.accent] }}>
            <span className="figure text-2xl text-bone">{g.index}</span> {g.genre}
          </p>
          <h3 className="display mt-2 text-[clamp(3rem,5.4vw,5.2rem)]">{g.title}</h3>
          <p className="title mt-1 text-xl text-mist">{g.tagline}</p>
          <p className="mt-3 leading-relaxed text-bone/85">{g.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 pl-1">
            <button type="button" onClick={() => open({ kind: 'game', id: g.id })} tabIndex={active ? 0 : -1} className="btn btn-volt" data-testid="explore">
              Explore <Icon name="arrowRight" className="go h-4 w-4" />
            </button>
            <p className="label text-mist">
              {g.format} · {compact(g.queue)} in queue (simulated)
            </p>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}

function Card({ g }: { g: Game }) {
  const { open } = useOverlay();
  return (
    <article className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden" data-testid="game" data-game={g.id}>
      <Cover g={g} sizes="(min-width: 640px) 46vw, 92vw" />
      <span className="absolute inset-x-0 top-0 h-1" style={{ background: ACCENT[g.accent] }} aria-hidden />
      <div className="relative p-5">
        <p className="label flex items-center gap-3" style={{ color: ACCENT_TEXT[g.accent] }}>
          <span className="figure text-xl text-bone">{g.index}</span> {g.genre}
        </p>
        <h3 className="display mt-1.5 text-[clamp(2.6rem,10vw,3.4rem)]">{g.title}</h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-bone/85">{g.description}</p>
        <button type="button" onClick={() => open({ kind: 'game', id: g.id })} className="btn btn-volt btn-sm ml-1 mt-4" data-testid="explore" aria-label={`Explore ${g.title}`}>
          Explore <Icon name="arrowRight" className="go h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

export function Games() {
  const [active, setActive] = useState(GAMES[0].id);
  return (
    <section id="games" className="relative bg-void py-[clamp(5rem,10vw,9rem)]" aria-labelledby="games-title">
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <SectionHead className="lg:col-span-8" id="games-title" n="02" name="Featured games" lines={['Six worlds.', 'Pick your war.']} hollow={1} />
          <Reveal className="lg:col-span-4" delay={0.2}>
            <ConceptNote>Six invented titles with original key art. None of them can be downloaded or played.</ConceptNote>
          </Reveal>
        </div>
      </div>

      {/* wide screens: the slats */}
      <Reveal className="mt-10 hidden px-[clamp(1.1rem,4vw,3.5rem)] lg:block" y={40}>
        <ul className="flex gap-2" aria-label="Featured games">
          {GAMES.map((g) => (
            <Slat key={g.id} g={g} active={g.id === active} onActive={() => setActive(g.id)} />
          ))}
        </ul>
      </Reveal>

      {/* small screens: cards */}
      <div className="wrap mt-8 lg:hidden">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Featured games">
          {GAMES.map((g, i) => (
            <Reveal key={g.id} as="li" delay={(i % 2) * 0.06}>
              <Card g={g} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
