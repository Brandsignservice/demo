// Beyond the music: six things to do, each printed in its own ink. And the illustrated map of the site.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Heading, Note, OUT, POP, Reveal } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { EXPERIENCES, ZONES } from '../data/content';
import { DAYS, SETS, artist, span, stage, walk } from '../data/festival';
import { useArtist } from './Artist';

export function Experience() {
  return (
    <section id="experience" className="relative isolate overflow-clip bg-paper pb-[clamp(4.5rem,9vw,8rem)] pt-[clamp(6.5rem,12vw,11rem)]" aria-labelledby="experience-title">
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <Heading id="experience-title" kicker="Beyond the music">
              Lose the <span className="rounded-[0.18em] bg-mint px-[0.12em] ring-2 ring-ink">clock.</span>
            </Heading>
          </Reveal>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="text-lg leading-relaxed text-ink-soft">The stages are half of it. The rest is salt water, firelight and a very long table.</p>
          </Reveal>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map((x, i) => (
            <Reveal as="li" key={x.id} delay={(i % 3) * 0.08}>
              <motion.article whileHover={{ rotate: 0, y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="block-print h-full overflow-hidden bg-card" style={{ rotate: [-1.4, 1, -0.6, 1.2, -1, 0.7][i] }} data-testid="experience">
                <div className="riso aspect-[5/4] border-b-2 border-ink" style={{ ['--riso' as string]: x.ink }}>
                  <Picture src={x.image} alt={x.alt} sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw" />
                </div>
                <div className="p-5">
                  <p className="tag tag-ink">{x.when}</p>
                  <h3 className="title mt-3 text-[1.7rem]">{x.name}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{x.text}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </ul>
        <Note className="mt-8">Activities, times and places are invented. The photographs are stock images printed in the festival’s inks.</Note>
      </div>
    </section>
  );
}

const W = 1000;
const H = 620;

export function SiteMap() {
  const open = useArtist();
  const [id, setId] = useState('tide');
  const z = ZONES.find((x) => x.id === id)!;
  const closers = z.stage ? DAYS.map((d) => ({ d, s: SETS.filter((s) => s.day === d.id && s.stage === z.stage).sort((a, b) => b.start - a.start)[0] })) : [];

  return (
    <section id="map" className="relative bg-sun py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="map-title">
      <div className="wrap">
        <Reveal>
          <Heading id="map-title" kicker={`The site · Saltmarsh Bay`}>
            Find your <span className="text-cobalt">feet.</span>
          </Heading>
        </Reveal>
        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <div className="block-print relative overflow-hidden bg-card" data-testid="map">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="An illustrated map of the festival site: land at the top, a beach, and the sea along the bottom">
                <defs>
                  <pattern id="map-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="5" cy="5" r="1.3" fill="#19160f" opacity="0.35" />
                  </pattern>
                  <pattern id="map-waves" width="80" height="26" patternUnits="userSpaceOnUse">
                    <path d="M0 13c10-9 20-9 30 0s20 9 30 0 20-9 20-4" fill="none" stroke="#f3ead6" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
                  </pattern>
                </defs>
                <rect width={W} height={H} fill="#cfeedd" />
                {/* fields */}
                <path d="M0 0h1000v250c-140 60-260-20-420 30S240 300 0 250z" fill="#bfe6cf" />
                <path d="M620 0h380v170c-90 40-170 10-250-30S660 60 620 0z" fill="url(#map-dots)" />
                {/* the beach */}
                <path d="M0 330c120-50 250 20 400 0s260-70 420-40 130 30 180 20v310H0z" fill="#ffd978" />
                <path d="M0 330c120-50 250 20 400 0s260-70 420-40 130 30 180 20v60c-70 20-150-30-260-20s-230 60-380 60S110 370 0 400z" fill="url(#map-dots)" opacity="0.6" />
                {/* the sea */}
                <path d="M0 520c90-40 170-30 260-10s180 30 280 0 190-50 280-30 130 30 180 20v120H0z" fill="#1f3fff" />
                <path d="M0 520c90-40 170-30 260-10s180 30 280 0 190-50 280-30 130 30 180 20v120H0z" fill="url(#map-waves)" />
                {/* dunes */}
                {[
                  [700, 250, 70],
                  [800, 262, 90],
                  [905, 250, 64],
                ].map(([x, y, r]) => (
                  <path key={x} d={`M${x - r} ${y}q${r}-${r * 0.9} ${r * 2} 0z`} fill="#ffc02e" stroke="#19160f" strokeWidth="2.5" strokeLinejoin="round" />
                ))}
                {/* paths between the stages */}
                <path d="M150 110C240 150 300 170 365 190S470 250 505 300M505 300C600 280 680 240 760 215M505 300C440 380 370 420 300 455M365 190C440 150 500 140 560 150M760 215C800 180 830 150 865 120M505 300C580 380 640 450 690 500" fill="none" stroke="#19160f" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" />
                {/* a sun and a boat, for company */}
                <circle cx="930" cy="560" r="16" fill="#f3ead6" stroke="#19160f" strokeWidth="2.5" />
                <path d="M120 566h60l-12 16h-36zM150 566v-30l20 30z" fill="#f3ead6" stroke="#19160f" strokeWidth="2.5" strokeLinejoin="round" />
              </svg>
              {ZONES.map((p) => {
                const on = p.id === id;
                return (
                  <button key={p.id} type="button" onClick={() => setId(p.id)} aria-pressed={on} aria-label={p.name} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }} data-testid="pin" data-zone={p.id}>
                    {on && <span className="absolute inset-0 rounded-full" style={{ background: p.color, animation: 'pulse-ring 1.6s ease-out infinite' }} aria-hidden />}
                    <span className={`relative grid place-items-center rounded-full border-2 border-ink transition-transform duration-200 ease-[var(--ease-pop)] group-hover:scale-110 ${on ? 'h-11 w-11 scale-110' : 'h-9 w-9'}`} style={{ background: p.color, color: p.color === '#19160f' || p.color === '#1f3fff' ? '#f3ead6' : '#19160f' }}>
                      <Icon name={p.kind === 'stage' ? 'star' : 'pin'} className="h-4 w-4" filled={p.kind === 'stage'} />
                    </span>
                    <span className={`label pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-ink bg-card px-1.5 py-0.5 max-sm:hidden ${on ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>{p.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Places on the map">
              {ZONES.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)} className="chip">
                  <span className="h-2.5 w-2.5 flex-none rounded-full ring-2 ring-ink" style={{ background: p.color }} aria-hidden />
                  {p.name}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={0.1}>
            <div className="block-print h-full overflow-hidden bg-card" aria-live="polite" data-testid="zone" data-zone={z.id}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={z.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3, ease: OUT }}>
                  <div className="flex items-center justify-between border-b-2 border-ink px-5 py-3" style={{ background: z.color, color: z.color === '#19160f' || z.color === '#1f3fff' ? '#f3ead6' : '#19160f' }}>
                    <p className="label">{z.kind === 'stage' ? 'Stage' : 'Place'}</p>
                    <motion.span initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 0.45, ease: POP }}>
                      <Icon name={z.kind === 'stage' ? 'star' : 'pin'} filled={z.kind === 'stage'} />
                    </motion.span>
                  </div>
                  <div className="p-5">
                    <h3 className="display text-[clamp(2.2rem,4vw,3.2rem)]">{z.name}</h3>
                    <p className="mt-3 text-lg leading-relaxed">{z.text}</p>
                    {z.stage && (
                      <>
                        <p className="mt-4 flex flex-wrap gap-2">
                          <span className="tag">Holds {stage(z.stage).capacity}</span>
                          {z.stage !== 'tide' && (
                            <span className="tag">
                              <Icon name="walk" className="h-3.5 w-3.5" /> {walk('tide', z.stage)} min from Tide Stage
                            </span>
                          )}
                        </p>
                        <p className="label mt-6 text-ink-soft">Closing each night</p>
                        <ul className="mt-2 grid grid-cols-1 gap-2">
                          {closers.map(({ d, s }) => (
                            <li key={d.id}>
                              <button type="button" onClick={() => open(s.artistId)} className="flex w-full items-center justify-between gap-3 rounded-xl border-2 border-ink bg-paper px-3 py-2 text-left transition-transform hover:-translate-y-0.5">
                                <span className="min-w-0">
                                  <span className="label block text-ink-soft">{d.name}</span>
                                  <span className="title block truncate text-lg">{artist(s.artistId)!.name}</span>
                                </span>
                                <span className="nums flex-none text-sm font-semibold">{span(s)}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
        <Note className="mt-7">Saltmarsh Bay does not exist. The map is an illustration drawn for the concept.</Note>
      </div>
    </section>
  );
}
