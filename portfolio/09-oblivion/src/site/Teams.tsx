// Section F: four teams, each with its own crest, colour, backdrop and layout. Choosing a team rebuilds the stage.
import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Avatar, Crest } from '../components/esports/Crest';
import { useOverlay } from '../components/esports/Overlays';
import { Glitch } from '../components/fx/Glitch';
import { Icon } from '../components/ui/Icon';
import { ConceptNote, POWER, SNAP } from '../components/ui/kit';
import { game } from '../data/games';
import { roster, type Player } from '../data/players';
import { FEATURED_TEAMS, winRate } from '../data/teams';
import { pct } from '../lib/format';
import { useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { Reveal, SectionHead } from './parts';

/** A backdrop motif for each team, drawn in its colour. */
const MOTIF: Record<string, (c: string) => ReactNode> = {
  // eclipse rings
  voidborn: (c) => (
    <g fill="none" stroke={c}>
      {[60, 120, 190, 270, 360].map((r, i) => (
        <circle key={r} cx="620" cy="230" r={r} strokeWidth={i === 1 ? 26 : 1.5} strokeOpacity={i === 1 ? 0.5 : 0.35} />
      ))}
    </g>
  ),
  // a hex grid
  crimson: (c) => (
    <g fill="none" stroke={c} strokeOpacity="0.4" strokeWidth="1.5">
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 7 }, (_, col) => {
          const x = 300 + col * 96 + (row % 2) * 48;
          const y = 20 + row * 84;
          return <path key={`${row}-${col}`} d={`M${x} ${y}l48 28v56l-48 28-48-28v-56z`} fill={row === 2 && col === 3 ? c : 'none'} fillOpacity="0.35" />;
        }),
      )}
    </g>
  ),
  // corrosion: slanted bars that drip
  acid: (c) => (
    <g fill={c}>
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={260 + i * 48} y="-40" width="22" height={150 + ((i * 97) % 260)} opacity={0.12 + ((i * 37) % 30) / 100} transform={`skewX(-14)`} />
      ))}
    </g>
  ),
  // a signal: concentric arcs from a point
  ghost: (c) => (
    <g fill="none" stroke={c} strokeLinecap="square">
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${760 - i * 52} 460a${90 + i * 52} ${90 + i * 52} 0 0 1 ${(90 + i * 52) * 2} 0`} strokeWidth={i % 3 === 0 ? 6 : 1.5} strokeOpacity={0.5 - i * 0.04} transform="translate(-180 0)" />
      ))}
    </g>
  ),
};

/** Each team arranges the same facts its own way. */
const LAYOUT: Record<string, 'eclipse' | 'strike' | 'banner' | 'signal'> = { voidborn: 'eclipse', crimson: 'strike', acid: 'banner', ghost: 'signal' };

export function Teams() {
  const { state, dispatch } = useDemo();
  const { open } = useOverlay();
  const toast = useToast();
  const [id, setId] = useState(FEATURED_TEAMS[0].id);
  const t = FEATURED_TEAMS.find((x) => x.id === id)!;
  const squad = roster(id);
  const following = state.following.includes(id);
  const index = FEATURED_TEAMS.indexOf(t);
  const layout = LAYOUT[id] ?? 'eclipse';

  /* the pieces every layout arranges */
  const figures: [string, string][] = [
    ['Record', `${t.record.w}–${t.record.l}`],
    ['Win rate', pct(winRate(t), 0)],
    ['Titles', String(t.titles)],
    ['Play', t.games.map((g) => game(g).tag).join(' · ')],
  ];
  const meta = (
    <p className="label text-mist">
      0{index + 1} / 04 · {t.tag} · {t.region} · est. {t.founded}
    </p>
  );
  const name = (size: string) => (
    <h3 className={`display ${size}`} style={{ color: t.ink }}>
      <Glitch text={t.name} delay={0.3} />
    </h3>
  );
  const crest = (size: string) => (
    <motion.div className="flex-none" initial={{ scale: 0.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ duration: 0.6, ease: SNAP, delay: 0.2 }}>
      <Crest id={id} className={size} />
    </motion.div>
  );
  const motto = <p className="title mt-5 text-[clamp(1.2rem,2.4vw,1.7rem)]">“{t.motto}”</p>;
  const tiles = (className: string) => (
    <dl className={className}>
      {figures.map(([k, v]) => (
        <div key={k} className="bg-void/70 p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <dt className="label text-mist">{k}</dt>
          <dd className="figure mt-1 text-2xl">{v}</dd>
        </div>
      ))}
    </dl>
  );
  const actions = (className = '') => (
    <div className={`mt-7 flex flex-wrap gap-x-5 gap-y-3 px-1 ${className}`}>
      <button type="button" onClick={() => open({ kind: 'team', id })} className="btn btn-volt" data-testid="team-profile">
        Team profile <Icon name="arrowRight" className="go h-4 w-4" />
      </button>
      <button
        type="button"
        aria-pressed={following}
        onClick={() => {
          dispatch({ type: 'team/follow', id });
          toast(following ? `Unfollowed ${t.name}` : `Following ${t.name}`, following ? 'info' : 'ok');
        }}
        className="btn btn-line"
        data-testid="team-follow"
      >
        <Icon name={following ? 'check' : 'plus'} className="h-4 w-4" /> {following ? 'Following' : 'Follow'}
      </button>
    </div>
  );
  const plate = 'group/p relative block w-full overflow-hidden bg-void/75 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--edge)]';
  const enter = (i: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, ease: SNAP, delay: 0.25 + i * 0.06 } });
  /** a roster member as a portrait card */
  const card = (p: Player, i: number, className = '') => (
    <motion.li key={p.id} {...enter(i)} className={className} data-testid="team-player">
      <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className={`${plate} p-3`} style={{ ['--edge' as string]: t.color }}>
        <Avatar handle={p.handle} color={t.color} className="h-16 w-16" />
        <span className="title mt-2 block truncate text-xl">{p.handle}</span>
        <span className="label flex items-center justify-between text-mist">
          {p.role} <span className="text-bone">#{p.rank}</span>
        </span>
      </button>
    </motion.li>
  );
  /** a roster member as a numbered line */
  const line = (p: Player, i: number) => (
    <motion.li key={p.id} {...enter(i)} data-testid="team-player">
      <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className={`${plate} flex items-center gap-3 p-2.5 pr-4`} style={{ ['--edge' as string]: t.color }}>
        <span className="figure w-9 flex-none text-center text-3xl" style={{ color: t.ink }} aria-hidden>
          {i + 1}
        </span>
        <Avatar handle={p.handle} color={t.color} className="h-12 w-12" />
        <span className="min-w-0 flex-1">
          <span className="title block truncate text-xl">{p.handle}</span>
          <span className="label block text-mist">{p.role}</span>
        </span>
        <span className="figure flex-none text-xl">#{p.rank}</span>
      </button>
    </motion.li>
  );
  const known = (className = '') => <p className={`label mt-4 text-mist ${className}`}>Known for: {t.style}</p>;

  return (
    <section id="teams" className="relative bg-void py-[clamp(5rem,10vw,9rem)]" aria-labelledby="teams-title">
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <SectionHead className="lg:col-span-8" id="teams-title" n="06" name="Esports teams" lines={['Four banners.', 'One throne.']} accent={1} />
          <Reveal className="lg:col-span-4" delay={0.2}>
            <ConceptNote>Fictional organisations with original identities. Any resemblance to real teams is coincidental.</ConceptNote>
          </Reveal>
        </div>

        <Reveal className="mt-9" y={36}>
          <div role="tablist" aria-label="Featured teams" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {FEATURED_TEAMS.map((x, i) => {
              const on = x.id === id;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  id={`team-tab-${x.id}`}
                  aria-selected={on}
                  aria-controls="team-stage"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setId(x.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                    e.preventDefault();
                    const n = FEATURED_TEAMS[(i + (e.key === 'ArrowRight' ? 1 : FEATURED_TEAMS.length - 1)) % FEATURED_TEAMS.length];
                    setId(n.id);
                    document.getElementById(`team-tab-${n.id}`)?.focus();
                  }}
                  className={`group relative flex items-center gap-3 overflow-hidden p-3 text-left transition-colors duration-300 sm:p-4 ${on ? 'bg-panel-2' : 'bg-panel hover:bg-panel-2'}`}
                  data-testid="team-tab"
                  data-team={x.id}
                >
                  <span className="absolute inset-x-0 bottom-0 h-1 origin-left transition-transform duration-500 ease-[var(--ease-snap)]" style={{ background: x.color, transform: on ? 'scaleX(1)' : 'scaleX(0)' }} aria-hidden />
                  <Crest id={x.id} className="h-11 w-11 sm:h-14 sm:w-14" />
                  <span className="min-w-0">
                    <span className="label block text-dim">0{i + 1}</span>
                    <span className={`title block truncate text-lg sm:text-xl ${on ? '' : 'text-mist group-hover:text-bone'}`} style={on ? { color: x.ink } : undefined}>
                      {x.name}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div id="team-stage" role="tabpanel" aria-labelledby={`team-tab-${id}`} className="cut relative mt-2 overflow-hidden bg-panel [--c:26px]" style={{ ['--edge' as string]: `${t.color}99` }} data-testid="team-stage" data-team={id} data-layout={layout}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={id} initial={{ clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' }} animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }} exit={{ opacity: 0 }} transition={{ duration: 0.55, ease: POWER }} className="relative isolate">
                {/* backdrop: the team's own pattern, and its name very large */}
                <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
                  <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at ${layout === 'strike' ? '22% 30%' : layout === 'banner' ? '50% 0%' : '78% 30%'}, ${t.color}33, transparent 62%)` }} />
                  <svg viewBox="0 0 1000 460" preserveAspectRatio="xMaxYMid slice" className={`absolute inset-0 h-full w-full ${layout === 'strike' ? '-scale-x-100' : ''} ${layout === 'banner' ? 'opacity-70' : 'max-lg:opacity-50'}`}>
                    {MOTIF[id]?.(t.color)}
                  </svg>
                  {layout === 'banner' && <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_42%,var(--color-panel)_38%,transparent_100%)]" />}
                  {(layout === 'eclipse' || layout === 'strike') && <p className={`display absolute -bottom-[0.14em] whitespace-nowrap text-[clamp(7rem,22vw,20rem)] leading-none opacity-[0.07] ${layout === 'strike' ? 'right-0' : 'left-0'}`}>{t.name}</p>}
                  <div className="scan absolute inset-0" />
                </div>

                {/* 01 — eclipse: identity on the left, the squad as a block of four on the right */}
                {layout === 'eclipse' && (
                  <div className="grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-5">
                        {crest('h-24 w-24 sm:h-32 sm:w-32')}
                        <div className="min-w-0">
                          {meta}
                          {name('text-[clamp(3.2rem,9vw,7rem)]')}
                        </div>
                      </div>
                      {motto}
                      <p className="mt-3 max-w-xl leading-relaxed text-mist">{t.about}</p>
                      {tiles('mt-6 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-4')}
                      {actions()}
                    </div>
                    <div className="lg:col-span-5">
                      <p className="label text-mist">Active roster</p>
                      <ul className="mt-3 grid grid-cols-2 gap-2">{squad.map((p, i) => card(p, i))}</ul>
                      {known()}
                    </div>
                  </div>
                )}

                {/* 02 — strike: mirrored, a numbered firing line on the left and a full-width strip of figures */}
                {layout === 'strike' && (
                  <div>
                    <div className="hazard h-2.5 w-full" style={{ color: t.color }} aria-hidden />
                    <div className="grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-12 lg:gap-10">
                      <div className="lg:order-2 lg:col-span-7 lg:text-right">
                        <div className="flex items-center gap-5 lg:flex-row-reverse">
                          {crest('h-24 w-24 sm:h-32 sm:w-32')}
                          <div className="min-w-0">
                            {meta}
                            {name('text-[clamp(3.2rem,9vw,7rem)] italic')}
                          </div>
                        </div>
                        {motto}
                        <p className="mt-3 max-w-xl leading-relaxed text-mist lg:ml-auto">{t.about}</p>
                        {actions('lg:justify-end')}
                      </div>
                      <div className="lg:order-1 lg:col-span-5">
                        <p className="label text-mist">Firing line</p>
                        <ol className="mt-3 grid grid-cols-1 gap-2">{squad.map(line)}</ol>
                        {known()}
                      </div>
                    </div>
                    <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
                      {figures.map(([k, v], i) => (
                        <div key={k} className={`bg-void/70 px-6 py-4 md:px-10 ${i ? 'sm:border-l sm:border-line' : ''} ${i > 1 ? 'max-sm:border-t max-sm:border-line' : ''} ${i % 2 ? 'max-sm:border-l max-sm:border-line' : ''}`}>
                          <dt className="label text-mist">{k}</dt>
                          <dd className="figure mt-1 text-[clamp(1.6rem,3.4vw,2.6rem)]" style={i === 1 ? { color: t.ink } : undefined}>
                            {v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* 03 — banner: everything centred under the crest, the squad four across along the bottom */}
                {layout === 'banner' && (
                  <div className="p-6 text-center md:p-10">
                    <div className="flex justify-center">{crest('h-24 w-24 sm:h-28 sm:w-28')}</div>
                    <div className="mt-4">{meta}</div>
                    {name('mt-1 text-[clamp(3.6rem,12.5vw,10rem)]')}
                    {motto}
                    <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-mist">{t.about}</p>
                    {tiles('mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-2 text-left sm:grid-cols-4')}
                    {actions('justify-center')}
                    <div className="mt-9 flex items-center gap-4" aria-hidden>
                      <span className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${t.color})` }} />
                      <span className="label text-mist">Active roster</span>
                      <span className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${t.color})` }} />
                    </div>
                    <p className="sr-only">Active roster</p>
                    <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">{squad.map((p, i) => card(p, i))}</ul>
                    {known('text-center')}
                  </div>
                )}

                {/* 04 — signal: the name runs up a side rail, figures as a read-out, the squad staggered */}
                {layout === 'signal' && (
                  <div className="grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-12 lg:gap-8">
                    <div className="flex items-center gap-5 lg:col-span-2 lg:flex-col lg:items-start lg:justify-between">
                      {crest('h-24 w-24 sm:h-28 sm:w-28')}
                      <p className="display hollow hidden rotate-180 whitespace-nowrap text-[5.2rem] leading-none opacity-70 [writing-mode:vertical-rl] lg:block" aria-hidden>
                        {t.name}
                      </p>
                      <div className="min-w-0 lg:hidden">
                        {meta}
                        {name('text-[clamp(3rem,9vw,5rem)]')}
                      </div>
                    </div>
                    <div className="lg:col-span-5">
                      <div className="max-lg:hidden">
                        {meta}
                        {name('text-[clamp(3rem,5.6vw,5.4rem)]')}
                      </div>
                      <p className="title text-[clamp(1.2rem,2.4vw,1.7rem)] lg:mt-5">“{t.motto}”</p>
                      <p className="mt-3 max-w-xl leading-relaxed text-mist">{t.about}</p>
                      <dl className="mt-6 max-w-md border-t border-line-2">
                        {figures.map(([k, v]) => (
                          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                            <dt className="label flex items-center gap-2 text-mist">
                              <span className="h-1.5 w-1.5 flex-none" style={{ background: t.color }} aria-hidden />
                              {k}
                            </dt>
                            <dd className="figure text-2xl">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      {actions()}
                    </div>
                    <div className="lg:col-span-5">
                      <p className="label text-mist">Active roster</p>
                      <ul className="mt-3 grid grid-cols-2 gap-2 sm:pb-8">{squad.map((p, i) => card(p, i, i % 2 ? 'sm:translate-y-8' : ''))}</ul>
                      {known('sm:mt-6')}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
