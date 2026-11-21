// Detail views that can be opened from anywhere on the website or in the hub: a player, a team, a tournament
// (with its bracket), a match, or a game. They share one dialog and a small history, so you can step from
// a tournament into a match, into a player, and back again.
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ACCENT, ACCENT_TEXT, GAMES, game } from '../../data/games';
import { PLAYERS, player, roster } from '../../data/players';
import { TEAMS, team, winRate } from '../../data/teams';
import { MATCHES, STATUS_LABEL, TOURNAMENTS, canRegister, championOf, headToHead, match, matchesOf, statusOf, tournament, type Match, type TournamentStatus } from '../../data/tournaments';
import { compact, dateFriendly, dateLong, diffDays, fromNow, hash01, money, number, pct, time12 } from '../../lib/format';
import { TODAY } from '../../lib/clock';
import { scrollToId, useRouter } from '../../lib/router';
import { isEntered, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Icon } from '../ui/Icon';
import { ConceptNote, Dialog, Meter, SNAP, Segmented } from '../ui/kit';
import { Picture } from '../ui/Picture';
import { Avatar, Crest } from './Crest';
import { SimBoard } from './Sim';

export type Target = { kind: 'player' | 'team' | 'tournament' | 'match' | 'game'; id: string };
interface OverlayValue {
  open: (t: Target) => void;
  close: () => void;
}
const OverlayContext = createContext<OverlayValue | null>(null);
export function useOverlay() {
  const ctx = use(OverlayContext);
  if (!ctx) throw new Error('useOverlay must be used inside <OverlayProvider>');
  return ctx;
}

export const STATUS_TAG: Record<TournamentStatus, string> = { open: 'tag-acid', closing: 'tag-gold', full: 'tag-plain', live: 'tag-rage', completed: 'tag-plain' };

function Stat({ k, v, sub }: { k: string; v: ReactNode; sub?: string }) {
  return (
    <div className="bg-abyss p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <dt className="label text-mist">{k}</dt>
      <dd className="figure mt-1.5 text-[1.7rem]">{v}</dd>
      {sub && <p className="mt-0.5 text-xs text-mist">{sub}</p>}
    </div>
  );
}

/* ----------------------------------------------------------------- player */
function PlayerView({ id }: { id: string }) {
  const { open } = useOverlay();
  const p = player(id)!;
  const t = team(p.teamId);
  const g = game(p.game);
  const mates = roster(p.teamId).filter((x) => x.id !== p.id);
  // an invented rating curve for the season, stable for the player
  const curve = Array.from({ length: 16 }, (_, i) => p.rating + (hash01(`${p.id}:${i}`) - 0.5) * 0.34);
  const min = Math.min(...curve);
  const max = Math.max(...curve);
  const path = curve.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 15) * 300},${52 - ((v - min) / (max - min || 1)) * 44}`).join(' ');

  return (
    <div data-testid="player-view" data-player={p.id}>
      <div className="flex items-center gap-5">
        <div className="relative">
          <Avatar handle={p.handle} color={t.color} className="h-24 w-24 sm:h-28 sm:w-28" />
          <span className="figure absolute -bottom-2 -right-2 bg-acid px-2 py-0.5 text-lg text-void">#{p.rank}</span>
        </div>
        <div className="min-w-0">
          <p className="label text-mist">
            {p.role} · {p.region}
          </p>
          <h2 className="display truncate text-[clamp(2.6rem,8vw,4rem)]">{p.handle}</h2>
          <button type="button" onClick={() => open({ kind: 'team', id: t.id })} className="mt-1 inline-flex min-h-9 items-center gap-2 text-[0.9375rem] font-semibold hover:underline" style={{ color: t.ink }}>
            <Crest id={t.id} className="h-6 w-6" /> {t.name}
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat k="Season points" v={number(p.points)} />
        <Stat k="Win rate" v={pct(p.winRate)} />
        <Stat k="K/D ratio" v={p.kd.toFixed(2)} />
        <Stat k="Rating" v={p.rating.toFixed(2)} />
        <Stat k="Matches" v={number(p.matches)} />
        <Stat k="Hours" v={number(p.hours)} />
      </dl>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <p className="label text-mist">Rating this season</p>
          <svg viewBox="0 0 300 56" className="mt-3 h-16 w-full" preserveAspectRatio="none" role="img" aria-label={`Rating over the season, between ${min.toFixed(2)} and ${max.toFixed(2)}`}>
            <path d={`${path} L300,56 L0,56Z`} fill={t.color} opacity="0.14" />
            <path d={path} fill="none" stroke={t.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <p className="label text-mist">Recent form</p>
          <ul className="mt-3 flex gap-1.5" aria-label={`Last five results, newest first: ${p.form.map((w) => (w ? 'win' : 'loss')).join(', ')}`}>
            {p.form.map((w, i) => (
              <li key={i} className={`label grid h-9 w-9 place-items-center ${w ? 'bg-acid text-void' : 'bg-white/8 text-mist'}`} aria-hidden>
                {w ? 'W' : 'L'}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-mist">
            {p.streak > 0 ? `On a ${p.streak}-match win streak` : `${Math.abs(p.streak)} without a win`} · {p.delta > 0 ? `up ${p.delta}` : p.delta < 0 ? `down ${Math.abs(p.delta)}` : 'holding'} this week
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[0.9375rem]">
        <div>
          <dt className="label text-mist">Main title</dt>
          <dd className="mt-1">
            <button type="button" onClick={() => open({ kind: 'game', id: g.id })} className="font-semibold hover:underline" style={{ color: ACCENT_TEXT[g.accent] }}>
              {g.title}
            </button>
          </dd>
        </div>
        <div>
          <dt className="label text-mist">Known for</dt>
          <dd className="mt-1 font-semibold">{p.signature}</dd>
        </div>
      </dl>

      <p className="label mt-6 text-mist">Teammates</p>
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {mates.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => open({ kind: 'player', id: m.id })} className="flex w-full items-center gap-3 bg-abyss p-2.5 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
              <Avatar handle={m.handle} color={t.color} className="h-10 w-10" />
              <span className="min-w-0">
                <span className="title block truncate text-base">{m.handle}</span>
                <span className="label block text-mist">#{m.rank}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <ConceptNote className="mt-5">An invented player. The avatar is generated and every number comes from a seeded generator.</ConceptNote>
    </div>
  );
}

/* ------------------------------------------------------------------- team */
function TeamView({ id }: { id: string }) {
  const { state, dispatch } = useDemo();
  const { open } = useOverlay();
  const toast = useToast();
  const t = team(id);
  const following = state.following.includes(id);
  const next = MATCHES.filter((m) => m.status !== 'final' && (m.a === id || m.b === id)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  return (
    <div data-testid="team-view" data-team={t.id}>
      <div className="flex items-center gap-5">
        <Crest id={t.id} className="h-24 w-24 sm:h-28 sm:w-28" />
        <div className="min-w-0">
          <p className="label text-mist">
            {t.tag} · {t.region} · est. {t.founded}
          </p>
          <h2 className="display text-[clamp(2.6rem,8vw,4rem)]" style={{ color: t.ink }}>
            {t.name}
          </h2>
          <p className="text-[0.9375rem] italic text-mist">“{t.motto}”</p>
        </div>
      </div>
      <p className="mt-5 leading-relaxed text-mist">{t.about}</p>
      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat k="Record" v={`${t.record.w}–${t.record.l}`} />
        <Stat k="Win rate" v={pct(winRate(t), 0)} />
        <Stat k="Titles" v={t.titles} />
        <Stat k="Style" v={<span className="title block text-[0.95rem] leading-tight">{t.style}</span>} />
      </dl>
      <p className="label mt-6 text-mist">Roster</p>
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {roster(id).map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="flex w-full items-center gap-3 bg-abyss p-2.5 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
              <Avatar handle={p.handle} color={t.color} className="h-11 w-11" />
              <span className="min-w-0 flex-1">
                <span className="title block truncate text-lg">{p.handle}</span>
                <span className="label block text-mist">{p.role}</span>
              </span>
              <span className="figure text-lg text-mist">#{p.rank}</span>
            </button>
          </li>
        ))}
      </ul>
      {next.length > 0 && (
        <>
          <p className="label mt-6 text-mist">Next on the schedule</p>
          <ul className="mt-2 grid grid-cols-1 gap-2">
            {next.slice(0, 2).map((m) => (
              <li key={m.id}>
                <MatchRow m={m} />
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-4 pl-1">
        <button
          type="button"
          aria-pressed={following}
          onClick={() => {
            dispatch({ type: 'team/follow', id });
            toast(following ? `Unfollowed ${t.name}` : `Following ${t.name}`, following ? 'info' : 'ok');
          }}
          className={`btn btn-sm ${following ? 'btn-line' : 'btn-volt'}`}
          data-testid="follow"
        >
          <Icon name={following ? 'check' : 'plus'} className="h-4 w-4" /> {following ? 'Following' : 'Follow team'}
        </button>
        <p className="label text-mist">
          {t.games.map((x) => game(x).title).join(' · ')}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ match */
/** A compact row for one match, used in lists everywhere. */
export function MatchRow({ m }: { m: Match }) {
  const { open } = useOverlay();
  const a = m.a ? team(m.a) : null;
  const b = m.b ? team(m.b) : null;
  const side = (t: typeof a, slot: 0 | 1, won: boolean) => (
    <span className={`flex min-w-0 items-center gap-2 ${slot ? 'flex-row-reverse text-right' : ''}`}>
      {t ? <Crest id={t.id} className="h-8 w-8" /> : <span className="grid h-8 w-8 flex-none place-items-center bg-white/6 text-dim">?</span>}
      <span className={`title truncate text-base ${won ? 'text-bone' : m.status === 'final' ? 'text-mist' : 'text-bone'}`}>{t ? (
          t.tag
        ) : (
          <>
            <span className="sr-only">Winner of {m.feeders?.[slot] ?? 'the earlier round'}</span>
            <span aria-hidden className="text-mist">W·{m.feeders?.[slot] ?? '?'}</span>
          </>
        )}
      </span>
    </span>
  );
  return (
    <button type="button" onClick={() => open({ kind: 'match', id: m.id })} className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 bg-abyss px-3 py-2.5 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2" data-testid="match-row" data-match={m.id} data-status={m.status}>
      {side(a, 0, m.winner === 'a')}
      <span className="text-center">
        {m.status === 'upcoming' ? (
          <span className="label block text-mist">
            {dateFriendly(m.date)}
            <span className="block text-bone">{time12(m.time)}</span>
          </span>
        ) : (
          <span className="figure block text-xl">
            {m.scoreA}
            <span className="px-1 text-dim">:</span>
            {m.scoreB}
          </span>
        )}
        <span className={`label block ${m.status === 'sim' ? 'text-rage-hi' : 'text-dim'}`}>{m.status === 'sim' ? 'Simulating' : m.code}</span>
      </span>
      {side(b, 1, m.winner === 'b')}
    </button>
  );
}

function MatchView({ id }: { id: string }) {
  const { open } = useOverlay();
  const m = match(id)!;
  const t = tournament(m.tournamentId)!;
  const g = game(m.game);
  const a = m.a ? team(m.a) : null;
  const b = m.b ? team(m.b) : null;
  const h2h = a && b ? headToHead(a.id, b.id) : null;
  const keys = m.ticks.filter((k) => k.hot).slice(-4);

  return (
    <div data-testid="match-view" data-match={m.id}>
      <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className="label inline-flex min-h-8 items-center gap-2 text-mist hover:text-acid">
        <Icon name="trophy" className="h-3.5 w-3.5" /> {t.name} · {m.stage}
      </button>

      {m.status === 'sim' && a && b ? (
        <div className="mt-4">
          <SimBoard m={m} compact />
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            {[a, b].map((x, i) => (
              <div key={i} className={`flex min-w-0 flex-col gap-3 ${i ? 'order-3 items-end text-right' : 'items-start'}`}>
                {x ? (
                  <button type="button" onClick={() => open({ kind: 'team', id: x.id })} className={`flex min-w-0 max-w-full items-center gap-3 ${i ? 'flex-row-reverse' : ''}`} aria-label={`Open ${x.name}`}>
                    <Crest id={x.id} className="h-14 w-14 sm:h-16 sm:w-16" />
                    <span className="title min-w-0 truncate text-[clamp(1.1rem,3vw,1.7rem)]" style={{ color: x.ink }}>
                      {x.name}
                    </span>
                  </button>
                ) : (
                  <p className="title text-xl text-mist">Winner of {m.feeders?.[i]}</p>
                )}
              </div>
            ))}
            <div className="order-2 text-center">
              {m.status === 'final' ? (
                <p className="figure text-[clamp(2.8rem,9vw,5rem)]">
                  {m.scoreA}
                  <span className="px-2 text-dim">:</span>
                  {m.scoreB}
                </p>
              ) : (
                <p className="display text-[clamp(2.4rem,7vw,3.6rem)] text-dim">VS</p>
              )}
              <p className="label text-mist">{m.status === 'final' ? 'Final · simulated' : `${dateFriendly(m.date)} · ${time12(m.time)}`}</p>
            </div>
          </div>

          {m.status === 'final' && a && b && (
            <>
              <p className="label mt-7 text-mist">
                Every {g.unit.replace(/s$/, '')}, in order
              </p>
              <div className="mt-2 flex flex-wrap gap-1" role="img" aria-label={`${a.name} won ${m.scoreA}, ${b.name} won ${m.scoreB}`}>
                {m.ticks.map((k) => (
                  <span key={k.n} className="label grid h-7 w-7 place-items-center text-void" style={{ background: k.winner === 'a' ? a.color : b.color }} title={k.note}>
                    {k.n}
                  </span>
                ))}
              </div>
              <p className="label mt-6 text-mist">Key moments</p>
              <ul className="mt-2 grid grid-cols-1 gap-1.5">
                {keys.map((k) => (
                  <li key={k.n} className="flex items-center gap-3 text-[0.9375rem]">
                    <span className="label w-9 flex-none text-dim">#{String(k.n).padStart(2, '0')}</span>
                    <span className="h-3 w-1 flex-none" style={{ background: k.winner === 'a' ? a.color : b.color }} />
                    <span>{k.note}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {a && b && h2h && (
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
            <p className="label text-mist">Last five meetings</p>
            <p className="figure mt-2 text-3xl">
              <span style={{ color: a.ink }}>{h2h[0]}</span>
              <span className="px-2 text-dim">–</span>
              <span style={{ color: b.ink }}>{h2h[1]}</span>
            </p>
            <div className="mt-3 flex h-1.5 gap-0.5">
              <span style={{ flex: h2h[0] || 0.2, background: a.color }} />
              <span style={{ flex: h2h[1] || 0.2, background: b.color }} />
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            <Stat k="Format" v={<span className="title block text-[0.95rem] leading-tight">{g.format}</span>} />
            <Stat k="Schedule" v={<span className="title block text-[0.95rem] leading-tight">{dateLong(m.date)}</span>} sub={time12(m.time)} />
          </dl>
          {[a, b].map((x) => (
            <div key={x.id}>
              <p className="label" style={{ color: x.ink }}>
                {x.name} roster
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {roster(x.id).map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="chip">
                      {p.handle}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      <ConceptNote className="mt-6">Simulated match data. No real teams, players or results are represented.</ConceptNote>
    </div>
  );
}

/* --------------------------------------------------------------- tournament */
function BracketCard({ m }: { m: Match }) {
  const { open } = useOverlay();
  const row = (id: string | null, score: number, won: boolean, slot: 0 | 1) => {
    const t = id ? team(id) : null;
    return (
      <span className={`flex items-center gap-2 px-2.5 py-2 ${won ? 'bg-white/6' : ''}`}>
        {t ? <Crest id={t.id} className="h-6 w-6" /> : <span className="h-6 w-6 flex-none bg-white/6" />}
        <span className={`title min-w-0 flex-1 truncate text-[0.95rem] ${t ? (won || m.status !== 'final' ? 'text-bone' : 'text-mist') : 'text-dim'}`}>{t ? t.name : `Winner ${m.feeders?.[slot]}`}</span>
        <span className={`figure text-lg ${won ? 'text-acid' : 'text-mist'}`}>{m.status === 'upcoming' ? '–' : score}</span>
      </span>
    );
  };
  return (
    <button type="button" onClick={() => open({ kind: 'match', id: m.id })} className="block w-full bg-abyss text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-volt)]" data-testid="bracket-match" data-match={m.id} aria-label={`${m.code}: open match details`}>
      <span className="label flex items-center justify-between border-b border-line px-2.5 py-1.5 text-dim">
        {m.code}
        <span className={m.status === 'sim' ? 'text-rage-hi' : ''}>{m.status === 'final' ? 'Final' : m.status === 'sim' ? 'Simulating' : `${dateFriendly(m.date)} ${time12(m.time)}`}</span>
      </span>
      <span className="grid grid-cols-1 divide-y divide-line">
        {row(m.a, m.scoreA, m.winner === 'a', 0)}
        {row(m.b, m.scoreB, m.winner === 'b', 1)}
      </span>
    </button>
  );
}

export function Bracket({ tournamentId }: { tournamentId: string }) {
  const list = matchesOf(tournamentId);
  if (list.length === 0) {
    return (
      <div className="bg-abyss px-5 py-10 text-center shadow-[inset_0_0_0_1px_var(--color-line)]" data-testid="bracket-empty">
        <Icon name="layers" className="mx-auto h-7 w-7 text-dim" />
        <p className="title mt-3 text-xl">The bracket is not drawn yet.</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-mist">Seeds are set when registration closes. In this concept that never quite happens.</p>
      </div>
    );
  }
  const cols: [string, Match[]][] = [
    ['Quarterfinals', list.filter((m) => m.stage === 'Quarterfinal')],
    ['Semifinals', list.filter((m) => m.stage === 'Semifinal')],
    ['Final', list.filter((m) => m.stage === 'Final')],
  ];
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8" data-testid="bracket">
      <div className="grid min-w-[44rem] grid-cols-3 gap-5">
        {cols.map(([label, ms]) => (
          <div key={label} className="flex flex-col">
            <p className="label mb-3 text-mist">{label}</p>
            <div className="flex flex-1 flex-col justify-around gap-3">
              {ms.map((m) => (
                <BracketCard key={m.id} m={m} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type TTab = 'overview' | 'bracket' | 'prizes' | 'rules';
function TournamentView({ id }: { id: string }) {
  const { state, dispatch } = useDemo();
  const { open, close } = useOverlay();
  const toast = useToast();
  const [tab, setTab] = useState<TTab>('overview');
  const t = tournament(id)!;
  const g = game(t.game);
  const entered = isEntered(state, id);
  const extra = entered ? 1 : 0;
  const status = statusOf(t, extra);
  const open_ = canRegister(t, 0);
  const champion = championOf(id);
  const places = ['Champion', 'Runner-up', 'Semifinalist', 'Semifinalist'];

  return (
    <div data-testid="tournament-view" data-tournament={t.id} data-entered={entered}>
      <div className="relative isolate -mx-5 -mt-5 overflow-hidden px-5 pb-6 pt-16 sm:-mx-8 sm:-mt-8 sm:px-8">
        <Picture src={g.wide} alt="" sizes="(min-width: 1024px) 1000px, 100vw" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-panel via-panel/75 to-panel/20" />
        <div className="scan absolute inset-0 -z-10" />
        <p className="flex flex-wrap items-center gap-2">
          <span className={`tag ${STATUS_TAG[status]}`} data-testid="t-status">
            {STATUS_LABEL[status]}
          </span>
          <span className="tag tag-plain">{t.tier}</span>
          <span className="tag tag-plain">Concept data</span>
        </p>
        <h2 className="display mt-3 text-[clamp(2.6rem,7.5vw,5rem)]">{t.name}</h2>
        <button type="button" onClick={() => open({ kind: 'game', id: g.id })} className="label mt-2 inline-flex min-h-8 items-center gap-2 hover:underline" style={{ color: ACCENT_TEXT[g.accent] }}>
          {g.title} · {g.genre}
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat k="Prize pool" v={money(t.prize)} sub="Concept figure" />
        <Stat k="Dates" v={<span className="title block text-[1.05rem] leading-tight">{dateFriendly(t.start)}</span>} sub={t.end === t.start ? 'One day' : `to ${dateFriendly(t.end)}`} />
        <Stat k="Teams" v={<span data-testid="t-teams">{`${t.entered + extra}/${t.capacity}`}</span>} sub={t.format} />
        <Stat k="Registration" v={<span className="title block text-[1.05rem] leading-tight">{t.phase !== 'registration' ? 'Closed' : diffDays(t.closes, TODAY) < 0 ? 'Closed' : `Closes ${fromNow(t.closes)}`}</span>} sub={t.region} />
      </dl>
      <div className="mt-3">
        <Meter value={(t.entered + extra) / t.capacity} color={ACCENT[g.accent]} label="Places filled" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 pl-1">
        {entered ? (
          <>
            <span className="tag tag-solid">
              <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.6} /> You are entered
            </span>
            {t.phase === 'registration' && (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'tournament/leave', id });
                  toast('Entry withdrawn', 'info');
                }}
                className="btn btn-line btn-sm"
                data-testid="t-leave"
              >
                Withdraw
              </button>
            )}
          </>
        ) : open_ ? (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'tournament/enter', id });
              toast(`Entered ${t.name} — simulated`);
            }}
            className="btn btn-volt"
            data-testid="t-enter"
          >
            Enter tournament <Icon name="arrowRight" className="go h-4 w-4" />
          </button>
        ) : (
          <span className="label text-mist">{status === 'completed' ? (champion ? `Champion: ${team(champion).name}` : 'Completed') : status === 'live' ? 'Underway: follow the bracket below' : 'Registration is closed'}</span>
        )}
        <span className="text-[0.8125rem] text-mist">Entering is a demonstration. No organiser exists and nothing is sent.</span>
      </div>

      <div className="mt-6 overflow-x-auto no-scrollbar">
        <Segmented
          label="Tournament sections"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'overview', label: 'Overview' },
            { value: 'bracket', label: 'Bracket' },
            { value: 'prizes', label: 'Prize split' },
            { value: 'rules', label: 'Rules' },
          ]}
        />
      </div>
      <div className="mt-5 min-h-[14rem]">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <p className="text-lg leading-relaxed text-mist">{t.blurb}</p>
              <ol className="mt-5 grid grid-cols-1 gap-0">
                {[
                  ['Registration closes', t.closes],
                  ['First match', t.start],
                  ['Final', t.end],
                ].map(([label, date], i) => {
                  const pastStep = date < TODAY;
                  return (
                    <li key={label} className="relative flex gap-4 pb-5 last:pb-0">
                      {i < 2 && <span className="absolute left-[0.4rem] top-4 h-full w-px bg-line-2" aria-hidden />}
                      <span className={`relative mt-1 h-3.5 w-3.5 flex-none rotate-45 ${pastStep ? 'bg-acid' : 'bg-line-2'}`} aria-hidden />
                      <span>
                        <span className="title block text-lg">{label}</span>
                        <span className="label text-mist">
                          {dateLong(date)} · {fromNow(date)}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div>
              <p className="label text-mist">{t.seeds ? 'Seeded teams' : 'Teams'}</p>
              {t.seeds ? (
                <ul className="mt-2 grid grid-cols-2 gap-2">
                  {t.seeds.map((sid, i) => (
                    <li key={sid}>
                      <button type="button" onClick={() => open({ kind: 'team', id: sid })} className="flex w-full items-center gap-2.5 bg-abyss p-2 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
                        <span className="label w-5 text-dim">{i + 1}</span>
                        <Crest id={sid} className="h-7 w-7" />
                        <span className="title min-w-0 truncate text-[0.95rem]">{team(sid).name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 bg-abyss p-4 text-sm leading-relaxed text-mist shadow-[inset_0_0_0_1px_var(--color-line)]">
                  {t.entered + extra} of {t.capacity} places are taken. The field is announced when registration closes.
                </p>
              )}
            </div>
          </div>
        )}
        {tab === 'bracket' && <Bracket tournamentId={id} />}
        {tab === 'prizes' && (
          <ul className="grid grid-cols-1 gap-2" data-testid="prizes">
            {t.split.map((share, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 bg-abyss p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <span className={`figure text-2xl ${i === 0 ? 'text-gold' : 'text-mist'}`}>{i + 1}</span>
                <span>
                  <span className="title block text-lg">{places[i]}</span>
                  <span className="mt-1.5 block">
                    <Meter value={share} color={i === 0 ? 'var(--color-gold)' : 'var(--color-volt)'} label={`${places[i]} share`} />
                  </span>
                </span>
                <span className="text-right">
                  <span className="figure block text-2xl">{money(t.prize * share)}</span>
                  <span className="label text-mist">{pct(share, share * 100 % 1 ? 1 : 0)}</span>
                </span>
              </li>
            ))}
            <li className="text-[0.8125rem] text-mist">Concept figures. No prize money exists.</li>
          </ul>
        )}
        {tab === 'rules' && (
          <ul className="grid grid-cols-1 gap-2.5">
            {[`Format: ${t.format}. Matches are ${g.format}.`, ...t.rules].map((r) => (
              <li key={r} className="flex items-start gap-3 text-mist">
                <span className="mt-2 h-1.5 w-1.5 flex-none rotate-45 bg-acid" /> {r}
              </li>
            ))}
          </ul>
        )}
      </div>
      {open_ && !entered && (
        <p className="mt-5 text-[0.8125rem] text-mist">
          Want a team first?{' '}
          <button
            type="button"
            onClick={() => {
              close();
              window.setTimeout(() => scrollToId('teams'), 120);
            }}
            className="font-semibold text-volt-hi underline-offset-4 hover:underline"
          >
            Meet the teams
          </button>
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- game */
function GameView({ id }: { id: string }) {
  const { state, dispatch } = useDemo();
  const { open, close } = useOverlay();
  const { route, navigate } = useRouter();
  const toast = useToast();
  const g = game(id as (typeof GAMES)[number]['id']);
  const events = TOURNAMENTS.filter((t) => t.game === g.id);
  const best = PLAYERS.filter((p) => p.game === g.id).slice(0, 3);
  const main = state.profile.game === g.id;
  const color = ACCENT[g.accent];

  return (
    <div data-testid="game-view" data-game={g.id}>
      <div className="relative isolate -mx-5 -mt-5 overflow-hidden px-5 pb-7 pt-24 sm:-mx-8 sm:-mt-8 sm:px-8 sm:pt-40">
        <Picture src={g.wide} alt={g.alt} sizes="(min-width: 1024px) 1100px, 100vw" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-panel via-panel/55 to-transparent" />
        <div className="absolute inset-0 -z-10 mix-blend-color" style={{ background: `linear-gradient(120deg, ${color}55, transparent 60%)` }} />
        <div className="scan absolute inset-0 -z-10" />
        <p className="label" style={{ color: ACCENT_TEXT[g.accent] }}>
          {g.index} · {g.genre}
        </p>
        <h2 className="display mt-2 text-[clamp(3rem,10vw,7rem)]">{g.title}</h2>
        <p className="title mt-2 text-[clamp(1.1rem,2.6vw,1.6rem)] text-mist">{g.tagline}</p>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="text-lg leading-relaxed text-mist">{g.description}</p>
          <ul className="mt-6 grid grid-cols-1 gap-3">
            {g.features.map((f, i) => (
              <li key={f.title} className="flex gap-4 bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <span className="figure text-2xl" style={{ color: ACCENT_TEXT[g.accent] }}>
                  0{i + 1}
                </span>
                <span>
                  <span className="title block text-lg">{f.title}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-relaxed text-mist">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <dl className="grid grid-cols-2 gap-2">
            <Stat k="Format" v={<span className="title block text-[0.95rem] leading-tight">{g.format}</span>} />
            <Stat k="In queue" v={compact(g.queue)} sub="Simulated" />
            <Stat k="Rating" v={g.rating.toFixed(1)} sub="Concept score" />
            <Stat k="Maps" v={g.maps.length} sub={g.maps[0]} />
          </dl>
          <p className="label mt-5 text-mist">Modes</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {g.modes.map((mode) => (
              <li key={mode} className="tag tag-plain">
                {mode}
              </li>
            ))}
          </ul>
          <p className="label mt-5 text-mist">Tournaments</p>
          <ul className="mt-2 grid grid-cols-1 gap-2">
            {events.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className="flex w-full items-center justify-between gap-3 bg-abyss p-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
                  <span className="min-w-0">
                    <span className="title block truncate text-base">{t.name}</span>
                    <span className="label text-mist">{money(t.prize)} · concept</span>
                  </span>
                  <span className={`tag flex-none ${STATUS_TAG[statusOf(t)]}`}>{STATUS_LABEL[statusOf(t)].split(' · ')[0]}</span>
                </button>
              </li>
            ))}
          </ul>
          {best.length > 0 && (
            <>
              <p className="label mt-5 text-mist">Top ranked</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {best.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="chip">
                      #{p.rank} {p.handle}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4 pl-1">
        <button
          type="button"
          aria-pressed={main}
          onClick={() => {
            dispatch({ type: 'profile', patch: { game: g.id } });
            toast(`${g.title} set as your main title`);
          }}
          disabled={main}
          className="btn btn-volt"
          data-testid="set-main"
        >
          {main ? 'Your main title' : 'Make it my main title'}
        </button>
        <button
          type="button"
          onClick={() => {
            close();
            if (route.name === 'home') window.setTimeout(() => scrollToId('tournaments'), 120);
            else navigate('/hub/tournaments');
          }}
          className="btn btn-line"
        >
          Find tournaments
        </button>
      </div>
      <ConceptNote className="mt-5">{g.title} is an invented game. It cannot be downloaded or played.</ConceptNote>
    </div>
  );
}

/* --------------------------------------------------------------- provider */
const WIDTH: Record<Target['kind'], string> = { player: 'sm:max-w-2xl', team: 'sm:max-w-2xl', match: 'sm:max-w-3xl', tournament: 'sm:max-w-5xl', game: 'sm:max-w-6xl' };
function titleOf(t: Target) {
  if (t.kind === 'player') return `${player(t.id)?.handle ?? 'Player'} — player profile`;
  if (t.kind === 'team') return `${TEAMS.find((x) => x.id === t.id)?.name ?? 'Team'} — team`;
  if (t.kind === 'tournament') return `${tournament(t.id)?.name ?? 'Tournament'} — tournament`;
  if (t.kind === 'match') return 'Match details';
  return `${GAMES.find((x) => x.id === t.id)?.title ?? 'Game'} — game`;
}

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Target[]>([]);
  const open = useCallback((t: Target) => setStack((s) => (s.length && s[s.length - 1].kind === t.kind && s[s.length - 1].id === t.id ? s : [...s, t])), []);
  const close = useCallback(() => setStack([]), []);
  const value = useMemo(() => ({ open, close }), [open, close]);
  const top = stack[stack.length - 1];

  return (
    <OverlayContext value={value}>
      {children}
      <Dialog open={!!top} onClose={close} title={top ? titleOf(top) : 'Details'} width={top ? WIDTH[top.kind] : 'sm:max-w-2xl'} bare>
        {top && (
          <div className="p-5 sm:p-8" data-testid="overlay" data-kind={top.kind} data-depth={stack.length}>
            {stack.length > 1 && (
              <button type="button" onClick={() => setStack((s) => s.slice(0, -1))} className="label relative z-10 -mt-1 mb-4 inline-flex min-h-10 items-center gap-2 bg-void/70 px-3 text-bone transition-colors hover:text-acid" data-testid="overlay-back">
                <Icon name="arrowLeft" className="h-4 w-4" /> Back
              </button>
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${top.kind}:${top.id}`} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22, ease: SNAP }}>
                {top.kind === 'player' && <PlayerView id={top.id} />}
                {top.kind === 'team' && <TeamView id={top.id} />}
                {top.kind === 'match' && <MatchView id={top.id} />}
                {top.kind === 'tournament' && <TournamentView id={top.id} />}
                {top.kind === 'game' && <GameView id={top.id} />}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </Dialog>
    </OverlayContext>
  );
}
