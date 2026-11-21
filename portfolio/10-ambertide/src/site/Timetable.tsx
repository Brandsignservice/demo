// The timetable: one day at a time, four stages against the clock. Tap the heart to build a weekend.
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Heading, Note, OUT, Reveal, Wave } from '../components/ui/kit';
import { CLOSE, DAYS, OPEN, SETS, STAGES, artist, clock, issues, setsOn, span, stage, type DayId, type Slot } from '../data/festival';
import { dateShort } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { useArtist, useSave } from './Artist';

const HOURS = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60);
const pct = (m: number) => `${((m - OPEN) / (CLOSE - OPEN)) * 100}%`;

function Heart({ s, saved, className = '' }: { s: Slot; saved: boolean; className?: string }) {
  const save = useSave();
  const a = artist(s.artistId)!;
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? `Remove ${a.name} from my weekend` : `Add ${a.name} to my weekend`} onClick={() => save(s.id, a.name)} className={`grid h-9 w-9 flex-none place-items-center rounded-full border-2 border-ink transition-transform hover:scale-110 active:scale-90 ${saved ? 'bg-tomato text-ink' : 'bg-card text-ink'} ${className}`} data-testid="save">
      <Icon name="heart" filled={saved} className="h-4 w-4" />
    </button>
  );
}

export function Timetable() {
  const { state } = useDemo();
  const open = useArtist();
  const reduce = useReducedMotion();
  const [dayId, setDayId] = useState<DayId>('fri');
  const d = DAYS.find((x) => x.id === dayId)!;
  const sets = setsOn(dayId);
  const mine = state.saved.length;
  const problems = issues(state.saved);
  const clashes = problems.filter((p) => p.kind === 'clash').length;

  return (
    <section id="timetable" className="on-dark relative bg-night text-paper" aria-labelledby="timetable-title">
      <Wave fill="var(--color-night)" className="absolute inset-x-0 top-0 -translate-y-[98%]" />
      <div className="wrap py-[clamp(4rem,8vw,7rem)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <Heading id="timetable-title" kicker="The timetable">
              Who, where, <span className="text-sun">when.</span>
            </Heading>
          </Reveal>
          <Reveal delay={0.1} className="w-full sm:w-auto">
            <div role="tablist" aria-label="Festival day" className="flex w-full gap-2 sm:w-auto">
              {DAYS.map((x) => (
                <button key={x.id} type="button" role="tab" id={`day-tab-${x.id}`} aria-selected={x.id === dayId} aria-controls="timetable-panel" onClick={() => setDayId(x.id)} className={`min-w-0 flex-1 rounded-2xl border-2 px-3 py-2 text-left transition-colors sm:flex-none sm:px-4 ${x.id === dayId ? 'border-sun bg-sun text-ink' : 'border-paper/40 hover:border-paper'}`} data-testid="day-tab">
                  <span className="title block text-xl leading-none">
                    <span className="xs:hidden">{x.short}</span>
                    <span className="max-xs:hidden">{x.name}</span>
                  </span>
                  <span className="label mt-1 block opacity-80">{dateShort(x.date).split(' ').slice(1).join(' ')}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
        <p className="mt-5 text-lg text-paper/80">{d.theme}</p>

        <div id="timetable-panel" role="tabpanel" aria-labelledby={`day-tab-${dayId}`} data-testid="timetable" data-day={dayId}>
          {/* wide screens: stages against the clock */}
          <div className="mt-8 hidden md:block">
            <div className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-x-4">
              <div />
              <div className="relative h-7" aria-hidden>
                {HOURS.map((h) => (
                  <span key={h} className="label nums absolute -translate-x-1/2 text-paper/70" style={{ left: pct(h) }}>
                    {clock(h)}
                  </span>
                ))}
              </div>
              {STAGES.map((st, row) => (
                <div key={st.id} className="contents">
                  <div className="flex items-center gap-2.5 border-t border-paper/15 py-3">
                    <span className="h-3.5 w-3.5 flex-none rounded-full ring-2 ring-paper" style={{ background: st.color }} aria-hidden />
                    <span className="title text-lg leading-tight">{st.name}</span>
                  </div>
                  <div className="relative h-[6.2rem] border-t border-paper/15">
                    {HOURS.map((h) => (
                      <span key={h} className="absolute inset-y-0 w-px bg-paper/10" style={{ left: pct(h) }} aria-hidden />
                    ))}
                    {sets
                      .filter((s) => s.stage === st.id)
                      .map((s, i) => {
                        const a = artist(s.artistId)!;
                        const saved = state.saved.includes(s.id);
                        return (
                          <motion.div key={s.id} initial={reduce ? false : { opacity: 0, scaleX: 0.4 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 0.45, ease: OUT, delay: row * 0.05 + i * 0.06 }} className={`absolute inset-y-2 origin-left overflow-hidden rounded-xl border-2 border-ink p-2 ${saved ? 'shadow-[0_0_0_3px_var(--color-paper)]' : ''}`} style={{ left: pct(s.start), width: `calc(${pct(s.end)} - ${pct(s.start)})`, background: st.color, color: st.on }} data-testid="set" data-set={s.id} data-saved={saved}>
                            <button type="button" onClick={() => open(a.id)} className="block h-full w-full text-left" aria-label={`${a.name}, ${span(s)}, ${st.name}. Open details`}>
                              <span className="nums block whitespace-nowrap pr-7 text-[0.75rem] font-bold leading-none">{span(s)}</span>
                              <span className="title mt-1.5 line-clamp-2 text-[0.98rem] leading-[1.08]">{a.name}</span>
                            </button>
                            <Heart s={s} saved={saved} className="absolute right-1 top-1 !h-7 !w-7" />
                          </motion.div>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* small screens: the day in running order */}
          <ol className="mt-7 grid grid-cols-1 gap-2 md:hidden">
            {sets.map((s) => {
              const a = artist(s.artistId)!;
              const st = stage(s.stage);
              const saved = state.saved.includes(s.id);
              return (
                <li key={s.id} className="flex items-center gap-3 rounded-2xl border-2 border-ink p-2.5" style={{ background: st.color, color: st.on }} data-testid="set" data-set={s.id} data-saved={saved}>
                  <span className="nums title w-[3.1rem] flex-none text-lg leading-none">{clock(s.start)}</span>
                  <button type="button" onClick={() => open(a.id)} className="min-w-0 flex-1 text-left" aria-label={`${a.name}, ${span(s)}, ${st.name}. Open details`}>
                    <span className="title block truncate text-xl leading-tight">{a.name}</span>
                    <span className="block truncate text-sm font-semibold">
                      {st.name} · until {clock(s.end)}
                    </span>
                  </button>
                  <Heart s={s} saved={saved} />
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-5 rounded-3xl border-2 border-paper/30 p-5">
          <p className="text-lg" aria-live="polite" data-testid="plan-summary">
            {mine === 0 ? (
              'Tap a heart to start your weekend. Clashes are worked out for you.'
            ) : (
              <>
                <strong className="title text-2xl text-sun">{mine}</strong> {mine === 1 ? 'set' : 'sets'} in your weekend
                {clashes > 0 ? (
                  <span className="text-pink">
                    {' '}
                    · {clashes} {clashes === 1 ? 'clash' : 'clashes'} to sort out
                  </span>
                ) : (
                  ' · no clashes'
                )}
              </>
            )}
          </p>
          <Link to="/weekend" className="btn btn-sun">
            Open my weekend <Icon name="arrowRight" className="go h-5 w-5" />
          </Link>
        </div>
        <Note dark className="mt-6">
          {SETS.length} invented sets across three days. Times are part of the demonstration and your plan is kept only in this browser.
        </Note>
      </div>
      <Wave fill="var(--color-night)" flip className="absolute inset-x-0 bottom-0 translate-y-[98%]" />
    </section>
  );
}
