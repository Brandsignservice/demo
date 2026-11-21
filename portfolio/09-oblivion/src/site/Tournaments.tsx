// Section C: the tournament list. Filter by title and status; every row opens the full tournament view.
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STATUS_TAG, useOverlay } from '../components/esports/Overlays';
import { Icon } from '../components/ui/Icon';
import { ConceptNote, Meter, SNAP, Segmented } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { ACCENT, ACCENT_TEXT, GAMES, game, type GameId } from '../data/games';
import { STATUS_LABEL, TOURNAMENTS, statusOf, type TournamentStatus } from '../data/tournaments';
import { dayOfMonth, fromNow, money, monthShort } from '../lib/format';
import { isEntered, useDemo } from '../store/demo';
import { Reveal, SectionHead } from './parts';

type Show = 'all' | 'open' | 'live' | 'completed';
const ORDER: TournamentStatus[] = ['live', 'closing', 'open', 'full', 'completed'];

export function Tournaments() {
  const { state } = useDemo();
  const { open } = useOverlay();
  const [gameId, setGameId] = useState<GameId | 'all'>('all');
  const [show, setShow] = useState<Show>('all');

  const rows = useMemo(
    () =>
      TOURNAMENTS.map((t) => ({ t, status: statusOf(t, isEntered(state, t.id) ? 1 : 0), entered: isEntered(state, t.id) }))
        .filter(({ t, status }) => (gameId === 'all' || t.game === gameId) && (show === 'all' || (show === 'open' ? status === 'open' || status === 'closing' : status === show)))
        .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.t.start.localeCompare(b.t.start)),
    [state, gameId, show],
  );
  const total = TOURNAMENTS.reduce((n, t) => n + t.prize, 0);

  return (
    <section id="tournaments" className="relative isolate overflow-clip bg-abyss py-[clamp(5rem,10vw,9rem)]" aria-labelledby="tournaments-title">
      <div className="gridlines pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" aria-hidden />
      <div className="glow-rage pointer-events-none absolute -right-[15%] -top-[10%] -z-10 h-[50%] w-[55%] opacity-35" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <SectionHead className="lg:col-span-8" id="tournaments-title" n="03" name="Esports tournaments" lines={['Brackets built', 'for glory.']} accent={1} />
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="figure text-[clamp(2.6rem,5vw,4rem)] text-acid">{money(total)}</p>
            <p className="label mt-1 text-mist">in concept prize pools this season</p>
            <ConceptNote className="mt-4">Tournament names, prize pools, dates and entries are fictional.</ConceptNote>
          </Reveal>
        </div>

        <Reveal className="mt-9 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="radiogroup" aria-label="Filter tournaments by title" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 no-scrollbar">
            <button type="button" role="radio" aria-checked={gameId === 'all'} onClick={() => setGameId('all')} className="chip flex-none">
              All titles
            </button>
            {GAMES.map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={gameId === g.id} onClick={() => setGameId(g.id)} className="chip flex-none">
                {g.title}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto no-scrollbar">
            <Segmented
              label="Filter tournaments by status"
              size="sm"
              value={show}
              onChange={setShow}
              options={[
                { value: 'all', label: 'All' },
                { value: 'open', label: 'Open' },
                { value: 'live', label: 'In progress' },
                { value: 'completed', label: 'Completed' },
              ]}
            />
          </div>
        </Reveal>

        <p className="label mt-5 text-mist" aria-live="polite">
          <span className="text-bone" data-testid="tournament-count">
            {rows.length}
          </span>{' '}
          of {TOURNAMENTS.length} tournaments
        </p>

        {rows.length === 0 ? (
          <div className="mt-4 bg-panel px-6 py-14 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Icon name="trophy" className="mx-auto h-7 w-7 text-dim" />
            <p className="title mt-3 text-2xl">Nothing matches those filters.</p>
            <button
              type="button"
              onClick={() => {
                setGameId('all');
                setShow('all');
              }}
              className="btn btn-line btn-sm mt-5"
            >
              Show every tournament
            </button>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-2.5" data-testid="tournaments">
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map(({ t, status, entered }) => {
                const g = game(t.game);
                const extra = entered ? 1 : 0;
                return (
                  <motion.li key={t.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35, ease: SNAP }}>
                    <article className="cut group relative isolate overflow-hidden bg-panel transition-colors duration-300 hover:bg-panel-2 [--c:16px]" data-testid="tournament" data-tournament={t.id} data-status={status}>
                      {/* the game's art slides in behind the row on hover */}
                      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[55%] opacity-0 transition-opacity duration-500 group-hover:opacity-50 [mask-image:linear-gradient(to_left,#000,transparent)]" aria-hidden>
                        <Picture src={g.wide} alt="" sizes="700px" className="h-full w-full object-cover" />
                      </div>
                      <span className="absolute inset-y-0 left-0 w-1 origin-bottom scale-y-0 transition-transform duration-400 ease-[var(--ease-snap)] group-hover:scale-y-100" style={{ background: ACCENT[g.accent] }} aria-hidden />
                      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[auto_minmax(0,1.5fr)_auto_minmax(0,0.8fr)_auto] md:gap-x-6 md:p-5">
                        <p className="grid w-16 place-items-center bg-void py-2 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
                          <span className="label text-mist">{monthShort(t.start)}</span>
                          <span className="figure text-3xl">{dayOfMonth(t.start)}</span>
                        </p>
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2">
                            <span className={`tag ${STATUS_TAG[status]}`}>{STATUS_LABEL[status]}</span>
                            <span className="label" style={{ color: ACCENT_TEXT[g.accent] }}>
                              {g.title}
                            </span>
                            {entered && <span className="tag tag-solid">Entered</span>}
                          </p>
                          <h3 className="title mt-1.5 truncate text-[clamp(1.25rem,2.6vw,1.9rem)]">
                            <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className="min-h-6 max-w-full truncate text-left align-middle after:absolute after:inset-0">
                              {t.name}
                            </button>
                          </h3>
                          <p className="label mt-1 text-mist">
                            {t.tier} · {t.region} · {status === 'completed' ? `ended ${fromNow(t.end)}` : status === 'live' ? 'underway' : `starts ${fromNow(t.start)}`}
                          </p>
                        </div>
                        <p className="max-md:col-start-2">
                          <span className="figure block text-[clamp(1.6rem,3vw,2.4rem)]">{money(t.prize)}</span>
                          <span className="label text-mist">prize pool</span>
                        </p>
                        <div className="max-md:col-span-2">
                          <p className="label flex items-center justify-between text-mist">
                            <span>Teams</span>
                            <span className="text-bone">
                              {t.entered + extra}/{t.capacity}
                            </span>
                          </p>
                          <div className="mt-1.5">
                            <Meter value={(t.entered + extra) / t.capacity} color={ACCENT[g.accent]} label={`${t.name}: places filled`} />
                          </div>
                        </div>
                        <span className="label flex items-center gap-2 text-acid max-md:col-span-2" aria-hidden>
                          Details <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </div>
                    </article>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  );
}
