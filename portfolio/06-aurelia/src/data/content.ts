// Everything on this site is fictional concept content: the brand, the journeys,
// the properties, the rates and the people quoted. Only the photographs show real places.

export type Mood = 'ocean' | 'mountain' | 'culture' | 'wellness' | 'coast' | 'adventure';

export const MOODS: { id: Mood; label: string }[] = [
  { id: 'ocean', label: 'Ocean & island' },
  { id: 'mountain', label: 'Mountain retreat' },
  { id: 'culture', label: 'Culture & tradition' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'coast', label: 'Coastal living' },
  { id: 'adventure', label: 'Adventure' },
];
export const moodLabel = (id: Mood) => MOODS.find((m) => m.id === id)?.label ?? id;

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTHS.map((m) => m.slice(0, 3));

/** "Nov – Apr", "Mar – Apr · Oct – Dec" from a list of month numbers (1–12). */
export function seasonLabel(months: number[]) {
  const set = new Set(months);
  if (set.size === 12) return 'All year';
  const runs: [number, number][] = [];
  for (let m = 1; m <= 12; m++) {
    if (!set.has(m)) continue;
    const last = runs[runs.length - 1];
    if (last && last[1] === m - 1) last[1] = m;
    else runs.push([m, m]);
  }
  // join a run that wraps around the new year
  if (runs.length > 1 && runs[0][0] === 1 && runs[runs.length - 1][1] === 12) {
    const tail = runs.pop()!;
    runs[0] = [tail[0], runs[0][1]];
  }
  return runs.map(([a, b]) => (a === b ? SHORT[a - 1] : `${SHORT[a - 1]} – ${SHORT[b - 1]}`)).join(' · ');
}

export const euro = (n: number) => `€${n.toLocaleString('en-GB')}`;

/* ------------------------------------------------------------------ hero */

export const HERO_SLIDES = [
  { image: '/images/hero-1', alt: 'Aerial view of a small tropical island with overwater villas in a pale turquoise lagoon under a pink morning sky', place: 'Over the atolls', sea: 'Indian Ocean' },
  { image: '/images/hero-2', alt: 'Aerial view of a forested island ending in a white sand point, a boat drawing a wake across the lagoon', place: 'The sand point', sea: 'Noon, low tide' },
  { image: '/images/hero-3', alt: 'A long empty beach at sunset with palms and soft waves, photographed from the air', place: 'The long beach', sea: 'Last light' },
];

/* ---------------------------------------------------------- destinations */

export interface Destination {
  id: string;
  name: string;
  region: string;
  tagline: string;
  intro: string;
  moods: Mood[];
  months: number[];
  stay: string;
  coords: string;
  highlights: string[];
  image: string;
  wide: string;
  alt: string;
  wideAlt: string;
  property?: string;
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'maldives',
    name: 'Maldives',
    region: 'Indian Ocean',
    tagline: 'Oceanfront luxury escapes',
    intro:
      'A thousand low islands scattered across water so clear the boats seem to float on air. We keep to the quieter atolls — a villa over the lagoon, a reef a few fin-strokes away, and days measured by the tide rather than the clock.',
    moods: ['ocean', 'wellness', 'coast'],
    months: [11, 12, 1, 2, 3, 4],
    stay: '7 – 10 nights',
    coords: '3.20° N · 73.22° E',
    highlights: ['Seaplane arrival over the atolls', 'Sandbank supper for two, tide permitting', 'Dawn snorkel with a resident marine biologist'],
    image: '/images/dest-maldives',
    wide: '/images/dest-maldives-wide',
    alt: 'A white beach lined with palms and thatched villas beside a turquoise reef, seen from above',
    wideAlt: 'A row of overwater villas above a shallow turquoise lagoon, seen from directly above',
    property: 'maldives-resort',
  },
  {
    id: 'alps',
    name: 'Swiss Alps',
    region: 'Switzerland',
    tagline: 'Mountain retreats',
    intro:
      'High valleys, larch forests and the particular hush of fresh snow. In winter we open the first lifts and the last fires; in summer the same paths lead to cold lakes, alp cheese and long, clear evenings above the tree line.',
    moods: ['mountain', 'wellness', 'adventure'],
    months: [12, 1, 2, 3, 6, 7, 8, 9],
    stay: '5 – 7 nights',
    coords: '46.02° N · 7.75° E',
    highlights: ['A private guide for the first tracks of the day', 'Fondue in a hut reached only on skins or on foot', 'A cog railway picnic above the glacier'],
    image: '/images/dest-alps',
    wide: '/images/dest-alps-wide',
    alt: 'A narrow mountain ridge with a strip of snow glowing in low sunset light',
    wideAlt: 'A sharp snow-covered peak in clear blue evening light',
    property: 'alpine-residence',
  },
  {
    id: 'santorini',
    name: 'Santorini',
    region: 'Cyclades, Greece',
    tagline: 'Mediterranean elegance',
    intro:
      'White terraces stepping down a volcano’s rim, blue domes, and a sea that turns to copper every evening. We like it best at the edges of the season, when the lanes are empty and the caldera belongs to whoever is awake.',
    moods: ['coast', 'culture', 'ocean'],
    months: [4, 5, 6, 9, 10],
    stay: '4 – 6 nights',
    coords: '36.46° N · 25.37° E',
    highlights: ['A caldera sail timed to the last light', 'Tasting assyrtiko among basket-trained vines', 'Breakfast on a terrace cut into the cliff'],
    image: '/images/dest-santorini',
    wide: '/images/dest-santorini-wide',
    alt: 'A whitewashed village on a cliff at dusk with a windmill against an orange horizon',
    wideAlt: 'A white village with blue domes and windmills spilling down a cliff above the sea',
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    region: 'Kansai, Japan',
    tagline: 'Cultural and traditional experiences',
    intro:
      'A city that rewards the early and the patient. Temple gardens raked before dawn, a tea master’s unhurried hands, lantern-lit lanes after rain — and the bamboo groves of the western hills when nobody else is there.',
    moods: ['culture', 'wellness'],
    months: [3, 4, 5, 10, 11, 12],
    stay: '5 – 7 nights',
    coords: '35.01° N · 135.77° E',
    highlights: ['A private tea ceremony in a merchant’s townhouse', 'Arashiyama at first light with a local historian', 'Kaiseki supper served course by course in your room'],
    image: '/images/dest-kyoto',
    wide: '/images/dest-kyoto-wide',
    alt: 'A lone walker on a path between towering bamboo stems',
    wideAlt: 'A woman in a pale kimono standing before a small shrine hung with paper lanterns',
    property: 'kyoto-retreat',
  },
  {
    id: 'bali',
    name: 'Bali',
    region: 'Indonesia',
    tagline: 'Tropical wellness escapes',
    intro:
      'Green on green on green: rice terraces carved like contour maps, river valleys full of birdsong, and a culture that begins every morning with an offering. A place to slow the pulse and stay a while.',
    moods: ['wellness', 'culture', 'ocean'],
    months: [4, 5, 6, 7, 8, 9, 10],
    stay: '8 – 12 nights',
    coords: '8.41° S · 115.19° E',
    highlights: ['Sunrise walk along the ridge above the river', 'A water blessing with a village priest', 'Two days with a healer, a cook and a hammock'],
    image: '/images/dest-bali',
    wide: '/images/dest-bali-wide',
    alt: 'Curved green rice terraces seen from directly above',
    wideAlt: 'Terraced rice fields edged with coconut palms in soft morning light',
  },
  {
    id: 'amalfi',
    name: 'Amalfi Coast',
    region: 'Campania, Italy',
    tagline: 'Coastal luxury living',
    intro:
      'Villages stacked like confectionery above a deep blue sea, lemon groves on impossible terraces, and the pleasure of doing very little, very well. Arrive by boat if you can — it is how the coast was meant to be seen.',
    moods: ['coast', 'culture', 'ocean'],
    months: [5, 6, 9, 10],
    stay: '5 – 8 nights',
    coords: '40.63° N · 14.60° E',
    highlights: ['A wooden gozzo and a skipper for the day', 'Lunch among the lemon terraces', 'An evening concert in a clifftop garden'],
    image: '/images/dest-amalfi',
    wide: '/images/dest-amalfi-wide',
    alt: 'A hillside village with warm lights at dusk above the sea',
    wideAlt: 'Pastel houses climbing a steep hillside above a small harbour with boats',
    property: 'casa-del-mare',
  },
];

export const destination = (id: string) => DESTINATIONS.find((d) => d.id === id);

/* ----------------------------------------------------------- experiences */

export interface Experience {
  id: string;
  theme: 'island' | 'safari' | 'mountain' | 'ocean';
  chapter: string;
  title: [string, string];
  kicker: string;
  story: string;
  facts: { label: string; value: string }[];
  image: string;
  inset: string;
  alt: string;
  insetAlt: string;
  mood: Mood;
}

export const EXPERIENCES: Experience[] = [
  {
    id: 'private-island',
    theme: 'island',
    chapter: '01',
    title: ['Private Island', 'Escapes'],
    kicker: 'An island, entirely yours',
    story:
      'One island, one household, no neighbours. A boat leaves you at the jetty and comes back when you ask it to. In between: a cook who learns how you take your coffee, a reef that starts at the steps, and a sandbar that appears each afternoon like an invitation.',
    facts: [
      { label: 'Pace', value: 'Unhurried' },
      { label: 'Stay', value: '5 – 9 nights' },
      { label: 'Best', value: 'Nov – Apr' },
    ],
    image: '/images/exp-island',
    inset: '/images/exp-island-in',
    alt: 'A narrow island with a long white sandbar in bright turquoise water, seen from the air',
    insetAlt: 'A tiny wooded island with a single house in deep blue water',
    mood: 'ocean',
  },
  {
    id: 'safari',
    theme: 'safari',
    chapter: '02',
    title: ['Luxury Safari', 'Journeys'],
    kicker: 'Dust, gold and distance',
    story:
      'Out before the sun, wrapped in a blanket, coffee on the bonnet. The plains wake slowly — giraffe at the waterhole, elephants moving like weather. By night a canvas roof, a copper bath and a sky you had forgotten was there.',
    facts: [
      { label: 'Pace', value: 'Early & golden' },
      { label: 'Stay', value: '6 – 10 nights' },
      { label: 'Best', value: 'Jun – Oct' },
    ],
    image: '/images/exp-safari',
    inset: '/images/exp-safari-in',
    alt: 'A safari vehicle driving a dusty track into golden evening light',
    insetAlt: 'Giraffes drinking at a waterhole in warm light',
    mood: 'adventure',
  },
  {
    id: 'mountain',
    theme: 'mountain',
    chapter: '03',
    title: ['Mountain', 'Retreats'],
    kicker: 'Altitude, with a fire lit',
    story:
      'A chalet at the end of the road, where the map turns white. Days of snow or wildflowers depending on the month; evenings of wood smoke, wool and something slow-cooked. The mountain sets the timetable, and it is in no hurry.',
    facts: [
      { label: 'Pace', value: 'Crisp & slow' },
      { label: 'Stay', value: '4 – 7 nights' },
      { label: 'Best', value: 'Dec – Mar · Jun – Sep' },
    ],
    image: '/images/exp-mountain',
    inset: '/images/exp-mountain-in',
    alt: 'A timber mountain lodge on a hill under jagged peaks and low cloud',
    insetAlt: 'A snow-covered hut on a white slope above a sea of cloud',
    mood: 'mountain',
  },
  {
    id: 'ocean',
    theme: 'ocean',
    chapter: '04',
    title: ['Ocean', 'Adventures'],
    kicker: 'Follow the water',
    story:
      'A sailing yacht, a skipper who knows the empty anchorages, and a route drawn in pencil. Swim before breakfast, drift a reef wall by noon, eat whatever was caught that morning. The horizon is the only fixed appointment.',
    facts: [
      { label: 'Pace', value: 'Wind-led' },
      { label: 'Stay', value: '5 – 8 nights aboard' },
      { label: 'Best', value: 'May – Oct' },
    ],
    image: '/images/exp-ocean',
    inset: '/images/exp-ocean-in',
    alt: 'A single sailing boat on a calm blue sea under a wide sky',
    insetAlt: 'A sea turtle swimming over a sunlit turquoise reef',
    mood: 'ocean',
  },
];

/* ------------------------------------------------------------ properties */

export interface Property {
  id: string;
  name: string;
  location: string;
  destination: string;
  line: string;
  description: string;
  highlights: string[];
  facts: { label: string; value: string }[];
  from: number;
  rates: { room: string; sleeps: string; price: number }[];
  images: { src: string; alt: string; caption: string }[];
}

export const PROPERTIES: Property[] = [
  {
    id: 'maldives-resort',
    name: 'Aurelia Maldives Resort',
    location: 'Northern atolls, Maldives',
    destination: 'maldives',
    line: 'Twenty-four villas over a lagoon the colour of glass.',
    description:
      'A crescent of thatched villas standing above the shallows, each with its own deck, plunge pool and steps into the sea. The island behind is left almost wild: a sand path, a reading pavilion, a kitchen garden, and a spa where the floor is the reef.',
    highlights: ['Overwater villas with private pools', 'House reef & marine biologist', 'Sandbank dining', 'Seaplane transfer'],
    facts: [
      { label: 'Villas', value: '24' },
      { label: 'Sleeps', value: '2 – 6 per villa' },
      { label: 'Season', value: 'Nov – Apr' },
    ],
    from: 1850,
    rates: [
      { room: 'Lagoon villa', sleeps: '2 guests', price: 1850 },
      { room: 'Reef villa with pool', sleeps: '2 – 3 guests', price: 2600 },
      { room: 'Two-bedroom ocean residence', sleeps: '4 – 6 guests', price: 4900 },
    ],
    images: [
      { src: '/images/prop-maldives-1', alt: 'A lit jetty leading to thatched overwater villas at dusk', caption: 'The jetty at blue hour' },
      { src: '/images/prop-maldives-2', alt: 'A bright villa bedroom with white linen opening onto a deck, a plunge pool and the lagoon', caption: 'Lagoon villa — concept interior' },
      { src: '/images/prop-maldives-3', alt: 'A resort island with thatched roofs, a pool and a jetty in turquoise water from above', caption: 'The island from above' },
    ],
  },
  {
    id: 'alpine-residence',
    name: 'The Alpine Residence',
    location: 'Valais, Swiss Alps',
    destination: 'alps',
    line: 'A timber house at the last bend of the valley road.',
    description:
      'Seven suites under old beams, a stone hearth that is never allowed to go out, and windows built to frame one particular ridge. Ski from the boot room in winter; in summer the same door opens onto meadow, larch and a cold, clear lake.',
    highlights: ['Ski-in, ski-out in winter', 'Hearth lounge & library', 'Outdoor hot pool and sauna', 'Resident mountain guide'],
    facts: [
      { label: 'Suites', value: '7' },
      { label: 'Sleeps', value: 'Up to 14, or the whole house' },
      { label: 'Season', value: 'Dec – Mar · Jun – Sep' },
    ],
    from: 1400,
    rates: [
      { room: 'Larch suite', sleeps: '2 guests', price: 1400 },
      { room: 'Ridge suite with terrace', sleeps: '2 – 3 guests', price: 1950 },
      { room: 'The whole residence', sleeps: 'Up to 14 guests', price: 11200 },
    ],
    images: [
      { src: '/images/prop-alpine-1', alt: 'Timber chalets among snow-dusted pines on a hillside', caption: 'The residence in early winter' },
      { src: '/images/prop-alpine-2', alt: 'A chalet living room with a stone fireplace, cream sofas and a window onto snowy peaks at dusk', caption: 'The hearth lounge — concept interior' },
      { src: '/images/prop-alpine-3', alt: 'A snow-covered cabin below a pine forest and a rocky peak', caption: 'The valley after snowfall' },
    ],
  },
  {
    id: 'casa-del-mare',
    name: 'Casa del Mare',
    location: 'Amalfi Coast, Italy',
    destination: 'amalfi',
    line: 'A whitewashed villa with the sea for a garden.',
    description:
      'Built into the cliff below the coast road and reached by its own flight of steps. Five bedrooms, a lemon-shaded terrace, a long pool that runs to the edge — and a wooden boat waiting at the mooring for anyone who wants lunch somewhere else.',
    highlights: ['Private villa, fully staffed', 'Cliff-edge pool terrace', 'Boat and skipper included', 'Cook from the village'],
    facts: [
      { label: 'Bedrooms', value: '5' },
      { label: 'Sleeps', value: 'Up to 10' },
      { label: 'Season', value: 'May – Oct' },
    ],
    from: 3200,
    rates: [
      { room: 'Villa, shoulder season', sleeps: 'Up to 10 guests', price: 3200 },
      { room: 'Villa, high summer', sleeps: 'Up to 10 guests', price: 4600 },
      { room: 'Villa with yacht day', sleeps: 'Up to 10 guests', price: 5400 },
    ],
    images: [
      { src: '/images/prop-casa-1', alt: 'A villa terrace with terracotta tiles, sun loungers and a pool running to the cliff edge above the sea', caption: 'The pool terrace — concept exterior' },
      { src: '/images/prop-casa-2', alt: 'An infinity pool merging with the sea horizon beside palm fronds', caption: 'Where the pool meets the sea' },
      { src: '/images/prop-casa-3', alt: 'A white house among palms below a hazy hillside', caption: 'From the garden path' },
    ],
  },
  {
    id: 'kyoto-retreat',
    name: 'Kyoto Garden Retreat',
    location: 'Higashiyama, Kyoto',
    destination: 'kyoto',
    line: 'Nine rooms around a moss garden, behind an unmarked gate.',
    description:
      'A restored townhouse inn where every room opens onto the same quiet garden — maples, a stone lantern, a pond of slow koi. Supper is kaiseki, served course by course in your room; the bath is cedar, deep, and best taken after dark.',
    highlights: ['Tatami suites on the garden', 'In-room kaiseki dining', 'Private cedar bath house', 'Tea master in residence'],
    facts: [
      { label: 'Rooms', value: '9' },
      { label: 'Sleeps', value: '2 – 4 per room' },
      { label: 'Season', value: 'Mar – May · Oct – Dec' },
    ],
    from: 980,
    rates: [
      { room: 'Garden room', sleeps: '2 guests', price: 980 },
      { room: 'Maple suite with private bath', sleeps: '2 – 3 guests', price: 1450 },
      { room: 'Pavilion suite', sleeps: '2 – 4 guests', price: 2100 },
    ],
    images: [
      { src: '/images/prop-kyoto-1', alt: 'A tatami room with a low table and tea set, paper screens open onto a garden with a red maple and stone lantern', caption: 'Garden room — concept interior' },
      { src: '/images/prop-kyoto-2', alt: 'Lily pads floating on a pond that reflects the clouds', caption: 'The pond after rain' },
      { src: '/images/prop-kyoto-3', alt: 'Red and white koi swimming in dark water', caption: 'Residents of long standing' },
    ],
  },
];

export const property = (id: string) => PROPERTIES.find((p) => p.id === id);

/* -------------------------------------------------- discovery: journeys */

export interface Journey {
  id: string;
  title: string;
  destination: string;
  mood: Mood;
  months: number[];
  nights: number;
  from: number;
  summary: string;
}

export const JOURNEYS: Journey[] = [
  { id: 'lagoon-stillness', title: 'Lagoon Stillness', destination: 'maldives', mood: 'ocean', months: [11, 12, 1, 2, 3, 4], nights: 7, from: 9400, summary: 'An overwater villa, a house reef and a week with nothing in the diary but the tide.' },
  { id: 'reef-sandbank', title: 'Reef & Sandbank Week', destination: 'maldives', mood: 'adventure', months: [12, 1, 2, 3, 4], nights: 6, from: 7800, summary: 'Drift dives, a dhoni to uninhabited islands and a night camped on a sandbank.' },
  { id: 'barefoot-reset', title: 'The Barefoot Reset', destination: 'maldives', mood: 'wellness', months: [5, 6, 7, 9, 10, 11], nights: 8, from: 8200, summary: 'Sunrise yoga over the water, spa rituals and a kitchen that cooks around you.' },
  { id: 'first-tracks', title: 'First Tracks, Last Light', destination: 'alps', mood: 'mountain', months: [12, 1, 2, 3], nights: 6, from: 6900, summary: 'A ski-in chalet, a guide who knows the quiet side of the mountain, and a fire lit by four.' },
  { id: 'high-summer', title: 'High Summer Chalet', destination: 'alps', mood: 'mountain', months: [6, 7, 8, 9], nights: 7, from: 5600, summary: 'Meadow walks, cold lake swims and long suppers on the terrace above the valley.' },
  { id: 'glacier-line', title: 'The Glacier Line', destination: 'alps', mood: 'adventure', months: [7, 8, 9], nights: 5, from: 5200, summary: 'Hut to hut across the high route with a guide, a porter and a very good picnic.' },
  { id: 'thermal-days', title: 'Alpine Thermal Days', destination: 'alps', mood: 'wellness', months: [10, 11, 1, 2, 3, 4], nights: 5, from: 4800, summary: 'Hot pools under falling snow, a sauna with a view, and nothing louder than the kettle.' },
  { id: 'caldera-blue', title: 'Caldera Blue Hours', destination: 'santorini', mood: 'coast', months: [5, 6, 9, 10], nights: 5, from: 5400, summary: 'A cave suite on the rim, a private sail at dusk and breakfast above the sea.' },
  { id: 'wine-ash', title: 'Wine, Ash & Marble', destination: 'santorini', mood: 'culture', months: [4, 5, 10, 11], nights: 4, from: 3900, summary: 'Volcanic vineyards, a buried Bronze Age town and supper with a winemaker’s family.' },
  { id: 'aegean-sail', title: 'Aegean by Sail', destination: 'santorini', mood: 'ocean', months: [6, 7, 8, 9], nights: 7, from: 8700, summary: 'Seven days island to island on a crewed yacht, sleeping in empty bays.' },
  { id: 'maples-tea', title: 'Maples & Tea Houses', destination: 'kyoto', mood: 'culture', months: [10, 11, 12], nights: 6, from: 6200, summary: 'Temple gardens in full colour, a tea master’s table and lantern-lit evenings in Gion.' },
  { id: 'blossom-mornings', title: 'Blossom Mornings', destination: 'kyoto', mood: 'culture', months: [3, 4], nights: 5, from: 6800, summary: 'The city under cherry blossom, seen early, with a historian and a flask of sencha.' },
  { id: 'temple-onsen', title: 'Temple Stay & Onsen', destination: 'kyoto', mood: 'wellness', months: [1, 2, 6, 9, 11], nights: 5, from: 4700, summary: 'A night with the monks, forest bathing in the northern hills and long cedar baths.' },
  { id: 'jungle-residency', title: 'Jungle Wellness Residency', destination: 'bali', mood: 'wellness', months: [4, 5, 6, 7, 8, 9, 10], nights: 9, from: 5900, summary: 'A river-valley villa, a healer, a cook and a programme written only for you.' },
  { id: 'rice-terrace', title: 'Rice Terrace Slow Days', destination: 'bali', mood: 'culture', months: [5, 6, 7, 8, 9], nights: 7, from: 4300, summary: 'Village ceremonies, a woodcarver’s workshop and bicycles through the paddies.' },
  { id: 'east-reef', title: 'East Coast Reef Trail', destination: 'bali', mood: 'ocean', months: [4, 5, 6, 9, 10, 11], nights: 6, from: 4600, summary: 'Black-sand bays, manta cleaning stations and a boat to the outer islands.' },
  { id: 'lemon-terraces', title: 'Lemon Terraces & Long Lunches', destination: 'amalfi', mood: 'coast', months: [5, 6, 9, 10], nights: 6, from: 7200, summary: 'A clifftop villa, a cook from the village and a boat on call for the day.' },
  { id: 'blue-grotto', title: 'The Coast by Gozzo', destination: 'amalfi', mood: 'ocean', months: [6, 7, 8, 9], nights: 5, from: 6400, summary: 'Sea caves, swimming coves and island lunches from the deck of a wooden boat.' },
  { id: 'path-gods', title: 'The Path of the Gods', destination: 'amalfi', mood: 'adventure', months: [4, 5, 9, 10], nights: 5, from: 4400, summary: 'Walking the high mule paths village to village, with luggage sent ahead by sea.' },
  { id: 'ravello-nights', title: 'Ravello Concert Nights', destination: 'amalfi', mood: 'culture', months: [6, 7, 8, 9], nights: 4, from: 5100, summary: 'Garden concerts above the sea, a ceramics studio and the cathedral by candlelight.' },
];

export interface Match {
  journey: Journey;
  score: number;
  exact: boolean;
  reasons: { ok: boolean; text: string }[];
}

/**
 * Scores the fictional journeys against what was chosen. A destination is a hard filter;
 * travel style and month only rank, so there is always something to suggest.
 */
export function discover(dest: string, mood: Mood | '', month: number): { matches: Match[]; exact: boolean } {
  const pool = JOURNEYS.filter((j) => !dest || j.destination === dest);
  const scored = pool.map<Match>((journey) => {
    const reasons: Match['reasons'] = [];
    let score = 0;
    let exact = true;
    if (mood) {
      const hit = journey.mood === mood;
      const related = !hit && (destination(journey.destination)?.moods.includes(mood) ?? false);
      if (hit) score += 4;
      else if (related) score += 1.5;
      if (!hit) exact = false;
      reasons.push({ ok: hit, text: hit ? moodLabel(mood) : `${moodLabel(journey.mood)} rather than ${moodLabel(mood).toLowerCase()}` });
    }
    if (month) {
      const hit = journey.months.includes(month);
      if (hit) score += 3;
      else exact = false;
      reasons.push({ ok: hit, text: hit ? `In season in ${MONTHS[month - 1]}` : `Best ${seasonLabel(journey.months)}` });
    }
    if (dest) {
      score += 1;
      reasons.unshift({ ok: true, text: destination(dest)?.name ?? dest });
    }
    return { journey, score, exact, reasons };
  });
  scored.sort((a, b) => b.score - a.score || a.journey.from - b.journey.from);
  const exactOnes = scored.filter((m) => m.exact);
  if (exactOnes.length) return { matches: exactOnes.slice(0, 3), exact: true };
  return { matches: scored.slice(0, 3), exact: false };
}

/* ------------------------------------------------------------ difference */

export const PILLARS = [
  { id: 'personal', title: 'Personalized journeys', text: 'No brochures, no templates. Every itinerary starts with a conversation and is drawn around the way you like to travel.' },
  { id: 'stays', title: 'Exclusive accommodation', text: 'A short list of villas, lodges and inns we know by heart — chosen for their setting, their people and their quiet.' },
  { id: 'curated', title: 'Curated experiences', text: 'The tea master, the skipper, the guide who knows the empty side of the mountain. Introductions, not excursions.' },
  { id: 'care', title: 'Dedicated travel assistance', text: 'One curator from first idea to the flight home, and someone awake in your time zone for as long as you are away.' },
];

/* --------------------------------------------------------------- journal */

export interface Story {
  id: string;
  kicker: string;
  title: string;
  excerpt: string;
  read: string;
  destination?: string;
  image: string;
  tall?: string;
  alt: string;
  body: string[];
  quote: string;
}

export const STORIES: Story[] = [
  {
    id: 'long-way-round',
    kicker: 'On safari',
    title: 'Dust, gold and the long way round',
    excerpt: 'Our guide switched the engine off and said nothing. Somewhere in the grass, the afternoon was deciding what to do next.',
    read: '7 min read',
    image: '/images/story-safari',
    alt: 'The silhouette of an elephant in tall grass against a low golden sun',
    body: [
      'Nobody tells you how quiet it is. You expect roaring and thunder; what you get, most of the time, is grass moving and a guide who has switched the engine off and is listening to something you cannot hear yet.',
      'We had been out since before the light. Coffee on the bonnet, a blanket over the knees, the plain turning from grey to straw to gold in the time it takes to finish a cup. A family of elephants crossed the track ahead of us in single file, unhurried, like people who know the way home.',
      'The long way round is the only way that matters here. The camp could have been reached in forty minutes. We took five hours, and I would not hand back a single one of them.',
    ],
    quote: 'The plain turned from grey to straw to gold in the time it takes to finish a cup of coffee.',
  },
  {
    id: 'quiet-hour',
    kicker: 'Kyoto',
    title: 'The quiet hour in Arashiyama',
    excerpt: 'Before the first train arrives, the bamboo makes a sound like rain that never falls.',
    read: '5 min read',
    destination: 'kyoto',
    image: '/images/story-kyoto',
    tall: '/images/story-kyoto-tall',
    alt: 'Looking up through tall green bamboo towards a pale sky',
    body: [
      'There is an hour, just after dawn, when the grove belongs to the wind. The stems knock together high above the path with a hollow, wooden music, and the light arrives green, as if it had been steeped.',
      'Our historian met us at the gate with a flask of sencha and no agenda. We walked slowly, which is the only honest speed for a place that has been growing in the same direction for centuries.',
      'By the time the first tour groups arrived we were already sitting on the veranda of a temple garden further up the hill, shoes off, watching a gardener rake gravel into the shape of water.',
    ],
    quote: 'The light arrives green, as if it had been steeped.',
  },
  {
    id: 'last-ferry',
    kicker: 'Santorini',
    title: 'After the last ferry leaves',
    excerpt: 'At six the day-trippers go down to the port. At seven, the island exhales.',
    read: '4 min read',
    destination: 'santorini',
    image: '/images/story-santorini',
    tall: '/images/story-santorini-tall',
    alt: 'White steps and railings in bright sunlight leading up towards a blue sky',
    body: [
      'Stay the night and you learn the island’s real timetable. At six the last ferry sounds its horn; by seven the lanes are yours, the white walls have turned the colour of apricots and somebody’s grandmother is watering geraniums in a doorway.',
      'We ate at a table for four on a terrace the size of a rug: tomato fritters, grilled octopus, a carafe of something cold and volcanic. The caldera went from blue to copper to ink while we argued, pleasantly, about whether to swim before breakfast.',
      'We did. The water at the foot of the cliff was dark and clean and entirely our own.',
    ],
    quote: 'By seven the lanes are yours, and the white walls have turned the colour of apricots.',
  },
];

/* ---------------------------------------------------------- testimonials */

export const VOICES = [
  { quote: 'They asked how we wanted to feel, not where we wanted to go. Then they found the place that answered it.', name: 'E. Lindqvist', trip: 'Maldives · 8 nights' },
  { quote: 'Our curator had thought of things we did not know to ask for — a lantern on the path, a boat that simply waited.', name: 'R. & T. Okonjo', trip: 'Amalfi Coast · 6 nights' },
  { quote: 'Kyoto at dawn with nobody else in the garden. I have been trying to describe it to people ever since.', name: 'M. Castellanos', trip: 'Kyoto · 5 nights' },
  { quote: 'The quietest week of our lives, and somehow the fullest. The fire was always lit when we came in from the snow.', name: 'The Haverford family', trip: 'Swiss Alps · 7 nights' },
];

/* ------------------------------------------------------------ navigation */

export const SECTIONS = [
  { id: 'destinations', label: 'Destinations' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'properties', label: 'Properties' },
  { id: 'discover', label: 'Discover' },
  { id: 'journal', label: 'Journal' },
];
