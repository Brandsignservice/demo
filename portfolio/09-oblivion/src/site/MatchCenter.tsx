// Section D: the match center. A scripted simulation plays on the main board; the schedule beside it lists
// what is coming up and what has finished. Every match opens a detail view. Nothing here is live.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crest } from '../components/esports/Crest';
import { MatchRow } from '../components/esports/Overlays';
import { SimBoard } from '../components/esports/Sim';
import { ConceptNote, SNAP, Segmented } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { game } from '../data/games';
import { team } from '../data/teams';
import { RESULT_MATCHES, SIM_MATCHES, UPCOMING_MATCHES, tournament } from '../data/tournaments';
import { Reveal, SectionHead } from './parts';

type Tab = 'upcoming' | 'results';

export function MatchCenter() {
  const [current, setCurrent] = useState(SIM_MATCHES[0]?.id ?? '');
  const [tab, setTab] = useState<Tab>('upcoming');
  const m = SIM_MATCHES.find((x) => x.id === current) ?? SIM_MATCHES[0];
  const list = tab === 'upcoming' ? UPCOMING_MATCHES : RESULT_MATCHES;

  return (
    <section id="matches" className="relative isolate overflow-clip bg-void py-[clamp(5rem,10vw,9rem)]" aria-labelledby="matches-title">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <Picture src="/images/env-beams" alt="" sizes="100vw" className="h-full w-full object-cover opacity-[0.16] [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_60%,transparent)]" />
        <div className="glow-volt absolute left-[15%] top-[20%] h-[60%] w-[70%] opacity-30" />
      </div>
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <SectionHead className="lg:col-span-8" id="matches-title" n="04" name="Match center · simulated" lines={['Every round.', 'Every swing.']} accent={1} />
          <Reveal className="lg:col-span-4" delay={0.2}>
            <ConceptNote>These matches are scripted simulations that replay on a timer. They are not live, and no real competition is shown.</ConceptNote>
          </Reveal>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 xl:grid-cols-12">
          <Reveal className="xl:col-span-8" y={36}>
            {/* which simulation is on the board */}
            <div role="tablist" aria-label="Simulated matches" className="mb-3 flex gap-2 overflow-x-auto no-scrollbar">
              {SIM_MATCHES.map((x) => {
                const on = x.id === m?.id;
                return (
                  <button key={x.id} type="button" role="tab" aria-selected={on} onClick={() => setCurrent(x.id)} className={`notch flex flex-none items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${on ? 'bg-volt text-white' : 'bg-panel text-mist hover:text-bone'}`} data-testid="sim-tab" data-match={x.id}>
                    <span className="flex -space-x-2">
                      <Crest id={x.a!} className="h-8 w-8" />
                      <Crest id={x.b!} className="h-8 w-8" />
                    </span>
                    <span>
                      <span className="title block text-base leading-tight">
                        {team(x.a!).tag} vs {team(x.b!).tag}
                      </span>
                      <span className={`label ${on ? 'text-white' : 'text-dim'}`}>{game(x.game).title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {m && (
                <motion.div key={m.id} role="tabpanel" initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: SNAP }}>
                  <SimBoard m={m} />
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>

          <Reveal className="xl:col-span-4" delay={0.1} y={36}>
            <div className="cut h-full bg-panel p-5 [--c:20px] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="title text-2xl">Schedule</h3>
                <Segmented
                  label="Schedule"
                  size="sm"
                  value={tab}
                  onChange={setTab}
                  options={[
                    { value: 'upcoming', label: `Upcoming · ${UPCOMING_MATCHES.length}` },
                    { value: 'results', label: `Results · ${RESULT_MATCHES.length}` },
                  ]}
                />
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-2" data-testid="schedule" data-tab={tab}>
                {list.slice(0, 6).map((x) => (
                  <li key={x.id}>
                    <p className="label mb-1 flex items-center justify-between text-dim">
                      <span className="truncate">{tournament(x.tournamentId)!.name}</span>
                      <span className="flex-none pl-2">{x.stage}</span>
                    </p>
                    <MatchRow m={x} />
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[0.8125rem] text-mist">{tab === 'upcoming' ? 'Fixtures with a side still to be decided fill in as the brackets resolve.' : 'Results are generated by the same simulation. Open one for the round-by-round.'}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
