// Six invented games. None of them exists: titles, descriptions, maps and numbers are concept content.
export type GameId = 'shadow' | 'neon' | 'titan' | 'void' | 'eclipse' | 'frontier';
export type Accent = 'volt' | 'rage' | 'acid';
export const ACCENT: Record<Accent, string> = { volt: '#8b47ff', rage: '#ff2e4d', acid: '#b4ff39' };
/** A readable tint of each accent for small text on dark surfaces. */
export const ACCENT_TEXT: Record<Accent, string> = { volt: '#b79aff', rage: '#ff7088', acid: '#b4ff39' };

export interface Game {
  id: GameId;
  index: string;
  title: string;
  tag: string;
  genre: string;
  tagline: string;
  description: string;
  accent: Accent;
  cover: string;
  wide: string;
  alt: string;
  /** how a match is decided in the simulation: first side to `target` `unit` */
  format: string;
  target: number;
  unit: string;
  maps: string[];
  modes: string[];
  features: { title: string; text: string }[];
  rating: number;
  /** simulated players in queue */
  queue: number;
}

export const GAMES: Game[] = [
  {
    id: 'shadow',
    index: '01',
    title: 'Shadow Protocol',
    tag: 'SP',
    genre: 'Tactical FPS',
    tagline: 'One life. One plan. No second chances.',
    description: 'A five-on-five tactical shooter where information is the real weapon. Breach, hold, adapt: every round is a new problem and the clock is never on your side.',
    accent: 'rage',
    cover: '/images/cover-shadow',
    wide: '/images/wide-shadow',
    alt: 'A lone figure at the end of a long corridor flooded with red light',
    format: '5v5 · first to 13 rounds',
    target: 13,
    unit: 'rounds',
    maps: ['Blackout Station', 'Redline', 'Vault 9', 'Cold Harbor'],
    modes: ['Ranked', 'Tournament', 'Scrim'],
    features: [
      { title: 'Signal warfare', text: 'Jam, spoof and intercept. What your squad knows matters more than what it carries.' },
      { title: 'One-life rounds', text: 'No respawns, no comebacks by attrition. Every duel changes the round.' },
      { title: 'Breakable cover', text: 'Walls are a suggestion. Open new angles or lose the ones you trusted.' },
    ],
    rating: 4.8,
    queue: 48210,
  },
  {
    id: 'neon',
    index: '02',
    title: 'Neon Rift',
    tag: 'NR',
    genre: 'Cyberpunk Action',
    tagline: 'The city is the weapon.',
    description: 'Three-on-three action in a megacity that never stops moving. Chain wall-runs, hijack the skyline and turn every billboard, train and storm drain into an advantage.',
    accent: 'volt',
    cover: '/images/cover-neon',
    wide: '/images/wide-neon',
    alt: 'A silhouette standing on a rain-soaked street lit by red and blue neon',
    format: '3v3 · first to 7 rounds',
    target: 7,
    unit: 'rounds',
    maps: ['Arcadia Rooftops', 'Rain Market', 'Substation 12'],
    modes: ['Ranked', 'Tournament', 'Arcade'],
    features: [
      { title: 'Vertical arenas', text: 'Fights start on the street and end forty floors up.' },
      { title: 'Hackable world', text: 'Reroute trains, kill the lights, open a door nobody was watching.' },
      { title: 'Momentum combat', text: 'Speed is armour. Stop moving and the city catches up with you.' },
    ],
    rating: 4.6,
    queue: 31870,
  },
  {
    id: 'titan',
    index: '03',
    title: 'Titanfront Zero',
    tag: 'TZ',
    genre: 'Sci-Fi Combat',
    tagline: 'Bring the machine.',
    description: 'Six-on-six combined-arms combat where infantry and towering war frames share the same broken ground. Earn your frame, drop it into the fight and hold the line.',
    accent: 'acid',
    cover: '/images/cover-titan',
    wide: '/images/wide-titan',
    alt: 'A towering war machine with a single green sensor eye standing over a small pilot in a ruined arena',
    format: '6v6 · first to 5 points',
    target: 5,
    unit: 'points',
    maps: ['Colossus Yard', 'Ashfall Arena', 'Meridian Gate'],
    modes: ['Ranked', 'Tournament', 'Frontline'],
    features: [
      { title: 'War frames', text: 'Seven-metre machines with their own roles, loadouts and weak points.' },
      { title: 'Two scales, one fight', text: 'Pilots on foot flank what frames cannot reach.' },
      { title: 'Earned power', text: 'Frames are called in, not handed out. Timing the drop wins the point.' },
    ],
    rating: 4.7,
    queue: 22640,
  },
  {
    id: 'void',
    index: '04',
    title: 'Void Racing',
    tag: 'VR',
    genre: 'Futuristic Racing',
    tagline: 'Faster than the dark.',
    description: 'Twelve pilots, zero margin. Thread collapsing tunnels and open-sky circuits at speeds that turn the track into light, and manage a power cell that never lasts the lap.',
    accent: 'volt',
    cover: '/images/cover-void',
    wide: '/images/wide-void',
    alt: 'A low futuristic race car with glowing red wheels streaking through a dark tunnel',
    format: '12 pilots · first to 3 heats',
    target: 3,
    unit: 'heats',
    maps: ['Tunnel Sigma', 'Halo Circuit', 'Driftline'],
    modes: ['Grand Prix', 'Time Attack', 'Tournament'],
    features: [
      { title: 'Power-cell strategy', text: 'Boost now or boost on the last straight. You cannot do both.' },
      { title: 'Living tracks', text: 'Sections open, close and shift between laps.' },
      { title: 'Slipstream duels', text: 'The fastest line is usually directly behind someone else.' },
    ],
    rating: 4.5,
    queue: 18420,
  },
  {
    id: 'eclipse',
    index: '05',
    title: 'Eclipse Arena',
    tag: 'EA',
    genre: 'Multiplayer Battle Arena',
    tagline: 'Five enter the ring. One light survives.',
    description: 'A five-on-five battle arena fought under a dying sun. Draft your squad, control the corona and break the enemy core before totality resets the map.',
    accent: 'rage',
    cover: '/images/cover-eclipse',
    wide: '/images/wide-eclipse',
    alt: 'Silhouettes gathered in fog before a huge glowing ring of light',
    format: '5v5 · best of five maps',
    target: 3,
    unit: 'maps',
    maps: ['The Corona', 'Umbra Pit', 'Totality', 'Penumbra', 'Last Light'],
    modes: ['Ranked', 'Tournament', 'Draft'],
    features: [
      { title: 'The eclipse clock', text: 'Every eight minutes the arena goes dark and the rules change.' },
      { title: 'Forty champions', text: 'Deep drafts, hard counters and room for the off-meta pick.' },
      { title: 'Objective first', text: 'Kills are loud. Control of the ring is what wins.' },
    ],
    rating: 4.9,
    queue: 56730,
  },
  {
    id: 'frontier',
    index: '06',
    title: 'Last Frontier',
    tag: 'LF',
    genre: 'Survival Adventure',
    tagline: 'Outlast the edge of the map.',
    description: 'Squads of four cross a hostile, half-charted world where the weather is an enemy and every flare gives you away. Scavenge, build, and decide who you can trust.',
    accent: 'acid',
    cover: '/images/cover-frontier',
    wide: '/images/wide-frontier',
    alt: 'A masked survivor holding a red smoke flare inside thick drifting fog',
    format: 'Squads of 4 · first to 5 zones',
    target: 5,
    unit: 'zones',
    maps: ['The Ashlands', 'Hollow Coast', 'Signal Ridge'],
    modes: ['Expedition', 'Tournament', 'Hardcore'],
    features: [
      { title: 'A world that pushes back', text: 'Storm fronts, toxic fog and nights that last too long.' },
      { title: 'Build to survive', text: 'Shelters, traps and relays made from what you carry out.' },
      { title: 'Fragile alliances', text: 'Truces are allowed. Keeping them is optional.' },
    ],
    rating: 4.4,
    queue: 14980,
  },
];

export const game = (id: GameId) => GAMES.find((g) => g.id === id)!;
