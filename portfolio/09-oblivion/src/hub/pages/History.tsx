// Match history: filter by title, result and mode, sort, and open any match for its details.
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../../components/ui/Icon';
import { ConceptNote, SNAP, Segmented } from '../../components/ui/kit';
import { ACCENT, GAMES, game, type GameId } from '../../data/games';
import { MODES, MY_MATCHES, summarise, type Mode, type MyMatch } from '../../data/me';
import { dateFriendly, pct } from '../../lib/format';
import { Tile } from '../parts';

type Result = 'all' | 'win' | 'loss';
type Order = 'newest' | 'oldest' | 'rating';
const PAGE = 12;

function Row({ m, open, onToggle }: { m: MyMatch; open: boolean; onToggle: () => void }) {
  const g = game(m.game);
  return (
    <li className="bg-abyss shadow-[inset_0_0_0_1px_var(--color-line)]" data-testid="history-row" data-match={m.id} data-win={m.win} data-game={m.game} data-mode={m.mode}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-panel-2 sm:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,0.8fr)_auto_5rem_auto] sm:px-4">
        <span className={`label grid h-9 w-9 flex-none place-items-center ${m.win ? 'bg-acid text-void' : 'bg-white/8 text-mist'}`}>
          {m.win ? 'W' : 'L'}
          <span className="sr-only">{m.win ? 'in' : 'oss'}</span>
        </span>
        <span className="min-w-0">
          <span className="title block truncate text-lg">{m.map}</span>
          <span className="label flex items-center gap-1.5 truncate text-mist">
            <span className="h-2 w-2 flex-none" style={{ background: ACCENT[g.accent] }} aria-hidden /> {g.title}
          </span>
        </span>
        <span className="label truncate text-mist max-sm:hidden">
          {m.mode} · {dateFriendly(m.date)}
        </span>
        <span className="figure text-2xl">
          {m.us}
          <span className="px-0.5 text-dim">:</span>
          {m.them}
        </span>
        <span className="nums text-right text-sm max-sm:hidden">
          <span className="font-semibold">{m.rating.toFixed(2)}</span>
          <span className="label block text-mist">rating</span>
        </span>
        <Icon name="chevronDown" className={`h-4 w-4 flex-none text-mist transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: SNAP }} className="overflow-hidden">
            <dl className="grid grid-cols-2 gap-2 border-t border-line p-3 sm:grid-cols-4 sm:p-4" data-testid="history-detail">
              {[
                ['Kills / deaths / assists', `${m.k} / ${m.d} / ${m.a}`],
                ['Opponent', m.versus],
                ['Length', `${m.minutes} min`],
                ['Ranking points', m.points === 0 ? 'Unranked' : `${m.points > 0 ? '+' : '−'}${Math.abs(m.points)}`],
              ].map(([k, v]) => (
                <div key={k} className="bg-void/70 p-3">
                  <dt className="label text-mist">{k}</dt>
                  <dd className="title mt-1 text-lg">{v}</dd>
                </div>
              ))}
              <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-4">
                <span className="label text-mist">
                  {m.mode} · {dateFriendly(m.date)} · {g.format}
                </span>
                {m.mvp && <span className="tag tag-gold">Match MVP</span>}
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function History() {
  const [gameId, setGameId] = useState<GameId | 'all'>('all');
  const [result, setResult] = useState<Result>('all');
  const [mode, setMode] = useState<Mode | 'all'>('all');
  const [order, setOrder] = useState<Order>('newest');
  const [openId, setOpenId] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const rows = useMemo(() => {
    const list = MY_MATCHES.filter((m) => (gameId === 'all' || m.game === gameId) && (result === 'all' || m.win === (result === 'win')) && (mode === 'all' || m.mode === mode));
    if (order === 'oldest') return [...list].reverse();
    if (order === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [gameId, result, mode, order]);
  const s = summarise(rows);
  const filtered = gameId !== 'all' || result !== 'all' || mode !== 'all';
  const reset = () => {
    setGameId('all');
    setResult('all');
    setMode('all');
  };

  return (
    <div className="grid grid-cols-1 gap-5" data-testid="history" data-count={rows.length}>
      <div className="cut grid grid-cols-1 gap-3 bg-panel p-4 [--c:16px] sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select aria-label="Filter by title" className="field" value={gameId} onChange={(e) => { setGameId(e.target.value as GameId | 'all'); setShown(PAGE); }} data-testid="f-game">
            <option value="all">All titles</option>
            {GAMES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
          <select aria-label="Filter by mode" className="field" value={mode} onChange={(e) => { setMode(e.target.value as Mode | 'all'); setShown(PAGE); }} data-testid="f-mode">
            <option value="all">All modes</option>
            {MODES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          <select aria-label="Sort matches" className="field" value={order} onChange={(e) => setOrder(e.target.value as Order)} data-testid="f-order">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="rating">Best rating first</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Filter by result"
            size="sm"
            value={result}
            onChange={(v) => {
              setResult(v);
              setShown(PAGE);
            }}
            options={[
              { value: 'all', label: 'All results' },
              { value: 'win', label: 'Wins' },
              { value: 'loss', label: 'Losses' },
            ]}
          />
          <button type="button" onClick={reset} disabled={!filtered} className="btn btn-ghost btn-sm">
            <Icon name="x" className="h-4 w-4" /> Clear filters
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4" aria-live="polite">
        <Tile k="Matches shown" v={<span data-testid="h-count">{s.matches}</span>} sub={`of ${MY_MATCHES.length} this season`} accent="var(--color-volt)" />
        <Tile k="Record" v={<span data-testid="h-record">{`${s.wins}–${s.losses}`}</span>} sub={s.matches ? `${pct(s.winRate, 0)} wins` : '—'} accent="var(--color-acid)" />
        <Tile k="K/D ratio" v={<span data-testid="h-kd">{s.matches ? s.kd.toFixed(2) : '—'}</span>} />
        <Tile k="Avg rating" v={<span data-testid="h-rating">{s.matches ? s.rating.toFixed(2) : '—'}</span>} accent="var(--color-rage)" />
      </dl>

      {rows.length === 0 ? (
        <div className="bg-panel px-6 py-14 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
          <Icon name="swords" className="mx-auto h-7 w-7 text-dim" />
          <p className="title mt-3 text-2xl">No matches fit those filters.</p>
          <button type="button" onClick={reset} className="btn btn-line btn-sm mt-5">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-1.5">
            {rows.slice(0, shown).map((m) => (
              <Row key={m.id} m={m} open={openId === m.id} onToggle={() => setOpenId((id) => (id === m.id ? null : m.id))} />
            ))}
          </ul>
          {rows.length > shown && (
            <div className="flex justify-center">
              <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn btn-line btn-sm" data-testid="h-more">
                Show {Math.min(PAGE, rows.length - shown)} more
              </button>
            </div>
          )}
        </>
      )}
      <ConceptNote>A generated season of forty-eight matches. None of them was played.</ConceptNote>
    </div>
  );
}
