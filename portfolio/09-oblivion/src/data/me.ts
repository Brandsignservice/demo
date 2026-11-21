// The visitor's own (invented) season: match history, rating curve and skill profile. Generated from a seed,
// so it is identical on every visit. It is not persisted; only choices and progress live in the store.
import { TODAY } from '../lib/clock';
import { addDays, hash01, mulberry32 } from '../lib/format';
import { GAMES, game, type GameId } from './games';
import { TEAMS } from './teams';

export type Mode = 'Ranked' | 'Tournament' | 'Scrim';
export const MODES: Mode[] = ['Ranked', 'Tournament', 'Scrim'];
export interface MyMatch {
  id: string;
  game: GameId;
  mode: Mode;
  map: string;
  date: string;
  win: boolean;
  us: number;
  them: number;
  k: number;
  d: number;
  a: number;
  rating: number;
  minutes: number;
  mvp: boolean;
  /** the opposing team's tag in tournament and scrim play */
  versus: string;
  /** ranking points gained or lost */
  points: number;
}

function build(): MyMatch[] {
  const rand = mulberry32(90210);
  const out: MyMatch[] = [];
  // the visitor mostly plays two titles and dabbles in the rest
  const weights: [GameId, number][] = [['shadow', 0.38], ['eclipse', 0.24], ['neon', 0.14], ['titan', 0.1], ['void', 0.08], ['frontier', 0.06]];
  const pick = () => {
    let r = rand();
    for (const [id, w] of weights) {
      if ((r -= w) <= 0) return id;
    }
    return 'shadow' as GameId;
  };
  let day = 0;
  for (let i = 0; i < 48; i++) {
    if (rand() < 0.62) day += 1;
    const g = game(pick());
    const mode: Mode = rand() < 0.66 ? 'Ranked' : rand() < 0.6 ? 'Tournament' : 'Scrim';
    // form improves gently towards today
    const win = rand() < 0.5 + (48 - i) * 0.003;
    const loser = Math.floor(rand() * g.target);
    const impact = (win ? 0.16 : -0.1) + (rand() - 0.5) * 0.5;
    const rating = Math.round((1.02 + impact) * 100) / 100;
    const k = Math.max(2, Math.round(15 + impact * 18 + rand() * 6));
    const dth = Math.max(1, Math.round(14 - impact * 10 + rand() * 5));
    out.push({
      id: `m-${String(i + 1).padStart(3, '0')}`,
      game: g.id,
      mode,
      map: g.maps[Math.floor(rand() * g.maps.length)],
      date: addDays(TODAY, -day),
      win,
      us: win ? g.target : loser,
      them: win ? loser : g.target,
      k,
      d: dth,
      a: Math.round(3 + rand() * 9),
      rating,
      minutes: Math.round(18 + rand() * 26),
      mvp: win && rating >= 1.3,
      versus: mode === 'Ranked' ? 'Ranked lobby' : TEAMS[Math.floor(rand() * TEAMS.length)].tag,
      points: mode === 'Scrim' ? 0 : win ? Math.round(14 + rand() * 12) : -Math.round(10 + rand() * 9),
    });
  }
  return out; // newest first
}

export const MY_MATCHES: MyMatch[] = build();

export interface Summary {
  matches: number;
  wins: number;
  losses: number;
  winRate: number;
  kd: number;
  kills: number;
  deaths: number;
  assists: number;
  rating: number;
  mvps: number;
  minutes: number;
}
export function summarise(list: MyMatch[]): Summary {
  const wins = list.filter((m) => m.win).length;
  const kills = list.reduce((n, m) => n + m.k, 0);
  const deaths = list.reduce((n, m) => n + m.d, 0);
  return {
    matches: list.length,
    wins,
    losses: list.length - wins,
    winRate: list.length ? wins / list.length : 0,
    kd: deaths ? kills / deaths : 0,
    kills,
    deaths,
    assists: list.reduce((n, m) => n + m.a, 0),
    rating: list.length ? list.reduce((n, m) => n + m.rating, 0) / list.length : 0,
    mvps: list.filter((m) => m.mvp).length,
    minutes: list.reduce((n, m) => n + m.minutes, 0),
  };
}
export const byGame = () => GAMES.map((g) => ({ game: g, ...summarise(MY_MATCHES.filter((m) => m.game === g.id)) })).filter((x) => x.matches > 0);

/** Ranking points over the season: where the visitor started, then every match in order. */
export const START_POINTS = 2140;
export function pointsCurve(): { date: string; points: number }[] {
  let p = START_POINTS;
  return [...MY_MATCHES].reverse().map((m) => ({ date: m.date, points: (p += m.points) }));
}
export const MY_POINTS = pointsCurve().at(-1)?.points ?? START_POINTS;
/** The longest run of wins this season, and the current one. */
export function streaks() {
  let best = 0;
  let run = 0;
  for (const m of [...MY_MATCHES].reverse()) {
    run = m.win ? run + 1 : 0;
    best = Math.max(best, run);
  }
  let current = 0;
  for (const m of MY_MATCHES) {
    if (!m.win) break;
    current++;
  }
  return { best, current };
}

export const SKILLS: { label: string; value: number }[] = ['Aim', 'Game sense', 'Teamwork', 'Clutch', 'Utility', 'Consistency'].map((label) => ({ label, value: Math.round(52 + hash01(`skill:${label}`) * 40) }));

/** Experience before anything is claimed in this browser. */
export const BASE_XP = 17640;
export const XP_PER_LEVEL = 1000;
