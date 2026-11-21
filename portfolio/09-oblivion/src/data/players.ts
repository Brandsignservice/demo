// Thirty-two invented players, four to a team. Every statistic comes from a seeded generator:
// the same values on every visit, and none of them describes a real person.
import { hash01, mulberry32 } from '../lib/format';
import type { GameId } from './games';
import { TEAMS, type Region } from './teams';

export type Role = 'Striker' | 'Tactician' | 'Support' | 'Marksman' | 'Vanguard' | 'Flex';
export const ROLES: { id: Role; text: string }[] = [
  { id: 'Striker', text: 'First through the door' },
  { id: 'Tactician', text: 'Calls the plan' },
  { id: 'Support', text: 'Keeps the squad alive' },
  { id: 'Marksman', text: 'Owns the long angles' },
  { id: 'Vanguard', text: 'Takes space and holds it' },
  { id: 'Flex', text: 'Fills whatever is missing' },
];

export interface Player {
  id: string;
  handle: string;
  teamId: string;
  role: Role;
  game: GameId;
  region: Region;
  rank: number;
  points: number;
  winRate: number;
  kd: number;
  matches: number;
  /** current run: positive wins, negative losses */
  streak: number;
  /** places gained (+) or lost (−) this week */
  delta: number;
  /** average rating across the season, around 1.0 */
  rating: number;
  /** last five results, newest first */
  form: boolean[];
  hours: number;
  signature: string;
}

const ROSTERS: Record<string, [string, Role][]> = {
  voidborn: [['VANTA', 'Striker'], ['HALCYON', 'Tactician'], ['MOTH', 'Support'], ['QUILL', 'Marksman']],
  crimson: [['KYRO', 'Striker'], ['SABLE', 'Marksman'], ['HEXA', 'Tactician'], ['EMBER', 'Flex']],
  acid: [['NOXA', 'Vanguard'], ['DRIFTKID', 'Flex'], ['TORQUE', 'Striker'], ['WISP', 'Support']],
  ghost: [['LUMEN', 'Marksman'], ['HUSH', 'Tactician'], ['ORBIT', 'Flex'], ['MIRAJ', 'Striker']],
  lotus: [['KAIJU', 'Vanguard'], ['ROOK', 'Tactician'], ['FABLE', 'Support'], ['ONYX', 'Striker']],
  orchard: [['DUSK', 'Marksman'], ['NYX', 'Striker'], ['TEMPO', 'Flex'], ['BRINE', 'Support']],
  comet: [['ZEPHYR', 'Striker'], ['AXIOM', 'Tactician'], ['LYNX', 'Marksman'], ['SOLACE', 'Support']],
  saints: [['FERAL', 'Striker'], ['RUNE', 'Flex'], ['MAKO', 'Vanguard'], ['SEVENFOLD', 'Tactician']],
};
const SIGNATURES: Record<Role, string[]> = {
  Striker: ['Opening duels', 'Site entries', 'Double peeks'],
  Tactician: ['Mid-round calls', 'Fake executes', 'Economy reads'],
  Support: ['Trade setups', 'Utility lineups', 'Saving rounds'],
  Marksman: ['Long-angle holds', 'First picks', 'Reposition plays'],
  Vanguard: ['Space creation', 'Front-line pressure', 'Objective holds'],
  Flex: ['Role swaps', 'Clutch rounds', 'Off-angle plays'],
};

function build(): Player[] {
  const list: (Omit<Player, 'rank'> & { swing: number })[] = [];
  for (const t of TEAMS) {
    ROSTERS[t.id].forEach(([handle, role], i) => {
      const rand = mulberry32(Math.floor(hash01(handle) * 1e9));
      // skill follows the team's strength, with a star and a rookie on every roster
      const skill = Math.min(0.99, Math.max(0.3, t.power - i * 0.045 + (rand() - 0.5) * 0.16));
      const matches = Math.round(180 + rand() * 460);
      const winRate = Math.round((0.43 + skill * 0.27 + (rand() - 0.5) * 0.04) * 1000) / 1000;
      const streak = Math.round((rand() - 0.32) * 9);
      list.push({
        id: handle.toLowerCase(),
        handle,
        teamId: t.id,
        role,
        game: t.games[i % t.games.length],
        region: t.region,
        points: Math.round(1150 + skill * 3900 + rand() * 260),
        winRate,
        kd: Math.round((0.82 + skill * 0.78 + (rand() - 0.5) * 0.12) * 100) / 100,
        matches,
        streak: streak === 0 ? 1 : streak,
        delta: 0,
        swing: (rand() - 0.5) * 6.4,
        rating: Math.round((0.86 + skill * 0.42 + (rand() - 0.5) * 0.06) * 100) / 100,
        form: Array.from({ length: 5 }, () => rand() < winRate + 0.04),
        hours: Math.round(matches * (0.55 + rand() * 0.3) + 400 + rand() * 900),
        signature: SIGNATURES[role][Math.floor(rand() * 3)],
      });
    });
  }
  const ranked = list.sort((a, b) => b.points - a.points).map((p, i) => ({ ...p, rank: i + 1 }));
  // last week's ladder is a real reordering of this week's, so every climb is somebody else's drop
  const before = [...ranked].sort((a, b) => a.rank + a.swing - (b.rank + b.swing) || a.rank - b.rank);
  const was = new Map(before.map((p, i) => [p.id, i + 1]));
  return ranked.map(({ swing: _swing, ...p }) => ({ ...p, delta: was.get(p.id)! - p.rank }));
}

export const PLAYERS: Player[] = build();
export const player = (id: string) => PLAYERS.find((p) => p.id === id);
export const roster = (teamId: string) => PLAYERS.filter((p) => p.teamId === teamId);

export type SortKey = 'rank' | 'points' | 'winRate' | 'kd' | 'matches';
export interface BoardFilter {
  game?: GameId | 'all';
  team?: string | 'all';
  role?: Role | 'all';
  query?: string;
}
/** The leaderboard: filtered, then sorted. `rank` always sorts ascending; everything else best-first unless `asc`. */
export function board(filter: BoardFilter = {}, sort: SortKey = 'rank', asc = false): Player[] {
  const q = (filter.query ?? '').trim().toLowerCase();
  const rows = PLAYERS.filter((p) => (!filter.game || filter.game === 'all' || p.game === filter.game) && (!filter.team || filter.team === 'all' || p.teamId === filter.team) && (!filter.role || filter.role === 'all' || p.role === filter.role) && (!q || p.handle.toLowerCase().includes(q)));
  const dir = sort === 'rank' ? (asc ? -1 : 1) : asc ? 1 : -1;
  return rows.sort((a, b) => (a[sort] - b[sort]) * dir || a.rank - b.rank);
}
