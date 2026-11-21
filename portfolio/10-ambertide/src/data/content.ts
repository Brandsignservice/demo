// Words for the rest of the site: things to do, places on the map, practical answers, credits. All invented.
import type { StageId } from './festival';

export interface Experience {
  id: string;
  name: string;
  when: string;
  text: string;
  image: string;
  alt: string;
  ink: string;
}
export const EXPERIENCES: Experience[] = [
  { id: 'swim', name: 'Sunrise swim', when: 'Daily · 06:30', text: 'Lifeguarded dips in the bay before the first set, then hot chocolate on the sand.', image: '/images/shore', alt: 'A lone figure walking along a wide sandy beach beside the surf, seen from above', ink: '#45d3a0' },
  { id: 'fire', name: 'Fire circle', when: 'Nightly · from dusk', text: 'Driftwood fires, borrowed guitars and whoever turns up. No amplifiers, no schedule.', image: '/images/fire', alt: 'A campfire burning on open ground at dusk', ink: '#ff4a26' },
  { id: 'lanterns', name: 'Lantern parade', when: 'Saturday · 20:00', text: 'Make a lantern in the afternoon workshop, then carry it from the dunes to the sea.', image: '/images/lights', alt: 'Strings of small round lights glowing out of focus at night', ink: '#ffc02e' },
  { id: 'dance', name: 'Golden hour on the deck', when: 'Daily · 17:00', text: 'The Driftwood Deck faces west. The five o’clock set is the one people talk about.', image: '/images/dancer', alt: 'The silhouette of a person balancing with arms out against a low sun over the sea', ink: '#ff8cc4' },
  { id: 'camp', name: 'Dune Camp', when: 'Thursday to Monday', text: 'Tents among the sand hills, a camp kitchen, hot showers and quiet from one o’clock.', image: '/images/tents', alt: 'A row of tents lit from inside under a night sky full of stars', ink: '#1f3fff' },
  { id: 'stars', name: 'Stargazing field', when: 'Nightly · 00:30', text: 'No stages, no lights. Volunteers with telescopes and a lot of blankets.', image: '/images/tipi', alt: 'A tipi glowing beside low buildings under a wide starry sky', ink: '#ff8cc4' },
];

export interface Zone {
  id: string;
  name: string;
  kind: 'stage' | 'place';
  stage?: StageId;
  text: string;
  /** position on the 1000 × 620 map */
  x: number;
  y: number;
  color: string;
}
export const ZONES: Zone[] = [
  { id: 'tide', name: 'Tide Stage', kind: 'stage', stage: 'tide', text: 'The main stage, with its back to the cliffs and its face to the water.', x: 505, y: 300, color: '#ff4a26' },
  { id: 'dunes', name: 'The Dunes', kind: 'stage', stage: 'dunes', text: 'A natural bowl in the sand hills, eight minutes from the main stage.', x: 760, y: 215, color: '#1f3fff' },
  { id: 'lantern', name: 'Lantern Tent', kind: 'stage', stage: 'lantern', text: 'The big canvas tent beside the orchard. Seats at the back.', x: 365, y: 190, color: '#ffc02e' },
  { id: 'driftwood', name: 'Driftwood Deck', kind: 'stage', stage: 'driftwood', text: 'A timber deck on the beach itself. Shoes optional.', x: 300, y: 455, color: '#45d3a0' },
  { id: 'camp', name: 'Dune Camp', kind: 'place', text: 'Camping, bell tents, showers and the camp kitchen.', x: 865, y: 120, color: '#ff8cc4' },
  { id: 'table', name: 'The Long Table', kind: 'place', text: 'Thirty kitchens around one very long table. Open from eight until late.', x: 560, y: 150, color: '#ff8cc4' },
  { id: 'gate', name: 'Main gate & shuttle', kind: 'place', text: 'Box office, lockers, first aid and the shuttle to Saltmarsh Halt.', x: 150, y: 110, color: '#19160f' },
  { id: 'pools', name: 'Tide pools', kind: 'place', text: 'Guided walks at low water with the bay’s rangers.', x: 690, y: 500, color: '#45d3a0' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Is Ambertide a real festival?', a: 'No. Ambertide, Saltmarsh Bay and every artist on the bill are invented for a design portfolio. Nothing can be booked and no event will take place.' },
  { q: 'How do I get there?', a: 'In the story of the site: trains run to Saltmarsh Halt, and a shuttle meets every arrival. The car park is a fifteen-minute walk from the gate, and cycling in earns a free locker.' },
  { q: 'What time does the music run?', a: 'Gates open at noon. The first set is at two and the last one ends at a quarter to midnight. Dune Camp is quiet from one o’clock.' },
  { q: 'Can I bring children?', a: 'Under-twelves come free with a ticket-holding adult, and the Lantern Tent runs a family programme every morning.' },
  { q: 'What about the weather?', a: 'It is a beach in July, so pack for sun and for sideways rain. The Lantern Tent is covered and the Long Table has a roof.' },
  { q: 'Is the site accessible?', a: 'Boardwalks link every stage, each has a raised viewing platform, and there is an accessible campsite beside the main gate with charging for powered chairs.' },
  { q: 'What happens to my details?', a: 'Nothing. The ticket form checks what you type and then discards it. Your weekend plan and demo order are kept only in this browser.' },
];

export const PLEDGES: { figure: string; label: string; text: string }[] = [
  { figure: '0', label: 'single-use cups', text: 'Every drink comes in a cup you keep or hand back.' },
  { figure: '100%', label: 'renewable power', text: 'Stages run on batteries charged by sun and wind.' },
  { figure: '1 in 3', label: 'arrive by train', text: 'The shuttle meets every arrival at Saltmarsh Halt.' },
];

/** Photographers whose work appears on the site, shared on Unsplash under the Unsplash License. */
export const PHOTO_CREDITS = [
  { name: 'Kimson Doan', what: 'Friends around a fire on the beach (hero)', page: 'https://unsplash.com/photos/AZMmUy2qL6A' },
  { name: 'Joel Muniz', what: 'Hands up in the spotlights (line-up)', page: 'https://unsplash.com/photos/MHiCinpZaM8' },
  { name: 'Blake Carpenter', what: 'Guitarist in silhouette (tickets)', page: 'https://unsplash.com/photos/3F6Jo667E4w' },
  { name: 'Claudio Schwarz', what: 'Singer in a spotlight (artist panel)', page: 'https://unsplash.com/photos/Lcqz6UUKXRU' },
  { name: 'Gustavo Torres', what: 'Figure against the sun (experiences)', page: 'https://unsplash.com/photos/oQGzIvv1vE0' },
  { name: 'Matthew Stephenson', what: 'Beach from above (experiences)', page: 'https://unsplash.com/photos/Zd2rc9Gufxc' },
  { name: 'lu zq', what: 'Tents at night (experiences)', page: 'https://unsplash.com/photos/k7UyfYvOtbg' },
  { name: 'Marko Horvat', what: 'Campfire (experiences)', page: 'https://unsplash.com/photos/f9bkzNQyylg' },
  { name: 'Ashwini Chaudhary', what: 'String lights (experiences)', page: 'https://unsplash.com/photos/q0jm87RaMR0' },
  { name: 'Adam Skalecki', what: 'Tipi under the stars (experiences)', page: 'https://unsplash.com/photos/sK1hW5knKkw' },
];
