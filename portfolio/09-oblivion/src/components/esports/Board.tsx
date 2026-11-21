// The player leaderboard: filter by title, team and role, search, and sort by any column. Rows re-order with
// a layout animation. Used on the website (with a podium) and in the hub (with the visitor's own row).
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GAMES, game, type GameId } from '../../data/games';
import { MY_MATCHES, MY_POINTS, summarise } from '../../data/me';
import { PLAYERS, ROLES, board, type Player, type Role, type SortKey } from '../../data/players';
import { TEAMS, team } from '../../data/teams';
import { number, pct } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { Icon } from '../ui/Icon';
import { ConceptNote, SNAP } from '../ui/kit';
import { AVATAR_TINTS, Avatar, Crest } from './Crest';
import { useOverlay } from './Overlays';

const COLUMNS: { key: SortKey; label: string; short: string; className: string }[] = [
  { key: 'rank', label: 'Rank', short: '#', className: '' },
  { key: 'points', label: 'Points', short: 'Pts', className: 'justify-end' },
  { key: 'winRate', label: 'Win rate', short: 'Win %', className: 'justify-end @max-xl:hidden' },
  { key: 'kd', label: 'K/D', short: 'K/D', className: 'justify-end @max-4xl:hidden' },
  { key: 'matches', label: 'Matches', short: 'Played', className: 'justify-end @max-6xl:hidden' },
];
// columns follow the width of the table's container, not the window, so it fits both the website and the hub
const GRID = 'grid grid-cols-[2.5rem_minmax(0,1fr)_4rem] @xl:grid-cols-[3.75rem_minmax(0,1fr)_5.5rem_7.5rem] @4xl:grid-cols-[4rem_minmax(0,1.5fr)_minmax(0,0.9fr)_6rem_8.5rem_5rem] @6xl:grid-cols-[4.5rem_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_6.5rem_9rem_5rem_6rem_7rem] items-center gap-x-2.5 @xl:gap-x-3';

function Delta({ n }: { n: number }) {
  if (n === 0) return <span className="label text-dim">–</span>;
  return (
    <span className={`label flex items-center gap-0.5 ${n > 0 ? 'text-acid' : 'text-rage-hi'}`}>
      <Icon name={n > 0 ? 'arrowUp' : 'arrowDown'} className="h-3 w-3" strokeWidth={2.4} />
      {Math.abs(n)}
      <span className="sr-only">{n > 0 ? ' places up this week' : ' places down this week'}</span>
    </span>
  );
}

function Podium({ rows }: { rows: Player[] }) {
  const { open } = useOverlay();
  // second, first, third: the classic podium order on wide screens
  const order = rows.length === 3 ? [rows[1], rows[0], rows[2]] : rows;
  return (
    <ol className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3" data-testid="podium">
      <AnimatePresence mode="popLayout" initial={false}>
        {order.map((p) => {
          const place = rows.indexOf(p) + 1;
          const t = team(p.teamId);
          return (
            <motion.li key={p.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.45, ease: SNAP }} className={place === 1 ? 'sm:order-none max-sm:order-first' : ''} data-place={place}>
              <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className={`cut group relative block w-full overflow-hidden bg-panel text-left transition-colors hover:bg-panel-2 ${place === 1 ? '[--edge:var(--color-gold)]' : '[--edge:var(--color-line-2)]'}`} aria-label={`${p.handle}, place ${place}: open profile`}>
                <span className="pointer-events-none absolute -right-6 -top-10 h-44 w-44 opacity-40" style={{ background: `radial-gradient(closest-side, ${t.color}, transparent)` }} aria-hidden />
                <span className={`relative flex items-center gap-4 p-4 ${place === 1 ? 'sm:flex-col sm:items-start sm:p-6' : 'sm:p-5'}`}>
                  <span className="relative flex-none">
                    <Avatar handle={p.handle} color={t.color} className={place === 1 ? 'h-20 w-20 sm:h-28 sm:w-28' : 'h-20 w-20'} />
                    <span className={`figure absolute -left-2 -top-2 grid h-9 w-9 place-items-center text-xl text-void ${place === 1 ? 'bg-gold' : place === 2 ? 'bg-bone' : 'bg-[#d08a5b]'}`}>{place}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="label flex items-center gap-2 text-mist">
                      <Crest id={t.id} className="h-5 w-5" plain /> {t.name}
                    </span>
                    <span className={`display block truncate ${place === 1 ? 'text-[clamp(2.4rem,5vw,3.6rem)]' : 'text-[2.2rem]'}`}>{p.handle}</span>
                    <span className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="figure text-2xl text-acid">{number(p.points)}</span>
                      <span className="label text-mist">pts · {pct(p.winRate, 0)} wins</span>
                    </span>
                  </span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

export function Board({ variant = 'site', limit = 12 }: { variant?: 'site' | 'hub'; limit?: number }) {
  const { state } = useDemo();
  const { open } = useOverlay();
  const [gameId, setGameId] = useState<GameId | 'all'>('all');
  const [teamId, setTeamId] = useState<string>('all');
  const [role, setRole] = useState<Role | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('rank');
  const [asc, setAsc] = useState(false);
  const [more, setMore] = useState(false);

  const rows = useMemo(() => board({ game: gameId, team: teamId, role, query }, sort, asc), [gameId, teamId, role, query, sort, asc]);
  const filtered = gameId !== 'all' || teamId !== 'all' || role !== 'all' || query !== '';
  const shown = more || variant === 'hub' ? rows : rows.slice(0, limit);
  const reset = () => {
    setGameId('all');
    setTeamId('all');
    setRole('all');
    setQuery('');
  };
  const pick = (key: SortKey) => {
    if (key === sort) setAsc((v) => !v);
    else {
      setSort(key);
      setAsc(false);
    }
  };
  const me = summarise(MY_MATCHES);
  const head = (c: (typeof COLUMNS)[number]) => {
    const on = sort === c.key;
    // rank reads low-to-high by default; every other column best-first
    const direction = on ? (c.key === 'rank' ? (asc ? 'descending' : 'ascending') : asc ? 'ascending' : 'descending') : 'none';
    return (
      <div key={c.key} role="columnheader" aria-sort={direction} className={`flex ${c.className}`}>
        <button type="button" onClick={() => pick(c.key)} className={`label -mx-1 inline-flex min-h-9 items-center gap-1 px-1 transition-colors ${on ? 'text-acid' : 'text-mist hover:text-bone'}`} data-sort={c.key}>
          <span className="@xl:hidden">{c.short}</span>
          <span className="@max-xl:hidden">{c.label}</span>
          <Icon name={on ? (direction === 'ascending' ? 'arrowUp' : 'arrowDown') : 'sort'} className="h-3 w-3" strokeWidth={2.2} />
        </button>
      </div>
    );
  };

  return (
    <div data-testid="board" data-sort={sort} data-asc={asc} data-count={rows.length}>
      {/* filters */}
      <div className="flex flex-col gap-3">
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
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <label className="relative col-span-2 block lg:col-span-1">
            <span className="sr-only">Search players</span>
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a callsign" className="field !pl-10" autoComplete="off" data-testid="board-search" />
          </label>
          <select aria-label="Filter by team" className="field" value={teamId} onChange={(e) => setTeamId(e.target.value)} data-testid="board-team">
            <option value="all">All teams</option>
            {TEAMS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select aria-label="Filter by role" className="field" value={role} onChange={(e) => setRole(e.target.value as Role | 'all')} data-testid="board-role">
            <option value="all">All roles</option>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}
              </option>
            ))}
          </select>
          <button type="button" onClick={reset} disabled={!filtered} className="btn btn-ghost btn-sm col-span-2 justify-self-start lg:col-span-1 lg:self-center">
            <Icon name="x" className="h-4 w-4" /> Clear
          </button>
        </div>
      </div>

      <p className="label mt-5 text-mist" aria-live="polite">
        <span className="text-bone" data-testid="board-count">
          {rows.length}
        </span>{' '}
        of {PLAYERS.length} players · sorted by {COLUMNS.find((c) => c.key === sort)!.label.toLowerCase()}
      </p>

      {variant === 'site' && rows.length >= 3 && (
        <div className="mt-4">
          <Podium rows={rows.slice(0, 3)} />
        </div>
      )}

      {rows.length === 0 ? (
        <div className="mt-4 bg-panel px-6 py-14 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
          <Icon name="search" className="mx-auto h-7 w-7 text-dim" />
          <p className="title mt-3 text-2xl">No players match.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mist">Try another title, team or role, or clear the filters to see the whole ladder.</p>
          <button type="button" onClick={reset} className="btn btn-line btn-sm mt-5">
            Clear filters
          </button>
        </div>
      ) : (
        <div role="table" aria-label="Player leaderboard" className="@container mt-4">
          <div role="row" className={`${GRID} border-b border-line-2 px-3 pb-1 sm:px-4`}>
            {head(COLUMNS[0])}
            <div role="columnheader" className="label text-mist">
              Player
            </div>
            <div role="columnheader" className="label text-mist @max-4xl:hidden">
              Title
            </div>
            <div role="columnheader" className="label text-mist @max-6xl:hidden">
              Role
            </div>
            {head(COLUMNS[1])}
            {head(COLUMNS[2])}
            {head(COLUMNS[3])}
            {head(COLUMNS[4])}
            <div role="columnheader" className="label text-right text-mist @max-6xl:hidden">
              Form
            </div>
          </div>
          <div role="rowgroup">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((p) => {
                const t = team(p.teamId);
                const g = game(p.game);
                return (
                  <motion.div key={p.id} role="row" layout initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ layout: { type: 'spring', stiffness: 380, damping: 36 }, duration: 0.25 }} className={`${GRID} group relative border-b border-line px-3 py-2.5 transition-colors hover:bg-panel sm:px-4`} data-testid="board-row" data-player={p.id} data-rank={p.rank}>
                    <div role="cell" className="flex items-center gap-2">
                      <span className={`figure text-2xl ${p.rank <= 3 ? 'text-gold' : 'text-bone'}`}>{String(p.rank).padStart(2, '0')}</span>
                      <span className="@max-xl:hidden">
                        <Delta n={p.delta} />
                      </span>
                    </div>
                    <div role="cell" className="flex min-w-0 items-center gap-2.5 @xl:gap-3">
                      <Avatar handle={p.handle} color={t.color} className="h-9 w-9 @xl:h-10 @xl:w-10" />
                      <span className="min-w-0">
                        <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="title block max-w-full truncate text-left text-lg after:absolute after:inset-0 group-hover:text-acid">
                          {p.handle}
                        </button>
                        <span className="label flex items-center gap-1.5 text-mist">
                          <span className="h-2 w-2 flex-none" style={{ background: t.color }} aria-hidden />
                          <span className="truncate">{t.name}</span>
                        </span>
                      </span>
                    </div>
                    <div role="cell" className="label truncate text-mist @max-4xl:hidden">
                      {g.title}
                    </div>
                    <div role="cell" className="label truncate text-mist @max-6xl:hidden">
                      {p.role}
                    </div>
                    <div role="cell" className="text-right">
                      <span className="figure block text-xl">{number(p.points)}</span>
                      {/* narrow tables have no win-rate column, so it rides under the points */}
                      <span className="label block text-mist @xl:hidden">
                        {pct(p.winRate, 0)} <span className="sr-only">win rate</span>
                        <span aria-hidden>W</span>
                      </span>
                    </div>
                    <div role="cell" className="@max-xl:hidden">
                      <span className="nums block text-right text-sm font-semibold">{pct(p.winRate)}</span>
                      <span className="mt-1 block h-1 bg-white/8">
                        <span className="block h-full bg-volt" style={{ width: `${Math.min(100, ((p.winRate - 0.4) / 0.35) * 100)}%` }} />
                      </span>
                    </div>
                    <div role="cell" className="nums text-right text-sm font-semibold @max-4xl:hidden">
                      {p.kd.toFixed(2)}
                    </div>
                    <div role="cell" className="nums text-right text-sm text-mist @max-6xl:hidden">
                      {number(p.matches)}
                    </div>
                    <div role="cell" className="flex justify-end gap-1 @max-6xl:hidden" aria-label={`Recent form: ${p.form.map((w) => (w ? 'win' : 'loss')).join(', ')}`}>
                      {p.form.map((w, i) => (
                        <span key={i} className={`h-4 w-1.5 ${w ? 'bg-acid' : 'bg-white/15'}`} aria-hidden />
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          {variant === 'hub' && (
            <div role="row" className={`${GRID} mt-2 bg-volt-deep/70 px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--color-volt)] sm:px-4`} data-testid="board-me">
              <div role="cell" className="figure text-lg text-volt-hi">
                1,482
              </div>
              <div role="cell" className="flex min-w-0 items-center gap-3">
                <Avatar handle={state.profile.handle} color={AVATAR_TINTS[state.profile.tint]} className="h-10 w-10" />
                <span className="min-w-0">
                  <span className="title block truncate text-lg">{state.profile.handle}</span>
                  <span className="label text-volt-hi">You · {state.teamId ? `${team(state.teamId).name} (trial)` : 'Free agent'}</span>
                </span>
              </div>
              <div role="cell" className="label truncate text-mist @max-4xl:hidden">
                {game(state.profile.game).title}
              </div>
              <div role="cell" className="label truncate text-mist @max-6xl:hidden">
                {state.profile.role}
              </div>
              <div role="cell" className="text-right">
                <span className="figure block text-xl">{number(MY_POINTS)}</span>
                <span className="label block text-volt-hi @xl:hidden">
                  {pct(me.winRate, 0)} <span className="sr-only">win rate</span>
                  <span aria-hidden>W</span>
                </span>
              </div>
              <div role="cell" className="nums text-right text-sm font-semibold @max-xl:hidden">
                {pct(me.winRate)}
              </div>
              <div role="cell" className="nums text-right text-sm font-semibold @max-4xl:hidden">
                {me.kd.toFixed(2)}
              </div>
              <div role="cell" className="nums text-right text-sm text-mist @max-6xl:hidden">
                {me.matches}
              </div>
              <div role="cell" className="@max-6xl:hidden" />
            </div>
          )}
        </div>
      )}

      {variant === 'site' && rows.length > limit && (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={() => setMore((v) => !v)} className="btn btn-line btn-sm" aria-expanded={more} data-testid="board-more">
            {more ? 'Show the top twelve' : `Show all ${rows.length} players`}
          </button>
        </div>
      )}
      <ConceptNote className="mt-5">Fictional players and rankings. Statistics are generated for the demonstration.</ConceptNote>
    </div>
  );
}
