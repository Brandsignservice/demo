// Achievements for the player hub. Progress on most comes from the generated season in me.ts.
import type { IconName } from '../components/ui/Icon';
import { GAMES } from './games';
import { MY_MATCHES, streaks, summarise } from './me';

export type AchTier = 'Bronze' | 'Silver' | 'Gold' | 'Obsidian';
export const TIER_COLOR: Record<AchTier, string> = { Bronze: '#d08a5b', Silver: '#c9c6d6', Gold: '#ffc94d', Obsidian: '#b79aff' };
export interface Achievement {
  id: string;
  name: string;
  text: string;
  tier: AchTier;
  icon: IconName;
  xp: number;
  value: number;
  target: number;
  unit: string;
}

const s = summarise(MY_MATCHES);
const played = new Set(MY_MATCHES.map((m) => m.game)).size;
const run = streaks();

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-blood', name: 'First Blood', text: 'Win your first match of the season.', tier: 'Bronze', icon: 'crosshair', xp: 150, value: Math.min(1, s.wins), target: 1, unit: 'win' },
  { id: 'night-shift', name: 'Night Shift', text: 'Play forty matches in one season.', tier: 'Silver', icon: 'clock', xp: 400, value: Math.min(40, s.matches), target: 40, unit: 'matches' },
  { id: 'unbroken', name: 'Unbroken', text: 'Win five matches in a row.', tier: 'Gold', icon: 'flame', xp: 600, value: Math.min(5, run.best), target: 5, unit: 'wins in a row' },
  { id: 'standout', name: 'Standout', text: 'Be named match MVP five times.', tier: 'Silver', icon: 'star', xp: 450, value: Math.min(5, s.mvps), target: 5, unit: 'MVP awards' },
  { id: 'six-worlds', name: 'Six Worlds', text: 'Play every title in the Oblivion universe.', tier: 'Gold', icon: 'globe', xp: 700, value: played, target: GAMES.length, unit: 'titles' },
  { id: 'backbone', name: 'Backbone', text: 'Record 300 assists.', tier: 'Silver', icon: 'users', xp: 400, value: Math.min(300, s.assists), target: 300, unit: 'assists' },
  { id: 'dead-centre', name: 'Dead Centre', text: 'Finish 600 eliminations.', tier: 'Silver', icon: 'target', xp: 450, value: Math.min(600, s.kills), target: 600, unit: 'eliminations' },
  { id: 'bracket-breaker', name: 'Bracket Breaker', text: 'Win ten tournament matches.', tier: 'Gold', icon: 'swords', xp: 650, value: Math.min(10, MY_MATCHES.filter((m) => m.mode === 'Tournament' && m.win).length), target: 10, unit: 'tournament wins' },
  { id: 'ice-cold', name: 'Ice Cold', text: 'Post a rating of 1.30 or better in eight matches.', tier: 'Gold', icon: 'bolt', xp: 600, value: Math.min(8, MY_MATCHES.filter((m) => m.rating >= 1.3).length), target: 8, unit: 'matches' },
  { id: 'marathon', name: 'Marathon', text: 'Spend twenty hours in matches.', tier: 'Bronze', icon: 'signal', xp: 250, value: Math.min(20, Math.floor(s.minutes / 60)), target: 20, unit: 'hours' },
  { id: 'crowned', name: 'Crowned', text: 'Win a tournament final.', tier: 'Obsidian', icon: 'crown', xp: 1500, value: 0, target: 1, unit: 'title' },
  { id: 'ascendant', name: 'Ascendant', text: 'Reach the top 100 of the season ladder.', tier: 'Obsidian', icon: 'trend', xp: 2000, value: 0, target: 1, unit: 'top-100 finish' },
];

export const achievement = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
export const isComplete = (a: Achievement) => a.value >= a.target;
/** The ones already collected when the demo starts. */
export const PRE_CLAIMED = ACHIEVEMENTS.filter(isComplete)
  .slice(0, 3)
  .map((a) => a.id);
