// Tournaments in the hub: what you have entered, what is open, and what is running or finished.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STATUS_TAG, useOverlay } from '../../components/esports/Overlays';
import { Icon } from '../../components/ui/Icon';
import { ConceptNote, Meter, SNAP } from '../../components/ui/kit';
import { ACCENT, ACCENT_TEXT, GAMES, game, type GameId } from '../../data/games';
import { team } from '../../data/teams';
import { STATUS_LABEL, TOURNAMENTS, canRegister, championOf, statusOf, type Tournament } from '../../data/tournaments';
import { dateFriendly, fromNow, money } from '../../lib/format';
import { isEntered, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Panel } from '../parts';

function Row({ t }: { t: Tournament }) {
  const { state, dispatch } = useDemo();
  const { open } = useOverlay();
  const toast = useToast();
  const g = game(t.game);
  const entered = isEntered(state, t.id);
  const extra = entered ? 1 : 0;
  const status = statusOf(t, extra);
  const champion = championOf(t.id);
  return (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease: SNAP }} className="relative grid grid-cols-1 gap-3 bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_auto] md:items-center" data-testid="event" data-tournament={t.id} data-status={status} data-entered={entered}>
      <span className="absolute inset-y-0 left-0 w-0.5" style={{ background: ACCENT[g.accent] }} aria-hidden />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className={`tag ${STATUS_TAG[status]}`}>{STATUS_LABEL[status]}</span>
          <span className="label" style={{ color: ACCENT_TEXT[g.accent] }}>
            {g.title}
          </span>
        </p>
        <p className="title mt-1.5 truncate text-xl">{t.name}</p>
        <p className="label mt-1 text-mist">
          {money(t.prize)} · {t.tier} · {status === 'completed' ? (champion ? `won by ${team(champion).name}` : 'finished') : status === 'live' ? 'underway' : `${dateFriendly(t.start)}, ${fromNow(t.start)}`}
        </p>
      </div>
      <div>
        <p className="label flex justify-between text-mist">
          <span>Places</span>
          <span className="text-bone">
            {t.entered + extra}/{t.capacity}
          </span>
        </p>
        <div className="mt-1.5">
          <Meter value={(t.entered + extra) / t.capacity} color={ACCENT[g.accent]} label={`${t.name}: places filled`} />
        </div>
      </div>
      <div className="flex flex-wrap gap-3 pl-1 md:justify-end">
        {entered && t.phase === 'registration' ? (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'tournament/leave', id: t.id });
              toast('Entry withdrawn', 'info');
            }}
            className="btn btn-line btn-sm"
            data-testid="leave"
          >
            Withdraw
          </button>
        ) : !entered && canRegister(t, 0) ? (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'tournament/enter', id: t.id });
              toast(`Entered ${t.name} — simulated`);
            }}
            className="btn btn-acid btn-sm"
            data-testid="enter"
          >
            Enter
          </button>
        ) : null}
        <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className="btn btn-ghost btn-sm" data-testid="details" aria-label={`Details: ${t.name}`}>
          Details <Icon name="arrowRight" className="go h-4 w-4" />
        </button>
      </div>
    </motion.li>
  );
}

export function Events() {
  const { state } = useDemo();
  const [gameId, setGameId] = useState<GameId | 'all'>('all');
  const match = (t: Tournament) => gameId === 'all' || t.game === gameId;
  const mine = TOURNAMENTS.filter((t) => isEntered(state, t.id) && match(t));
  const open = TOURNAMENTS.filter((t) => !isEntered(state, t.id) && canRegister(t, 0) && match(t));
  const rest = TOURNAMENTS.filter((t) => !isEntered(state, t.id) && !canRegister(t, 0) && match(t));
  const groups: [string, string, Tournament[], string][] = [
    ['Your entries', 'mine', mine, 'You have not entered anything yet. Pick one from the list below.'],
    ['Open for registration', 'open', open, 'No open registrations for this title right now.'],
    ['In progress, drawn and completed', 'rest', rest, 'Nothing else to show for this title.'],
  ];

  return (
    <div className="grid grid-cols-1 gap-5">
      <div role="radiogroup" aria-label="Filter by title" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 no-scrollbar">
        <button type="button" role="radio" aria-checked={gameId === 'all'} onClick={() => setGameId('all')} className="chip flex-none">
          All titles
        </button>
        {GAMES.map((g) => (
          <button key={g.id} type="button" role="radio" aria-checked={gameId === g.id} onClick={() => setGameId(g.id)} className="chip flex-none">
            {g.title}
          </button>
        ))}
      </div>
      {groups.map(([title, id, list, empty]) => (
        <Panel key={id} title={`${title} · ${list.length}`} testid={`events-${id}`}>
          {list.length === 0 ? (
            <p className="bg-abyss px-4 py-7 text-center text-sm text-mist shadow-[inset_0_0_0_1px_var(--color-line)]">{empty}</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              <AnimatePresence initial={false} mode="popLayout">
                {list.map((t) => (
                  <Row key={t.id} t={t} />
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Panel>
      ))}
      <ConceptNote>Entering or withdrawing is a simulation kept in this browser. There are no organisers, fees or prizes.</ConceptNote>
    </div>
  );
}
