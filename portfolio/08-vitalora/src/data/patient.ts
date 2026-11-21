// The sample patient and everything in their record. All of it is invented for the demonstration:
// there is no real person, appointment, document, result or prescription behind any of it.
import { NOW, TODAY } from '../lib/clock';
import { addDays, weekdayIndex } from '../lib/format';
import { DOCTORS, doctor, type VisitType } from './doctors';

/* ----------------------------------------------------------------- appointments */
export type AppointmentStatus = 'confirmed' | 'requested' | 'completed' | 'cancelled';
export interface Appointment {
  id: string;
  doctorId: string;
  type: VisitType;
  date: string;
  time: string;
  reason: string;
  status: AppointmentStatus;
  recordId?: string;
}

export const REASONS = ['General check-in', 'Follow-up visit', 'Something new to discuss', 'Talk through results', 'Routine review'];

/** The nearest day on or after `date` that the doctor works. */
export function onWorkday(doctorId: string, date: string, direction: 1 | -1 = 1) {
  const d = doctor(doctorId) ?? DOCTORS[0];
  let out = date;
  for (let i = 0; i < 7 && !d.days.includes(weekdayIndex(out)); i++) out = addDays(out, direction);
  return out;
}

export const seedAppointments = (): Appointment[] => [
  { id: 'apt-1', doctorId: 'dr-marlowe', type: 'video', date: onWorkday('dr-marlowe', addDays(TODAY, 3)), time: '10:30', reason: 'Follow-up visit', status: 'confirmed' },
  { id: 'apt-2', doctorId: 'dr-raman', type: 'clinic', date: onWorkday('dr-raman', addDays(TODAY, 11)), time: '14:00', reason: 'Routine review', status: 'confirmed' },
  { id: 'apt-3', doctorId: 'dr-asante', type: 'clinic', date: onWorkday('dr-asante', addDays(TODAY, -21), -1), time: '09:00', reason: 'General check-in', status: 'completed', recordId: 'rec-1' },
  { id: 'apt-4', doctorId: 'dr-solberg', type: 'video', date: onWorkday('dr-solberg', addDays(TODAY, -62), -1), time: '11:30', reason: 'Talk through results', status: 'completed', recordId: 'rec-4' },
  { id: 'apt-5', doctorId: 'dr-ferreira', type: 'clinic', date: onWorkday('dr-ferreira', addDays(TODAY, -138), -1), time: '15:00', reason: 'Something new to discuss', status: 'completed', recordId: 'rec-7' },
];

/* ---------------------------------------------------------------------- records */
export type RecordCategory = 'Visit summary' | 'Prescription' | 'Immunisation' | 'Imaging' | 'Document';
export const RECORD_CATEGORIES: RecordCategory[] = ['Visit summary', 'Prescription', 'Immunisation', 'Imaging', 'Document'];

export interface HealthRecord {
  id: string;
  title: string;
  category: RecordCategory;
  doctorId: string;
  date: string;
  pages: number;
  summary: string[];
}

export const RECORDS: HealthRecord[] = [
  { id: 'rec-1', title: 'Annual check-in summary', category: 'Visit summary', doctorId: 'dr-asante', date: onWorkday('dr-asante', addDays(TODAY, -21), -1), pages: 2, summary: ['Routine yearly check-in. Talked through sleep routine, activity goals and the year ahead.', 'No changes to the care plan. Suggested booking the next check-in for the same time next year.'] },
  { id: 'rec-2', title: 'Supplement plan', category: 'Prescription', doctorId: 'dr-asante', date: onWorkday('dr-asante', addDays(TODAY, -21), -1), pages: 1, summary: ['A simple daily supplement plan, set up as reminders in the Medications area of this portal.', 'Review at the next check-in.'] },
  { id: 'rec-3', title: 'Seasonal vaccination record', category: 'Immunisation', doctorId: 'dr-asante', date: addDays(TODAY, -47), pages: 1, summary: ['Record of a seasonal vaccination given at the clinic.', 'Next seasonal dose suggested in twelve months.'] },
  { id: 'rec-4', title: 'Results review notes', category: 'Visit summary', doctorId: 'dr-solberg', date: onWorkday('dr-solberg', addDays(TODAY, -62), -1), pages: 2, summary: ['Video visit to walk through recent lab reports together.', 'Agreed to repeat the panel in three months and keep the current routine.'] },
  { id: 'rec-6', title: 'Physiotherapy referral', category: 'Document', doctorId: 'dr-ferreira', date: addDays(TODAY, -130), pages: 1, summary: ['Referral for a short course of physiotherapy focused on strength and mobility.'] },
  { id: 'rec-5', title: 'Knee imaging report', category: 'Imaging', doctorId: 'dr-ferreira', date: addDays(TODAY, -131), pages: 3, summary: ['Imaging requested after the orthopaedic assessment.', 'Report shared with the patient and discussed by phone.'] },
  { id: 'rec-7', title: 'Orthopaedic assessment', category: 'Visit summary', doctorId: 'dr-ferreira', date: onWorkday('dr-ferreira', addDays(TODAY, -138), -1), pages: 2, summary: ['First visit about knee discomfort after running.', 'Suggested imaging and a gentle return-to-activity plan.'] },
  { id: 'rec-8', title: 'Travel health letter', category: 'Document', doctorId: 'dr-asante', date: addDays(TODAY, -204), pages: 1, summary: ['A general letter prepared ahead of travel.'] },
  { id: 'rec-9', title: 'Childhood immunisation history', category: 'Immunisation', doctorId: 'dr-asante', date: addDays(TODAY, -320), pages: 2, summary: ['Summary of earlier immunisations, transferred from a previous provider.'] },
];

/* ------------------------------------------------------------------ lab reports */
export interface LabMarker {
  name: string;
  value: number;
  unit: string;
  low: number;
  high: number;
}
export interface LabReport {
  id: string;
  title: string;
  doctorId: string;
  /** collected, or expected when pending */
  date: string;
  pending?: boolean;
  markers: LabMarker[];
}

export const LABS: LabReport[] = [
  { id: 'lab-5', title: 'Thyroid panel', doctorId: 'dr-solberg', date: addDays(TODAY, 2), pending: true, markers: [] },
  {
    id: 'lab-1',
    title: 'Lipid panel',
    doctorId: 'dr-marlowe',
    date: addDays(TODAY, -5),
    markers: [
      { name: 'Total cholesterol', value: 182, unit: 'mg/dL', low: 125, high: 200 },
      { name: 'LDL cholesterol', value: 108, unit: 'mg/dL', low: 40, high: 100 },
      { name: 'HDL cholesterol', value: 58, unit: 'mg/dL', low: 40, high: 90 },
      { name: 'Triglycerides', value: 96, unit: 'mg/dL', low: 40, high: 150 },
    ],
  },
  {
    id: 'lab-2',
    title: 'Complete blood count',
    doctorId: 'dr-asante',
    date: addDays(TODAY, -5),
    markers: [
      { name: 'Haemoglobin', value: 13.8, unit: 'g/dL', low: 12, high: 16 },
      { name: 'White blood cells', value: 6.1, unit: '×10⁹/L', low: 4, high: 11 },
      { name: 'Platelets', value: 248, unit: '×10⁹/L', low: 150, high: 400 },
      { name: 'Haematocrit', value: 41, unit: '%', low: 36, high: 46 },
      { name: 'Red blood cells', value: 4.6, unit: '×10¹²/L', low: 4, high: 5.4 },
    ],
  },
  {
    id: 'lab-3',
    title: 'Metabolic panel',
    doctorId: 'dr-solberg',
    date: addDays(TODAY, -68),
    markers: [
      { name: 'Glucose (fasting)', value: 91, unit: 'mg/dL', low: 70, high: 99 },
      { name: 'Creatinine', value: 0.84, unit: 'mg/dL', low: 0.6, high: 1.2 },
      { name: 'Sodium', value: 140, unit: 'mmol/L', low: 135, high: 145 },
      { name: 'Potassium', value: 4.2, unit: 'mmol/L', low: 3.5, high: 5.1 },
      { name: 'Calcium', value: 9.5, unit: 'mg/dL', low: 8.6, high: 10.3 },
    ],
  },
  { id: 'lab-4', title: 'Vitamin D', doctorId: 'dr-solberg', date: addDays(TODAY, -68), markers: [{ name: '25-hydroxy vitamin D', value: 27, unit: 'ng/mL', low: 30, high: 100 }] },
];

export const inRange = (m: LabMarker) => m.value >= m.low && m.value <= m.high;
/** Where the value sits on a bar that shows the range in its middle 60% (0–1). */
export function markerPosition(m: LabMarker) {
  const span = m.high - m.low || 1;
  return Math.min(0.97, Math.max(0.03, 0.2 + ((m.value - m.low) / span) * 0.6));
}

/* ------------------------------------------------------------------ medications */
export interface Medication {
  id: string;
  name: string;
  dose: string;
  time: string;
  schedule: 'daily' | 'weekdays';
  reminders: boolean;
  note?: string;
}

export const seedMedications = (): Medication[] => [
  { id: 'med-1', name: 'Vitamin D3', dose: '1 capsule · 1,000 IU', time: '08:00', schedule: 'daily', reminders: true, note: 'With breakfast' },
  { id: 'med-2', name: 'Omega-3', dose: '1 softgel', time: '08:00', schedule: 'daily', reminders: true, note: 'With breakfast' },
  { id: 'med-3', name: 'Seasonal allergy tablet', dose: '1 tablet', time: '13:00', schedule: 'weekdays', reminders: true },
  { id: 'med-4', name: 'Magnesium glycinate', dose: '1 tablet', time: '21:30', schedule: 'daily', reminders: true, note: 'Before bed' },
];

export const dueOn = (m: Medication, date: string) => m.schedule === 'daily' || ![0, 6].includes(weekdayIndex(date));
export const partOfDay = (time: string) => (time < '12:00' ? 'Morning' : time < '17:00' ? 'Afternoon' : 'Evening');

/* ---------------------------------------------------------------- notifications */
export type PortalPage = 'overview' | 'appointments' | 'records' | 'labs' | 'health' | 'medications' | 'profile';
export interface Notice {
  id: string;
  kind: 'appointment' | 'lab' | 'medication' | 'record' | 'goal' | 'system';
  title: string;
  body: string;
  at: number;
  read: boolean;
  to?: PortalPage;
}

const hoursAgo = (h: number) => NOW - h * 3_600_000;
export const seedNotices = (): Notice[] => [
  { id: 'n-1', kind: 'lab', title: 'Your lipid panel is ready', body: 'A new sample report is waiting in Lab reports.', at: hoursAgo(2), read: false, to: 'labs' },
  { id: 'n-2', kind: 'appointment', title: 'Video visit coming up', body: 'Dr. Elena Marlowe, in three days at 10:30 am.', at: hoursAgo(20), read: false, to: 'appointments' },
  { id: 'n-3', kind: 'medication', title: 'Evening reminder set', body: 'Magnesium glycinate at 9:30 pm, every day.', at: hoursAgo(46), read: false, to: 'medications' },
  { id: 'n-4', kind: 'record', title: 'New visit summary', body: 'Annual check-in summary from Dr. Kwame Asante.', at: hoursAgo(96), read: true, to: 'records' },
  { id: 'n-5', kind: 'system', title: 'Welcome to your portal', body: 'Everything here is sample data. Explore freely.', at: hoursAgo(170), read: true, to: 'overview' },
];

/* ---------------------------------------------------------------------- profile */
export interface Profile {
  name: string;
  preferred: string;
  email: string;
  phone: string;
  language: string;
}
export const seedProfile = (): Profile => ({ name: 'Jordan Avery', preferred: 'Jordan', email: 'jordan.avery@example.com', phone: '(555) 010-0142', language: 'English' });
export const LANGUAGES = ['English', 'Español', 'Français', 'Deutsch', 'Português', '日本語'];
