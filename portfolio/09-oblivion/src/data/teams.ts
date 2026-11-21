// Eight invented esports teams. Names, records and histories are concept content.
import type { GameId } from './games';

export type Region = 'EU' | 'NA' | 'APAC' | 'LATAM' | 'OCE';
export interface Team {
  id: string;
  name: string;
  tag: string;
  /** brand colour, and a tint that stays readable as small text on dark */
  color: string;
  ink: string;
  region: Region;
  founded: number;
  motto: string;
  about: string;
  style: string;
  titles: number;
  games: GameId[];
  /** one of the four teams given a full presentation on the website */
  featured: boolean;
  /** relative strength in the simulation, 0–1 */
  power: number;
  record: { w: number; l: number };
}

export const TEAMS: Team[] = [
  { id: 'voidborn', name: 'Voidborn', tag: 'VBN', color: '#8b47ff', ink: '#b79aff', region: 'EU', founded: 2019, motto: 'Born in the dark.', about: 'Patient, methodical and lethal in the last thirty seconds. Voidborn built a dynasty on rounds everyone else had already given up on.', style: 'Slow defaults, late executes', titles: 4, games: ['shadow', 'eclipse'], featured: true, power: 0.9, record: { w: 148, l: 52 } },
  { id: 'crimson', name: 'Crimson Hex', tag: 'HEX', color: '#ff2e4d', ink: '#ff7088', region: 'NA', founded: 2020, motto: 'Six sides. No mercy.', about: 'The loudest team in the league and proud of it. Crimson Hex play at one speed, and it is faster than yours.', style: 'First contact, fast trades', titles: 3, games: ['neon', 'shadow'], featured: true, power: 0.84, record: { w: 131, l: 61 } },
  { id: 'acid', name: 'Acid Reign', tag: 'ACR', color: '#b4ff39', ink: '#b4ff39', region: 'APAC', founded: 2021, motto: 'Corrode everything.', about: 'A young roster that treats the meta as a suggestion. Acid Reign win with picks nobody scrimmed against.', style: 'Off-meta drafts, map control', titles: 2, games: ['titan', 'frontier'], featured: true, power: 0.79, record: { w: 117, l: 70 } },
  { id: 'ghost', name: 'Ghost Signal', tag: 'GST', color: '#e9e6f5', ink: '#e9e6f5', region: 'LATAM', founded: 2018, motto: 'You will not hear us coming.', about: 'The oldest name on the circuit. Ghost Signal have rebuilt three times and lifted a trophy with every roster.', style: 'Information play, perfect trades', titles: 5, games: ['void', 'eclipse'], featured: true, power: 0.87, record: { w: 162, l: 66 } },
  { id: 'lotus', name: 'Iron Lotus', tag: 'LOT', color: '#ff8a3d', ink: '#ffa869', region: 'APAC', founded: 2020, motto: 'Bloom under pressure.', about: 'Disciplined and stubborn, with the best defensive record in the league.', style: 'Anchors and retakes', titles: 1, games: ['titan', 'shadow'], featured: false, power: 0.72, record: { w: 96, l: 78 } },
  { id: 'orchard', name: 'Night Orchard', tag: 'ORC', color: '#3de0c8', ink: '#3de0c8', region: 'EU', founded: 2022, motto: 'Everything grows at night.', about: 'An academy project that outgrew its parent club in one season.', style: 'Structured chaos', titles: 0, games: ['neon', 'frontier'], featured: false, power: 0.66, record: { w: 74, l: 69 } },
  { id: 'comet', name: 'Pale Comet', tag: 'PCM', color: '#7fb2ff', ink: '#9cc3ff', region: 'NA', founded: 2019, motto: 'Once a season, look up.', about: 'Streaky, dangerous, and capable of beating anyone on the right night.', style: 'Hot streaks, hero plays', titles: 1, games: ['void', 'shadow'], featured: false, power: 0.7, record: { w: 101, l: 88 } },
  { id: 'saints', name: 'Static Saints', tag: 'STS', color: '#ffd24d', ink: '#ffd24d', region: 'OCE', founded: 2021, motto: 'Make some noise.', about: 'Crowd favourites who would rather lose a classic than win a quiet one.', style: 'High tempo, high variance', titles: 0, games: ['eclipse', 'neon'], featured: false, power: 0.62, record: { w: 68, l: 81 } },
];

export const team = (id: string) => TEAMS.find((t) => t.id === id)!;
export const FEATURED_TEAMS = TEAMS.filter((t) => t.featured);
export const winRate = (t: Team) => t.record.w / (t.record.w + t.record.l);
