// Eight invented healthcare professionals. None of them exists: the names and details are made up
// and the portraits are AI-generated.
import { HOUR, TODAY } from '../lib/clock';
import { addDays, dateShort, diffDays, hash01, weekdayIndex } from '../lib/format';

export type Specialty = 'General Practice' | 'Cardiology' | 'Dermatology' | 'Orthopaedics' | 'Paediatrics' | 'Neurology' | 'Endocrinology' | 'Mental Wellbeing';
export type VisitType = 'video' | 'clinic' | 'phone';

export const VISIT_TYPES: Record<VisitType, { label: string; short: string; text: string; minutes: number }> = {
  video: { label: 'Video visit', short: 'Video', text: 'Meet face to face from wherever you are.', minutes: 25 },
  clinic: { label: 'In-clinic visit', short: 'In clinic', text: 'See your specialist in person.', minutes: 40 },
  phone: { label: 'Phone call', short: 'Phone', text: 'A quick conversation, no camera needed.', minutes: 15 },
};

export interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  years: number;
  visitTypes: VisitType[];
  languages: string[];
  focus: string[];
  bio: string;
  quote: string;
  /** weekdays worked, 0 = Sunday */
  days: number[];
  /** first and last appointment of the day, in hours */
  hours: [number, number];
  /** share of slots already taken in the simulation */
  load: number;
}

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-marlowe',
    name: 'Dr. Elena Marlowe',
    specialty: 'Cardiology',
    years: 14,
    visitTypes: ['video', 'clinic'],
    languages: ['English', 'Spanish'],
    focus: ['Heart health check-ins', 'Blood pressure', 'Active lifestyles'],
    bio: 'Elena helps people understand their heart health in plain language, and builds plans that fit around real lives rather than ideal ones.',
    quote: 'Good care starts with listening. The numbers only make sense once I know the person behind them.',
    days: [1, 2, 3, 4, 5],
    hours: [9, 16],
    load: 0.55,
  },
  {
    id: 'dr-asante',
    name: 'Dr. Kwame Asante',
    specialty: 'General Practice',
    years: 11,
    visitTypes: ['video', 'clinic', 'phone'],
    languages: ['English', 'French'],
    focus: ['Everyday health', 'Preventive care', 'Family medicine'],
    bio: 'Kwame is often the first person patients talk to. He likes unhurried conversations and making sure nobody leaves with a question unasked.',
    quote: 'Most of my job is making the next step feel small enough to take.',
    days: [1, 2, 3, 4, 5, 6],
    hours: [8, 17],
    load: 0.4,
  },
  {
    id: 'dr-raman',
    name: 'Dr. Priya Raman',
    specialty: 'Dermatology',
    years: 9,
    visitTypes: ['video', 'clinic'],
    languages: ['English', 'Hindi', 'Tamil'],
    focus: ['Skin checks', 'Sensitive skin', 'Long-term skin care'],
    bio: 'Priya combines careful in-person checks with video follow-ups, so ongoing care does not always mean another trip to the clinic.',
    quote: 'Skin tells a story over time. Following it together is half the work.',
    days: [2, 3, 4, 5],
    hours: [10, 17],
    load: 0.6,
  },
  {
    id: 'dr-ferreira',
    name: 'Dr. Lucas Ferreira',
    specialty: 'Orthopaedics',
    years: 16,
    visitTypes: ['clinic', 'phone'],
    languages: ['English', 'Portuguese'],
    focus: ['Joints and mobility', 'Sports recovery', 'Posture'],
    bio: 'Lucas works with people who want to keep moving, from weekend runners to anyone getting back on their feet after an injury.',
    quote: 'Movement is a habit. My aim is to give it back to people, one comfortable step at a time.',
    days: [1, 3, 4, 5],
    hours: [9, 15],
    load: 0.65,
  },
  {
    id: 'dr-sato',
    name: 'Dr. Hana Sato',
    specialty: 'Paediatrics',
    years: 8,
    visitTypes: ['video', 'clinic', 'phone'],
    languages: ['English', 'Japanese'],
    focus: ['Children and teens', 'Growth check-ins', 'Family guidance'],
    bio: 'Hana makes appointments feel friendly for children and clear for parents, with plenty of time for the questions that come up afterwards.',
    quote: 'If a child leaves smiling, the visit has already gone well.',
    days: [1, 2, 3, 5, 6],
    hours: [8, 15],
    load: 0.45,
  },
  {
    id: 'dr-okonkwo',
    name: 'Dr. Samuel Okonkwo',
    specialty: 'Neurology',
    years: 19,
    visitTypes: ['clinic', 'phone'],
    languages: ['English'],
    focus: ['Headache care', 'Sleep', 'Memory and focus'],
    bio: 'Samuel has spent two decades helping people make sense of complex symptoms, with patience and a talent for clear explanation.',
    quote: 'Nothing calms a worry like understanding it. I try to leave every patient a little clearer than they arrived.',
    days: [1, 2, 4],
    hours: [10, 16],
    load: 0.7,
  },
  {
    id: 'dr-solberg',
    name: 'Dr. Ingrid Solberg',
    specialty: 'Endocrinology',
    years: 12,
    visitTypes: ['video', 'phone', 'clinic'],
    languages: ['English', 'Norwegian', 'German'],
    focus: ['Energy and metabolism', 'Thyroid check-ins', 'Long-term plans'],
    bio: 'Ingrid specialises in conditions that are managed over years, and in making that long road feel organised and manageable.',
    quote: 'Long-term care works best when it is a rhythm, not a series of emergencies.',
    days: [1, 2, 3, 4],
    hours: [9, 17],
    load: 0.5,
  },
  {
    id: 'dr-alvarez',
    name: 'Dr. Mateo Álvarez',
    specialty: 'Mental Wellbeing',
    years: 10,
    visitTypes: ['video', 'phone'],
    languages: ['English', 'Spanish'],
    focus: ['Stress and burnout', 'Sleep routines', 'Everyday resilience'],
    bio: 'Mateo offers calm, practical conversations about stress, sleep and balance, entirely by video or phone so support is easy to reach.',
    quote: 'Wellbeing is not a finish line. It is a set of small, kind routines.',
    days: [1, 2, 3, 4, 5],
    hours: [11, 19],
    load: 0.5,
  },
];

export const SPECIALTIES: Specialty[] = ['General Practice', 'Cardiology', 'Dermatology', 'Orthopaedics', 'Paediatrics', 'Neurology', 'Endocrinology', 'Mental Wellbeing'];
export const doctor = (id: string) => DOCTORS.find((d) => d.id === id);
export const face = (id: string) => `/images/${id}-face`;
export const tall = (id: string) => `/images/${id}-tall`;
export const firstName = (d: Doctor) => d.name.replace('Dr. ', '').split(' ')[0];

/** How many days ahead the demonstration calendar reaches. */
export const HORIZON = 14;

/**
 * Demonstration availability: the same doctor on the same date always offers the same times.
 * `taken` lists times already requested in this browser, so a booked slot disappears.
 */
export function slotsFor(d: Doctor, date: string, taken: string[] = []): string[] {
  const ahead = diffDays(date, TODAY);
  if (ahead < 0 || ahead > HORIZON || !d.days.includes(weekdayIndex(date))) return [];
  const out: string[] = [];
  for (let h = d.hours[0]; h < d.hours[1]; h++) {
    for (const m of [0, 30]) {
      const t = `${String(h).padStart(2, '0')}:${m === 0 ? '00' : '30'}`;
      if (ahead === 0 && h <= HOUR + 1) continue; // too soon to offer today
      if (hash01(`${d.id}|${date}|${t}`) < d.load) continue; // already taken in the simulation
      if (taken.includes(t)) continue;
      out.push(t);
    }
  }
  return out;
}

export function nextAvailable(d: Doctor, taken: (date: string) => string[] = () => []) {
  for (let i = 0; i <= HORIZON; i++) {
    const date = addDays(TODAY, i);
    const slots = slotsFor(d, date, taken(date));
    if (slots.length) return { date, time: slots[0], ahead: i };
  }
  return null;
}

export function availabilityLabel(next: ReturnType<typeof nextAvailable>) {
  if (!next) return 'Fully booked';
  if (next.ahead === 0) return 'Available today';
  if (next.ahead === 1) return 'Available tomorrow';
  return `Next: ${dateShort(next.date)}`;
}
