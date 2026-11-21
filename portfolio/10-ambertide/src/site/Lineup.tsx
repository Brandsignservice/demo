// The line-up, set like a gig poster: every name is type, sized by where it sits on the bill.
import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Heading, Note, Reveal, Sleeve } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { ARTISTS, DAYS, GENRES, lineup, slotOf, stage, type DayId, type Genre } from '../data/festival';
import { useDemo } from '../store/demo';
import { useArtist } from './Artist';

const SIZE = { 1: 'text-[clamp(2.9rem,9vw,7.2rem)]', 2: 'text-[clamp(1.9rem,4.8vw,3.6rem)]', 3: 'text-[clamp(1.3rem,2.6vw,2rem)]' } as const;

export function Lineup() {
  const { state } = useDemo();
  const open = useArtist();
  const reduce = useReducedMotion();
  const [dayId, setDayId] = useState<DayId | 'all'>('all');
  const [genre, setGenre] = useState<Genre | 'all'>('all');
  const [query, setQuery] = useState('');
  const [peek, setPeek] = useState<string | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const rows = useMemo(() => lineup({ day: dayId, genre, query }), [dayId, genre, query]);
  const filtered = dayId !== 'all' || genre !== 'all' || query !== '';
  const reset = () => {
    setDayId('all');
    setGenre('all');
    setQuery('');
  };
  // a sleeve follows the pointer over the poster
  const follow = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !float.current) return;
    float.current.style.transform = `translate(${e.clientX + 22}px, ${e.clientY - 70}px)`;
  };

  return (
    <section id="lineup" className="relative isolate overflow-clip bg-paper py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="lineup-title">
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <Heading id="lineup-title" kicker="The line-up">
              Thirty-six acts. <span className="text-tomato [-webkit-text-stroke:2px_var(--color-ink)]">Zero filler.</span>
            </Heading>
          </Reveal>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <div className="riso block-print ml-auto aspect-[4/3] w-full max-w-[22rem] -rotate-2 [--riso:var(--color-pink)]">
              <Picture src="/images/crowd" alt="A raised hand in the crowd, lit by stage spotlights" sizes="(min-width: 1024px) 350px, 80vw" />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-[auto_1fr_minmax(0,16rem)] lg:items-center">
          <div role="radiogroup" aria-label="Filter by day" className="flex flex-wrap gap-2">
            <button type="button" role="radio" aria-checked={dayId === 'all'} onClick={() => setDayId('all')} className="chip">
              All days
            </button>
            {DAYS.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={dayId === d.id} onClick={() => setDayId(d.id)} className="chip">
                {d.name}
              </button>
            ))}
          </div>
          <div role="radiogroup" aria-label="Filter by genre" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar lg:justify-end">
            <button type="button" role="radio" aria-checked={genre === 'all'} onClick={() => setGenre('all')} className="chip flex-none">
              Everything
            </button>
            {GENRES.map((g) => (
              <button key={g} type="button" role="radio" aria-checked={genre === g} onClick={() => setGenre(g)} className="chip flex-none">
                {g}
              </button>
            ))}
          </div>
          <label className="relative block">
            <span className="sr-only">Search the line-up</span>
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search an artist" className="field !pl-10" autoComplete="off" data-testid="lineup-search" />
          </label>
        </Reveal>

        <p className="label mt-6 flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
          <span>
            <span data-testid="lineup-count">{rows.length}</span> of {ARTISTS.length} artists
          </span>
          {filtered && (
            <button type="button" onClick={reset} className="label inline-flex min-h-8 items-center gap-1.5 underline decoration-2 underline-offset-4">
              <Icon name="x" className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </p>

        {rows.length === 0 ? (
          <div className="block-print mt-6 bg-card px-6 py-14 text-center">
            <p className="display text-4xl">Nobody by that name.</p>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">Try another day or genre, or clear the filters to see the whole bill.</p>
            <button type="button" onClick={reset} className="btn btn-sun mt-6">
              Show the whole line-up
            </button>
          </div>
        ) : (
          <ul className="mt-6 flex flex-wrap items-baseline gap-x-[0.5em] gap-y-1 border-y-2 border-ink py-7 text-[1.2rem]" onPointerMove={follow} onPointerLeave={() => setPeek(null)} data-testid="lineup">
            <AnimatePresence mode="popLayout" initial={false}>
              {rows.map((a) => {
                const s = slotOf(a.id);
                const saved = state.saved.includes(s.id);
                return (
                  <motion.li key={a.id} layout={reduce ? false : 'position'} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }} className={`flex items-baseline ${a.tier === 1 ? 'w-full' : ''}`} data-tier={a.tier} data-artist={a.id} data-saved={saved}>
                    <button
                      type="button"
                      onClick={() => open(a.id)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(a.id)}
                      onFocus={() => setPeek(null)}
                      className={`display group relative inline-flex min-h-7 items-center text-left transition-colors duration-150 hover:text-[var(--hue)] ${SIZE[a.tier]}`}
                      style={{ ['--hue' as string]: stage(s.stage).ink }}
                      aria-label={`${a.name}, ${a.genre}${saved ? ', in your weekend' : ''}`}
                    >
                      {a.name}
                      {saved && <Icon name="heart" filled className="ml-[0.18em] inline-block h-[0.42em] w-[0.42em] -translate-y-[0.5em] text-tomato" />}
                    </button>
                    <span className="display ml-[0.5em] select-none text-[0.6em] text-ink/35" aria-hidden>
                      ✺
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
        <Note className="mt-5">Every act on this poster is invented. Any resemblance to a real artist is coincidental.</Note>
      </div>

      {/* the sleeve that follows the pointer */}
      <div ref={float} className="pointer-events-none fixed left-0 top-0 z-40 max-lg:hidden" aria-hidden>
        <AnimatePresence>
          {peek && (
            <motion.div key={peek} initial={{ opacity: 0, scale: 0.6, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }} className="block-print w-36 overflow-hidden bg-card">
              <Sleeve name={ARTISTS.find((x) => x.id === peek)!.name} className="aspect-square w-full" />
              <p className="label border-t-2 border-ink px-2 py-1.5">
                {DAYS.find((d) => d.id === slotOf(peek).day)!.short} · {stage(slotOf(peek).stage).name}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
