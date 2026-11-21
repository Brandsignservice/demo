// Invented tournaments and their brackets. Dates follow the visitor's calendar so "in three days" is always true.
// Every result is produced by a seeded simulation: nothing here happened, and nothing here is live.
import { TODAY } from '../lib/clock';
import { addDays, diffDays, hash01, mulberry32 } from '../lib/format';
import { game, type GameId } from './games';
import { roster } from './players';
import { team } from './teams';

export type Tier = 'Major' | 'Open' | 'Qualifier' | 'Community';
export type TournamentStatus = 'open' | 'closing' | 'full' | 'live' | 'completed';
export interface Tournament {
  id: string;
  name: string;
  game: GameId;
  tier: Tier;
  prize: number;
  region: string;
  start: string;
  end: string;
  /** last day to register */
  closes: string;
  capacity: number;
  entered: number;
  phase: 'registration' | 'live' | 'done';
  blurb: string;
  format: string;
  /** share of the prize pool by finishing place */
  split: number[];
  rules: string[];
  /** eight seeded teams once the bracket is drawn */
  seeds?: string[];
}

const d = (n: number) => addDays(TODAY, n);
const RULES = ['Concept ruleset: single elimination, seeded by season points.', 'Rosters lock 24 hours before the first match.', 'Disputes go to the (fictional) tournament admin team.'];

export const TOURNAMENTS: Tournament[] = [
  { id: 'protocol-zero', name: 'Protocol Zero Invitational', game: 'shadow', tier: 'Major', prize: 250000, region: 'Global', start: d(-2), end: d(2), closes: d(-9), capacity: 8, entered: 8, phase: 'live', blurb: 'Eight invited squads, one weekend, the biggest Shadow Protocol prize of the season.', format: 'Single elimination · 8 teams', split: [0.5, 0.25, 0.125, 0.125], rules: RULES, seeds: ['voidborn', 'crimson', 'ghost', 'lotus', 'comet', 'acid', 'orchard', 'saints'] },
  { id: 'eclipse-crown', name: 'Eclipse Crown', game: 'eclipse', tier: 'Major', prize: 180000, region: 'Global', start: d(-3), end: d(3), closes: d(-10), capacity: 8, entered: 8, phase: 'live', blurb: 'The championship of Eclipse Arena. Best-of-five series all the way to the crown.', format: 'Single elimination · 8 teams', split: [0.5, 0.25, 0.125, 0.125], rules: RULES, seeds: ['ghost', 'voidborn', 'crimson', 'acid', 'saints', 'lotus', 'comet', 'orchard'] },
  { id: 'rift-runners', name: 'Rift Runners Open', game: 'neon', tier: 'Open', prize: 60000, region: 'EU · NA', start: d(14), end: d(16), closes: d(9), capacity: 16, entered: 11, phase: 'registration', blurb: 'Open sign-ups for trios. Climb from the open bracket to the main stage.', format: 'Double elimination · 16 teams', split: [0.45, 0.25, 0.15, 0.15], rules: RULES },
  { id: 'void-gp-7', name: 'Void Grand Prix · Circuit 7', game: 'void', tier: 'Open', prize: 75000, region: 'Global', start: d(5), end: d(6), closes: d(2), capacity: 12, entered: 11, phase: 'registration', blurb: 'Round seven of the pilot championship, run on Tunnel Sigma at night.', format: 'Three heats · 12 crews', split: [0.4, 0.25, 0.2, 0.15], rules: RULES },
  { id: 'titan-clash', name: 'Titan Clash Finals', game: 'titan', tier: 'Major', prize: 120000, region: 'APAC', start: d(7), end: d(9), closes: d(-1), capacity: 8, entered: 8, phase: 'registration', blurb: 'The season decider for Titanfront Zero. The field is set and the bracket is drawn.', format: 'Single elimination · 8 teams', split: [0.5, 0.25, 0.125, 0.125], rules: RULES, seeds: ['acid', 'lotus', 'voidborn', 'ghost', 'crimson', 'comet', 'orchard', 'saints'] },
  { id: 'frontier-series', name: 'Frontier Survival Series', game: 'frontier', tier: 'Open', prize: 40000, region: 'Global', start: d(21), end: d(23), closes: d(16), capacity: 16, entered: 9, phase: 'registration', blurb: 'Three nights, three maps, sixteen squads. Points for placement and for staying alive.', format: 'Points series · 16 squads', split: [0.4, 0.25, 0.2, 0.15], rules: RULES },
  { id: 'midnight-12', name: 'Midnight Qualifier #12', game: 'shadow', tier: 'Qualifier', prize: 10000, region: 'EU', start: d(6), end: d(6), closes: d(4), capacity: 32, entered: 27, phase: 'registration', blurb: 'A one-night qualifier. The top two earn a seat at the next Major.', format: 'Single elimination · 32 teams', split: [0.5, 0.3, 0.1, 0.1], rules: RULES },
  { id: 'neon-nights', name: 'Neon Nights Community Cup', game: 'neon', tier: 'Community', prize: 5000, region: 'NA', start: d(-11), end: d(-9), closes: d(-14), capacity: 8, entered: 8, phase: 'done', blurb: 'A community-run cup with pro teams in the bracket and open casting.', format: 'Single elimination · 8 teams', split: [0.5, 0.25, 0.125, 0.125], rules: RULES, seeds: ['crimson', 'orchard', 'saints', 'acid', 'voidborn', 'ghost', 'lotus', 'comet'] },
];

export const tournament = (id: string) => TOURNAMENTS.find((t) => t.id === id);

/** Status as shown: `extra` is 1 when the visitor has registered in this browser. */
export function statusOf(t: Tournament, extra = 0): TournamentStatus {
  if (t.phase === 'done') return 'completed';
  if (t.phase === 'live') return 'live';
  if (t.entered + extra >= t.capacity || t.closes < TODAY) return 'full';
  return diffDays(t.closes, TODAY) <= 4 ? 'closing' : 'open';
}
export const canRegister = (t: Tournament, extra = 0) => ['open', 'closing'].includes(statusOf(t, extra));
export const STATUS_LABEL: Record<TournamentStatus, string> = { open: 'Registration open', closing: 'Closing soon', full: 'Field set', live: 'In progress · simulated', completed: 'Completed' };

/* ------------------------------------------------------------------ matches */
export type Side = 'a' | 'b';
export interface Tick {
  n: number;
  winner: Side;
  a: number;
  b: number;
  note: string;
  /** a round worth highlighting in the feed */
  hot: boolean;
}
export type MatchStatus = 'final' | 'sim' | 'upcoming';
export type Stage = 'Quarterfinal' | 'Semifinal' | 'Final';
export interface Match {
  id: string;
  tournamentId: string;
  game: GameId;
  stage: Stage;
  code: string;
  a: string | null;
  b: string | null;
  /** the matches that decide a side still to be determined */
  feeders?: [string, string];
  status: MatchStatus;
  date: string;
  time: string;
  /** the whole scripted match; for a simulation the page plays it back from `joinAt` */
  ticks: Tick[];
  joinAt: number;
  scoreA: number;
  scoreB: number;
  winner: Side | null;
}

const NOTES: Record<string, string[]> = {
  rounds: ['{p} opens the round with a double', '{p} wins the one-versus-two', '{t} take the site without losing a player', '{p} holds the angle for three', 'Save round upset by {t}', '{p} sticks the defuse with 0.6 s left', '{t} trade perfectly on the retake', 'Flawless round for {t}', '{p} finds the flank nobody was watching'],
  maps: ['{t} take {m}', '{t} close out {m} after a base race', '{p} carries {t} through {m}', '{t} steal {m} at the last eclipse'],
  points: ['{t} hold the point through the frame drop', '{p} drops a frame on the objective', '{t} break the line and take the point', '{p} wins the duel between frames'],
  heats: ['{p} takes the heat on the final straight', '{t} finish first and third', '{p} saves the power cell for the last lap', '{t} win the heat from the slipstream'],
  zones: ['{t} are the last squad standing in the zone', '{p} survives the storm front alone', '{t} hold the ridge to the final circle', '{p} lights the flare and wins the fight'],
};

/** Plays a whole match from a seed. The stronger team is favoured, and momentum counts for a little. */
export function playout(id: string, a: string, b: string, gameId: GameId): Tick[] {
  const g = game(gameId);
  const rand = mulberry32(Math.floor(hash01(`${id}|${a}|${b}`) * 1e9));
  const pa = team(a).power;
  const pb = team(b).power;
  const notes = NOTES[g.unit];
  const ticks: Tick[] = [];
  let sa = 0;
  let sb = 0;
  let last: Side | null = null;
  while (sa < g.target && sb < g.target) {
    const p: number = 0.5 + (pa - pb) * 0.85 + (last === 'a' ? 0.04 : last === 'b' ? -0.04 : 0);
    const winner: Side = rand() < p ? 'a' : 'b';
    if (winner === 'a') sa++;
    else sb++;
    const side = winner === 'a' ? a : b;
    const squad = roster(side);
    const star = squad[Math.floor(rand() * squad.length)];
    const template = notes[Math.floor(rand() * notes.length)];
    const map = g.maps[(sa + sb - 1) % g.maps.length];
    const decider = sa === g.target || sb === g.target;
    ticks.push({ n: sa + sb, winner, a: sa, b: sb, note: template.replace('{p}', star.handle).replace('{t}', team(side).name).replace('{m}', map), hot: decider || rand() < 0.22 });
    last = winner;
  }
  return ticks;
}

type Plan = { status: MatchStatus; day: number; time: string };
const BRACKET_PLANS: Record<string, Plan[]> = {
  // order: QF1, QF2, QF3, QF4, SF1, SF2, F
  'protocol-zero': [{ status: 'final', day: -2, time: '18:00' }, { status: 'final', day: -2, time: '20:30' }, { status: 'final', day: -1, time: '18:00' }, { status: 'final', day: -1, time: '20:30' }, { status: 'sim', day: 0, time: '18:00' }, { status: 'upcoming', day: 1, time: '19:00' }, { status: 'upcoming', day: 2, time: '20:00' }],
  'eclipse-crown': [{ status: 'final', day: -3, time: '17:00' }, { status: 'final', day: -3, time: '20:00' }, { status: 'final', day: -2, time: '17:00' }, { status: 'final', day: -2, time: '20:00' }, { status: 'final', day: -1, time: '19:00' }, { status: 'sim', day: 0, time: '19:30' }, { status: 'upcoming', day: 3, time: '20:00' }],
  'titan-clash': [{ status: 'upcoming', day: 7, time: '16:00' }, { status: 'upcoming', day: 7, time: '18:00' }, { status: 'upcoming', day: 7, time: '20:00' }, { status: 'upcoming', day: 8, time: '16:00' }, { status: 'upcoming', day: 8, time: '19:00' }, { status: 'upcoming', day: 8, time: '21:00' }, { status: 'upcoming', day: 9, time: '20:00' }],
  'neon-nights': [{ status: 'final', day: -11, time: '18:00' }, { status: 'final', day: -11, time: '19:30' }, { status: 'final', day: -11, time: '21:00' }, { status: 'final', day: -10, time: '18:00' }, { status: 'final', day: -10, time: '20:00' }, { status: 'final', day: -10, time: '21:30' }, { status: 'final', day: -9, time: '20:00' }],
};
const CODES = ['QF1', 'QF2', 'QF3', 'QF4', 'SF1', 'SF2', 'F'];
const STAGES: Stage[] = ['Quarterfinal', 'Quarterfinal', 'Quarterfinal', 'Quarterfinal', 'Semifinal', 'Semifinal', 'Final'];
/** seed pairings: 1v8, 4v5, 2v7, 3v6, so the top two seeds can only meet in the final */
const PAIRS: [number, number][] = [[0, 7], [3, 4], [1, 6], [2, 5]];
const FEEDS: Record<string, [string, string]> = { SF1: ['QF1', 'QF2'], SF2: ['QF3', 'QF4'], F: ['SF1', 'SF2'] };

function draw(t: Tournament): Match[] {
  const plans = BRACKET_PLANS[t.id];
  if (!t.seeds || !plans) return [];
  const out: Match[] = [];
  const winnerOf = (code: string): string | null => {
    const m = out.find((x) => x.code === code);
    if (!m || m.status !== 'final' || !m.winner) return null;
    return m.winner === 'a' ? m.a : m.b;
  };
  CODES.forEach((code, i) => {
    const plan = plans[i];
    const [a, b] = i < 4 ? [t.seeds![PAIRS[i][0]], t.seeds![PAIRS[i][1]]] : [winnerOf(FEEDS[code][0]), winnerOf(FEEDS[code][1])];
    const id = `${t.id}-${code.toLowerCase()}`;
    const playable = a !== null && b !== null && plan.status !== 'upcoming';
    const ticks = playable ? playout(id, a!, b!, t.game) : [];
    const lastTick = ticks[ticks.length - 1];
    const joinAt = plan.status === 'sim' ? Math.max(1, Math.floor(ticks.length * 0.4)) : ticks.length;
    const shown = plan.status === 'sim' ? ticks[joinAt - 1] : lastTick;
    out.push({ id, tournamentId: t.id, game: t.game, stage: STAGES[i], code, a, b, feeders: i >= 4 && (a === null || b === null) ? FEEDS[code] : undefined, status: plan.status, date: d(plan.day), time: plan.time, ticks, joinAt, scoreA: shown?.a ?? 0, scoreB: shown?.b ?? 0, winner: plan.status === 'final' && lastTick ? lastTick.winner : null });
  });
  return out;
}

export const MATCHES: Match[] = TOURNAMENTS.flatMap(draw);
export const match = (id: string) => MATCHES.find((m) => m.id === id);
export const matchesOf = (tournamentId: string) => MATCHES.filter((m) => m.tournamentId === tournamentId);
const when = (m: Match) => `${m.date} ${m.time}`;
export const SIM_MATCHES = MATCHES.filter((m) => m.status === 'sim');
export const UPCOMING_MATCHES = MATCHES.filter((m) => m.status === 'upcoming').sort((x, y) => when(x).localeCompare(when(y)));
export const RESULT_MATCHES = MATCHES.filter((m) => m.status === 'final').sort((x, y) => when(y).localeCompare(when(x)));
/** The champion of a finished bracket. */
export function championOf(tournamentId: string): string | null {
  const f = MATCHES.find((m) => m.tournamentId === tournamentId && m.code === 'F');
  return f && f.winner ? (f.winner === 'a' ? f.a : f.b) : null;
}
/** A made-up head-to-head record for two teams, stable for the pair. */
export function headToHead(a: string, b: string): [number, number] {
  const [x, y] = [a, b].sort();
  const n = Math.floor(hash01(`${x}~${y}`) * 6);
  const first = 5 - n;
  return a === x ? [first, n] : [n, first];
}
