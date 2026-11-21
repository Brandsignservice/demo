// Community content for the website: discussions, events and a feed of player feats. All invented.
import { TODAY } from '../lib/clock';
import { addDays } from '../lib/format';
import type { GameId } from './games';
import { PLAYERS } from './players';
import { championOf } from './tournaments';

export interface Thread {
  id: string;
  title: string;
  game: GameId | 'general';
  author: string;
  replies: number;
  votes: number;
  /** hours since the last reply */
  active: number;
  hot?: boolean;
}
export const THREADS: Thread[] = [
  { id: 'th-1', title: 'Is the slow default finally dead in Shadow Protocol?', game: 'shadow', author: 'HALCYON', replies: 184, votes: 612, active: 1, hot: true },
  { id: 'th-2', title: 'Eclipse Crown semifinal predictions (simulated, obviously)', game: 'eclipse', author: 'RUNE', replies: 97, votes: 344, active: 2, hot: true },
  { id: 'th-3', title: 'Tunnel Sigma power-cell routes: a full breakdown', game: 'void', author: 'ORBIT', replies: 58, votes: 271, active: 5 },
  { id: 'th-4', title: 'Looking for a Tactician for the Rift Runners Open', game: 'neon', author: 'TEMPO', replies: 23, votes: 64, active: 3 },
  { id: 'th-5', title: 'War-frame drop timings that actually win points', game: 'titan', author: 'KAIJU', replies: 76, votes: 198, active: 9 },
  { id: 'th-6', title: 'Show your setup: the monthly desk thread', game: 'general', author: 'WISP', replies: 312, votes: 529, active: 4 },
];

export interface CommunityEvent {
  id: string;
  name: string;
  kind: 'Watch party' | 'LAN night' | 'Workshop' | 'Showmatch';
  date: string;
  time: string;
  place: string;
  going: number;
  text: string;
}
export const EVENTS: CommunityEvent[] = [
  { id: 'ev-1', name: 'Protocol Zero Finals Watch Party', kind: 'Watch party', date: addDays(TODAY, 2), time: '20:00', place: 'Online · community stage', going: 1840, text: 'Co-stream the (simulated) grand final with casters from the community.' },
  { id: 'ev-2', name: 'Open Scrim Night', kind: 'LAN night', date: addDays(TODAY, 5), time: '19:00', place: 'Arena District, Hall B', going: 320, text: 'Bring a squad or find one at the door. All six titles, all skill levels.' },
  { id: 'ev-3', name: 'Reading the Round: a Tactician Workshop', kind: 'Workshop', date: addDays(TODAY, 8), time: '18:30', place: 'Online · classroom', going: 465, text: 'Mid-round calling, economy reads and how to lose a round on purpose.' },
  { id: 'ev-4', name: 'Legends Showmatch: Ghost Signal × Voidborn', kind: 'Showmatch', date: addDays(TODAY, 12), time: '21:00', place: 'Online · main stage', going: 2710, text: 'Two rosters, mixed squads and no ranking points on the line.' },
];

export interface Feat {
  id: string;
  handle: string;
  text: string;
  /** hours ago */
  ago: number;
  kind: 'streak' | 'rank' | 'title' | 'record';
}
/** Players moving up the ladder fastest this week. */
export const RISING = [...PLAYERS].sort((a, b) => b.delta - a.delta || a.rank - b.rank).slice(0, 5);

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n: number) => WORDS[n] ?? String(n);

/** The feed is written from the same data as the ladder and the brackets, so it never contradicts them. */
function feats(): Feat[] {
  const used = new Set<string>();
  const take = (pick: (typeof PLAYERS)[number] | undefined) => {
    const p = pick ?? PLAYERS.find((x) => !used.has(x.id))!;
    used.add(p.id);
    return p.handle;
  };
  const hottest = [...PLAYERS].sort((a, b) => b.streak - a.streak || a.rank - b.rank)[0];
  const winners = championOf('neon-nights');
  const list: Feat[] = [];
  list.push({ id: 'ft-1', handle: take(hottest), text: `extended a win streak to ${word(hottest.streak)} matches`, ago: 2, kind: 'streak' });
  list.push({ id: 'ft-2', handle: take(PLAYERS.find((p) => p.game === 'void' && !used.has(p.id))), text: 'set a new lap record on Halo Circuit', ago: 5, kind: 'record' });
  const riser = RISING.find((p) => !used.has(p.id))!;
  list.push({ id: 'ft-3', handle: take(riser), text: `climbed ${word(riser.delta)} places on the season ladder`, ago: 9, kind: 'rank' });
  list.push({ id: 'ft-4', handle: take(PLAYERS.find((p) => p.teamId === winners && p.game === 'neon' && !used.has(p.id)) ?? PLAYERS.find((p) => p.teamId === winners && !used.has(p.id))), text: 'lifted the Neon Nights Community Cup', ago: 14, kind: 'title' });
  list.push({ id: 'ft-5', handle: take(PLAYERS.find((p) => p.game === 'frontier' && !used.has(p.id))), text: 'held a zone alone for ninety seconds', ago: 20, kind: 'record' });
  return list;
}
export const FEATS: Feat[] = feats();

export const STATS: { value: number; suffix: string; label: string; text: string }[] = [
  { value: 250, suffix: 'K+', label: 'Community members', text: 'Players, casters, coaches and fans.' },
  { value: 120, suffix: '+', label: 'Competitive teams', text: 'From academy squads to title holders.' },
  { value: 85, suffix: '+', label: 'Tournaments', text: 'Majors, opens, qualifiers and community cups.' },
  { value: 1, suffix: 'M+', label: 'Matches played', text: 'Across six titles and four seasons.' },
];
