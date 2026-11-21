// The festival itself: dates, stages, an invented line-up and the timetable built from it.
// Nothing here exists. Artist names, places and times are concept content.
import { TODAY } from '../lib/clock';
import { addDays, diffDays, weekdayIndex } from '../lib/format';

/* -------------------------------------------------------------------- dates */
/** The third Friday of July. */
function thirdFridayOfJuly(year: number) {
  const first = `${year}-07-01`;
  return addDays(first, ((5 - weekdayIndex(first) + 7) % 7) + 14);
}
const thisYear = Number(TODAY.slice(0, 4));
/** The festival is always the next July weekend that is at least three weeks away, so the countdown never runs out. */
export const START = diffDays(thirdFridayOfJuly(thisYear), TODAY) >= 21 ? thirdFridayOfJuly(thisYear) : thirdFridayOfJuly(thisYear + 1);
export const YEAR = Number(START.slice(0, 4));
export const DAYS_TO_GO = diffDays(START, TODAY);

export type DayId = 'fri' | 'sat' | 'sun';
export interface Day {
  id: DayId;
  name: string;
  short: string;
  date: string;
  theme: string;
}
export const DAYS: Day[] = [
  { id: 'fri', name: 'Friday', short: 'Fri', date: START, theme: 'Arrive, pitch up, find the sea.' },
  { id: 'sat', name: 'Saturday', short: 'Sat', date: addDays(START, 1), theme: 'The long one. Sunrise to lanterns.' },
  { id: 'sun', name: 'Sunday', short: 'Sun', date: addDays(START, 2), theme: 'Slow morning, loud goodbye.' },
];
export const day = (id: DayId) => DAYS.find((d) => d.id === id)!;
export const PLACE = 'Saltmarsh Bay';

/* ------------------------------------------------------------------- stages */
export type StageId = 'tide' | 'dunes' | 'lantern' | 'driftwood';
export interface Stage {
  id: StageId;
  name: string;
  color: string;
  /** readable on paper as small text */
  ink: string;
  /** text colour that reads on the stage colour */
  on: string;
  text: string;
  capacity: string;
  /** three sets a day: [start, end] in minutes after midnight */
  slots: [number, number][];
}
const at = (h: number, m = 0) => h * 60 + m;
export const STAGES: Stage[] = [
  { id: 'tide', name: 'Tide Stage', color: '#ff4a26', ink: '#bb2f0c', on: '#19160f', text: 'The big one, facing the water. Headliners close it every night.', capacity: '12,000', slots: [[at(17, 30), at(18, 30)], [at(19, 30), at(20, 45)], [at(21, 45), at(23, 15)]] },
  { id: 'dunes', name: 'The Dunes', color: '#1f3fff', ink: '#1f3fff', on: '#f3ead6', text: 'A natural bowl in the sand hills. Electronic after dark.', capacity: '5,000', slots: [[at(16, 30), at(17, 30)], [at(18, 45), at(19, 45)], [at(21), at(22, 15)]] },
  { id: 'lantern', name: 'Lantern Tent', color: '#ffc02e', ink: '#8a5a00', on: '#19160f', text: 'Canvas, candlelight and the quiet songs.', capacity: '1,800', slots: [[at(15), at(16)], [at(18), at(19)], [at(20, 30), at(21, 30)]] },
  { id: 'driftwood', name: 'Driftwood Deck', color: '#45d3a0', ink: '#0c6e4c', on: '#19160f', text: 'A deck on the beach for first sets and last dances.', capacity: '900', slots: [[at(14), at(15)], [at(17), at(18)], [at(22, 30), at(23, 45)]] },
];
export const stage = (id: StageId) => STAGES.find((s) => s.id === id)!;

/** Minutes on foot between two stages. */
const WALKS: Record<string, number> = { 'dunes|tide': 8, 'lantern|tide': 5, 'driftwood|tide': 12, 'dunes|lantern': 6, 'driftwood|dunes': 9, 'driftwood|lantern': 7 };
export const walk = (a: StageId, b: StageId) => (a === b ? 0 : WALKS[[a, b].sort().join('|')]);

/* ------------------------------------------------------------------ line-up */
export type Genre = 'Indie' | 'Electronic' | 'Soul' | 'Folk' | 'Global' | 'Dance';
export const GENRES: Genre[] = ['Indie', 'Electronic', 'Soul', 'Folk', 'Global', 'Dance'];
export interface Artist {
  id: string;
  name: string;
  genre: Genre;
  from: string;
  /** 1 headliner, 2 second line, 3 everyone else */
  tier: 1 | 2 | 3;
  blurb: string;
}
const A = (name: string, genre: Genre, from: string, tier: 1 | 2 | 3, blurb: string): Artist => ({ id: name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, genre, from, tier, blurb });

export const ARTISTS: Artist[] = [
  A('The Paper Gulls', 'Indie', 'UK', 1, 'Five friends, three guitars and choruses built for fields. Their closing sets tend to end with strangers hugging.'),
  A('Vela Moreau', 'Soul', 'France', 1, 'A voice like warm brass over slow, heavy drums. The Saturday headline, under a full band and a string section.'),
  A('Okapi Radio', 'Electronic', 'Belgium', 1, 'A live electronic trio who build every track from nothing in front of you, then take it apart again.'),
  A('Sister Halogen', 'Indie', 'Ireland', 2, 'Bright, wiry guitar pop with harmonies that arrive from three directions at once.'),
  A('Dunebuggy', 'Dance', 'Netherlands', 2, 'Four-to-the-floor disco edits and a cowbell that should have its own rider.'),
  A('Salt Hymnal', 'Folk', 'UK', 2, 'Close-harmony folk about weather, work and the sea. Bring someone to lean on.'),
  A('Juno Park Orchestra', 'Global', 'South Korea', 2, 'A twelve-piece that folds brass, strings and analogue synths into one very large groove.'),
  A('Mango Séance', 'Electronic', 'Brazil', 2, 'Humid, percussive club music with a live conga player and no interest in subtlety.'),
  A('Petra Vane', 'Folk', 'Norway', 2, 'Songs that start as whispers and end as weather. Just her, a piano and the tent.'),
  A('Lowlight Parade', 'Indie', 'Canada', 2, 'Widescreen indie rock with a horn section, made for the hour when the sun gives up.'),
  A('Coral Motel', 'Dance', 'Australia', 2, 'Sun-bleached house music and vocals you will be humming on the train home.'),
  A('Bruno Tack & the Tidy Sum', 'Soul', 'USA', 2, 'A soul revue with matching suits, sharp stops and a frontman who never stands still.'),
  A('Tin Kite', 'Indie', 'UK', 3, 'Scrappy, sunny guitar songs that last two minutes and stay for a week.'),
  A('Fennel Static', 'Electronic', 'Germany', 3, 'Modular synths, soft edges and a kick drum that takes its time.'),
  A('Velvet Abacus', 'Electronic', 'Japan', 3, 'Precise, playful beats: think arithmetic you can dance to.'),
  A('Ines Calder', 'Folk', 'Portugal', 3, 'Fingerpicked guitar and stories from a fishing town, in two languages.'),
  A('Wren & Ember', 'Folk', 'UK', 3, 'A duo with one fiddle, one guitar and a talent for the quiet verse.'),
  A('Slow Ferry', 'Indie', 'Sweden', 3, 'Dream pop that drifts in on the tide. A first set worth getting up for.'),
  A('Kora Kora Sun', 'Global', 'Senegal', 3, 'Kora, bass and drums in bright, looping conversation.'),
  A('Pillow Fort Sound System', 'Dance', 'UK', 3, 'A late-night selector crew with a soft spot for garage and a hard one for bass.'),
  A('Quiet Tigers Club', 'Indie', 'New Zealand', 3, 'Not quiet. Fuzz, gang vocals and a drummer who smiles the whole time.'),
  A('Zinc Garden', 'Electronic', 'Poland', 3, 'Glassy ambient techno that slowly remembers it is a dance record.'),
  A('Tuk Tuk Disco', 'Dance', 'Thailand', 3, 'Luk thung samples, disco strings and a horn you will hear in your sleep.'),
  A('Bellweather Jane', 'Folk', 'USA', 3, 'Country-leaning songs with a dry sense of humour and a pedal steel.'),
  A('Glasshouse Choir', 'Soul', 'UK', 3, 'Thirty voices, one piano and arrangements of songs you thought you knew.'),
  A('Cardamom Sky', 'Global', 'India', 3, 'Sitar and tabla meet a rhythm section. Afternoon music for lying in the sand.'),
  A('Olu & the Open Door', 'Soul', 'Nigeria', 3, 'Afro-soul with a horn line and a singer who talks to the back row.'),
  A('Yuzu Parade', 'Dance', 'Japan', 3, 'City pop turned up for the last dance of Saturday.'),
  A('Marzipan Fleet', 'Indie', 'Denmark', 3, 'Art-pop with odd time signatures that somehow all resolve into a singalong.'),
  A('Harbour Static', 'Electronic', 'UK', 3, 'Field recordings from the coast, fed through tape and turned into rhythm.'),
  A('Postcard From Nowhere', 'Indie', 'Spain', 3, 'Surf guitars, reverb and songs about leaving town.'),
  A('Dolores Day-Off', 'Soul', 'Mexico', 3, 'Boleros and slow soul for the Sunday afternoon that nobody wants to end.'),
  A('Nine Lanterns', 'Global', 'Vietnam', 3, 'A string ensemble playing new music on old instruments, by candlelight.'),
  A('Mosswater', 'Folk', 'Ireland', 3, 'Gentle, patient songs. The right start to the last day.'),
  A('Saffron Tapes', 'Global', 'Iran', 3, 'Cassette-era pop melodies rebuilt with a live band and a lot of joy.'),
  A('Halfmoon Laundry', 'Dance', 'France', 3, 'French touch for the final hour on the deck. Filter sweeps guaranteed.'),
];
export const artist = (id: string) => ARTISTS.find((a) => a.id === id);

/* ---------------------------------------------------------------- timetable */
/** Who plays where: each stage's three sets in running order. */
const RUNNING: Record<DayId, Record<StageId, [string, string, string]>> = {
  fri: {
    tide: ['Tin Kite', 'Sister Halogen', 'The Paper Gulls'],
    dunes: ['Fennel Static', 'Velvet Abacus', 'Dunebuggy'],
    lantern: ['Ines Calder', 'Wren & Ember', 'Salt Hymnal'],
    driftwood: ['Slow Ferry', 'Kora Kora Sun', 'Pillow Fort Sound System'],
  },
  sat: {
    tide: ['Quiet Tigers Club', 'Juno Park Orchestra', 'Vela Moreau'],
    dunes: ['Zinc Garden', 'Tuk Tuk Disco', 'Mango Séance'],
    lantern: ['Bellweather Jane', 'Glasshouse Choir', 'Petra Vane'],
    driftwood: ['Cardamom Sky', 'Olu & the Open Door', 'Yuzu Parade'],
  },
  sun: {
    tide: ['Marzipan Fleet', 'Lowlight Parade', 'Okapi Radio'],
    dunes: ['Harbour Static', 'Postcard From Nowhere', 'Coral Motel'],
    lantern: ['Dolores Day-Off', 'Nine Lanterns', 'Bruno Tack & the Tidy Sum'],
    driftwood: ['Mosswater', 'Saffron Tapes', 'Halfmoon Laundry'],
  },
};

export interface Slot {
  id: string;
  artistId: string;
  day: DayId;
  stage: StageId;
  /** minutes after midnight */
  start: number;
  end: number;
}
export const SETS: Slot[] = DAYS.flatMap((d) =>
  STAGES.flatMap((s) =>
    RUNNING[d.id][s.id].map((name, i) => {
      const a = ARTISTS.find((x) => x.name === name)!;
      return { id: `${d.id}-${s.id}-${i + 1}`, artistId: a.id, day: d.id, stage: s.id, start: s.slots[i][0], end: s.slots[i][1] };
    }),
  ),
);
export const slot = (id: string) => SETS.find((s) => s.id === id);
export const slotOf = (artistId: string) => SETS.find((s) => s.artistId === artistId)!;
export const setsOn = (d: DayId) => SETS.filter((s) => s.day === d).sort((a, b) => a.start - b.start || STAGES.findIndex((x) => x.id === a.stage) - STAGES.findIndex((x) => x.id === b.stage));

/** The timetable's edges, on the hour. */
export const OPEN = Math.floor(Math.min(...SETS.map((s) => s.start)) / 60) * 60;
export const CLOSE = Math.ceil(Math.max(...SETS.map((s) => s.end)) / 60) * 60;

export const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const span = (s: Pick<Slot, 'start' | 'end'>) => `${clock(s.start)}–${clock(s.end)}`;

export interface LineupFilter {
  day?: DayId | 'all';
  stage?: StageId | 'all';
  genre?: Genre | 'all';
  query?: string;
}
/** The line-up as the poster shows it: headliners first, then by day and time. */
export function lineup(f: LineupFilter = {}): Artist[] {
  const q = (f.query ?? '').trim().toLowerCase();
  const order = (a: Artist) => {
    const s = slotOf(a.id);
    return DAYS.findIndex((d) => d.id === s.day) * 10000 + (2400 - s.start);
  };
  return ARTISTS.filter((a) => {
    const s = slotOf(a.id);
    return (!f.day || f.day === 'all' || s.day === f.day) && (!f.stage || f.stage === 'all' || s.stage === f.stage) && (!f.genre || f.genre === 'all' || a.genre === f.genre) && (!q || a.name.toLowerCase().includes(q));
  }).sort((a, b) => a.tier - b.tier || order(a) - order(b));
}

/* ------------------------------------------------------------------ planner */
export interface Issue {
  kind: 'clash' | 'tight';
  a: Slot;
  b: Slot;
  /** minutes of overlap for a clash; minutes short for a tight change */
  minutes: number;
  walk: number;
}
/** Everything that makes a plan awkward: sets that overlap, and changes that leave less time than the walk takes. */
export function issues(ids: string[]): Issue[] {
  const mine = ids.map(slot).filter((s): s is Slot => !!s);
  const out: Issue[] = [];
  for (const d of DAYS) {
    const list = mine.filter((s) => s.day === d.id).sort((a, b) => a.start - b.start || a.end - b.end);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const w = walk(a.stage, b.stage);
        if (b.start < a.end) out.push({ kind: 'clash', a, b, minutes: Math.min(a.end, b.end) - b.start, walk: w });
        else if (b.start - a.end < w) out.push({ kind: 'tight', a, b, minutes: w - (b.start - a.end), walk: w });
      }
    }
  }
  return out;
}
/** A plan in order, day by day. */
export function plan(ids: string[]) {
  const mine = ids.map(slot).filter((s): s is Slot => !!s);
  return DAYS.map((d) => ({ day: d, sets: mine.filter((s) => s.day === d.id).sort((a, b) => a.start - b.start || a.end - b.end) }));
}
/** Minutes of music in a plan, counting overlapping time once. */
export function minutesOf(ids: string[]) {
  let total = 0;
  for (const { sets } of plan(ids)) {
    let until = -1;
    for (const s of sets) {
      const from = Math.max(s.start, until);
      if (s.end > from) total += s.end - from;
      until = Math.max(until, s.end);
    }
  }
  return total;
}

const stamp = (date: string, minutes: number) => `${date.replace(/-/g, '')}T${clock(minutes).replace(':', '')}00`;
/** The plan as an iCalendar file, in floating local time so it lands at the right hour in any calendar. */
export function toCalendar(ids: string[]) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ambertide concept//Weekend planner//EN', 'CALSCALE:GREGORIAN'];
  for (const { day: d, sets } of plan(ids)) {
    for (const s of sets) {
      const a = artist(s.artistId)!;
      lines.push('BEGIN:VEVENT', `UID:${s.id}@ambertide.example`, `DTSTAMP:${stamp(TODAY, 0)}`, `DTSTART:${stamp(d.date, s.start)}`, `DTEND:${stamp(d.date, s.end)}`, `SUMMARY:${a.name} · ${stage(s.stage).name}`, `LOCATION:${stage(s.stage).name}\\, ${PLACE} (fictional)`, 'DESCRIPTION:Ambertide is a concept festival. This set is demonstration content.', 'END:VEVENT');
    }
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
/** The plan as plain text, for pasting into a message. */
export function toText(ids: string[]) {
  return plan(ids)
    .filter((p) => p.sets.length)
    .map((p) => `${p.day.name.toUpperCase()}\n${p.sets.map((s) => `${span(s)}  ${artist(s.artistId)!.name} (${stage(s.stage).name})`).join('\n')}`)
    .join('\n\n');
}

/** Sets that would fit a day's plan without a clash or a rushed walk, best-billed first. */
export function suggestions(ids: string[], d: DayId, max = 2): Slot[] {
  const mine = plan(ids).find((p) => p.day.id === d)!.sets;
  const tierOf = (s: Slot) => artist(s.artistId)!.tier;
  return setsOn(d)
    .filter((c) => !ids.includes(c.id) && mine.every((m) => c.end + walk(c.stage, m.stage) <= m.start || m.end + walk(m.stage, c.stage) <= c.start))
    .sort((a, b) => tierOf(a) - tierOf(b) || a.start - b.start)
    .slice(0, max);
}
