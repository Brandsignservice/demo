// One store for the whole demonstration, shared by the website and the patient portal and kept in
// localStorage — so a visit requested on the website is waiting in the portal. Nothing leaves the browser.
import { createContext, use, useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { NOW, TODAY } from '../lib/clock';
import { addDays, diffDays, hash01 } from '../lib/format';
import { doctor, type VisitType } from '../data/doctors';
import { GOALS, dayMetrics, sleepTotal, wellness, type GoalId } from '../data/health';
import { LABS, RECORDS, dueOn, seedAppointments, seedMedications, seedNotices, seedProfile, type Appointment, type Medication, type Notice, type PortalPage, type Profile } from '../data/patient';

export interface Prefs {
  remindAppointments: boolean;
  remindMedications: boolean;
  labAlerts: boolean;
  wellnessTips: boolean;
  largeText: boolean;
  hideValues: boolean;
}
export type DoseState = 'taken' | 'skipped';
export type GoalLog = Partial<Record<Exclude<GoalId, 'sleep'>, number>>;

export interface DemoState {
  v: 1;
  /** the day the sample data was laid out; an old demo quietly refreshes itself */
  seedDay: string;
  profile: Profile;
  prefs: Prefs;
  appointments: Appointment[];
  medications: Medication[];
  /** doses[date][medicationId] */
  doses: Record<string, Record<string, DoseState>>;
  /** what the visitor logged towards today's goals, by date */
  goalLog: Record<string, GoalLog>;
  viewedRecords: string[];
  reviewedLabs: string[];
  notices: Notice[];
  seq: number;
}

const KEY = 'vitalora:demo:v1';
const STALE_AFTER_DAYS = 10;

export const initialState = (): DemoState => ({
  v: 1,
  seedDay: TODAY,
  profile: seedProfile(),
  prefs: { remindAppointments: true, remindMedications: true, labAlerts: true, wellnessTips: false, largeText: false, hideValues: false },
  appointments: seedAppointments(),
  medications: seedMedications(),
  doses: { [TODAY]: { 'med-1': 'taken', 'med-2': 'taken' } },
  goalLog: {},
  viewedRecords: RECORDS.slice(3).map((r) => r.id),
  reviewedLabs: ['lab-3', 'lab-4'],
  notices: seedNotices(),
  seq: 0,
});

export type Action =
  | { type: 'profile'; profile: Profile }
  | { type: 'pref'; key: keyof Prefs; value: boolean }
  | { type: 'appointment/create'; doctorId: string; visit: VisitType; date: string; time: string; reason: string }
  | { type: 'appointment/reschedule'; id: string; date: string; time: string }
  | { type: 'appointment/cancel'; id: string }
  | { type: 'medication/add'; name: string; dose: string; time: string; schedule: Medication['schedule'] }
  | { type: 'medication/remove'; id: string }
  | { type: 'medication/reminders'; id: string; value: boolean }
  | { type: 'dose'; id: string; state: DoseState | null }
  | { type: 'goal/log'; goal: Exclude<GoalId, 'sleep'>; amount: number }
  | { type: 'record/viewed'; id: string }
  | { type: 'lab/reviewed'; id: string; value: boolean }
  | { type: 'notice/read'; id: string }
  | { type: 'notice/readAll' }
  | { type: 'notice/dismiss'; id: string }
  | { type: 'reset' };

const note = (s: DemoState, n: Omit<Notice, 'id' | 'at' | 'read'>): Notice => ({ ...n, id: `n-sim-${s.seq + 1}`, at: NOW, read: false });

export function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'profile':
      return { ...state, profile: a.profile };
    case 'pref':
      return { ...state, prefs: { ...state.prefs, [a.key]: a.value } };
    case 'appointment/create': {
      const d = doctor(a.doctorId);
      if (!d) return state;
      const apt: Appointment = { id: `apt-sim-${state.seq + 1}`, doctorId: a.doctorId, type: a.visit, date: a.date, time: a.time, reason: a.reason, status: 'requested' };
      return { ...state, seq: state.seq + 1, appointments: [...state.appointments, apt], notices: [note(state, { kind: 'appointment', to: 'appointments', title: 'Visit request received', body: `${d.name} — a simulated request, no clinic was contacted.` }), ...state.notices] };
    }
    case 'appointment/reschedule': {
      const apt = state.appointments.find((x) => x.id === a.id);
      const d = apt && doctor(apt.doctorId);
      if (!apt || !d) return state;
      return { ...state, seq: state.seq + 1, appointments: state.appointments.map((x) => (x.id === a.id ? { ...x, date: a.date, time: a.time } : x)), notices: [note(state, { kind: 'appointment', to: 'appointments', title: 'Visit rescheduled', body: `Your visit with ${d.name} has a new time.` }), ...state.notices] };
    }
    case 'appointment/cancel': {
      const apt = state.appointments.find((x) => x.id === a.id);
      const d = apt && doctor(apt.doctorId);
      if (!apt || !d || apt.status === 'cancelled') return state;
      return { ...state, seq: state.seq + 1, appointments: state.appointments.map((x) => (x.id === a.id ? { ...x, status: 'cancelled' as const } : x)), notices: [note(state, { kind: 'appointment', to: 'appointments', title: 'Visit cancelled', body: `Your visit with ${d.name} was cancelled.` }), ...state.notices] };
    }
    case 'medication/add': {
      const med: Medication = { id: `med-sim-${state.seq + 1}`, name: a.name, dose: a.dose, time: a.time, schedule: a.schedule, reminders: true };
      return { ...state, seq: state.seq + 1, medications: [...state.medications, med].sort((x, y) => x.time.localeCompare(y.time)) };
    }
    case 'medication/remove':
      return { ...state, medications: state.medications.filter((m) => m.id !== a.id) };
    case 'medication/reminders':
      return { ...state, medications: state.medications.map((m) => (m.id === a.id ? { ...m, reminders: a.value } : m)) };
    case 'dose': {
      const day = { ...(state.doses[TODAY] ?? {}) };
      if (a.state) day[a.id] = a.state;
      else delete day[a.id];
      return { ...state, doses: { ...state.doses, [TODAY]: day } };
    }
    case 'goal/log': {
      const before = todayProgress(state);
      const log = { ...(state.goalLog[TODAY] ?? {}) };
      log[a.goal] = Math.max(0, (log[a.goal] ?? 0) + a.amount);
      const next = { ...state, goalLog: { ...state.goalLog, [TODAY]: log } };
      const after = todayProgress(next);
      const reached = before[a.goal].share < 1 && after[a.goal].share >= 1;
      if (!reached) return next;
      return { ...next, seq: state.seq + 1, notices: [note(state, { kind: 'goal', to: 'health', title: `Goal reached: ${GOALS[a.goal].label}`, body: 'Nicely done. That is one more of today’s goals complete.' }), ...state.notices] };
    }
    case 'record/viewed':
      return state.viewedRecords.includes(a.id) ? state : { ...state, viewedRecords: [...state.viewedRecords, a.id] };
    case 'lab/reviewed':
      return { ...state, reviewedLabs: a.value ? [...new Set([...state.reviewedLabs, a.id])] : state.reviewedLabs.filter((x) => x !== a.id) };
    case 'notice/read':
      return { ...state, notices: state.notices.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'notice/readAll':
      return { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) };
    case 'notice/dismiss':
      return { ...state, notices: state.notices.filter((n) => n.id !== a.id) };
    case 'reset':
      return initialState();
  }
}

/* -------------------------------------------------------------------- selectors */
export interface GoalProgress {
  id: GoalId;
  value: number;
  target: number;
  share: number;
  done: boolean;
}

/** Today's goals: the sample day so far, plus whatever the visitor logged. */
export function todayProgress(state: Pick<DemoState, 'goalLog'>): Record<GoalId, GoalProgress> {
  const m = dayMetrics(TODAY);
  const log = state.goalLog[TODAY] ?? {};
  // the day is still in progress: start from a share of the sample day's totals
  const value: Record<GoalId, number> = {
    steps: Math.round((m.steps * 0.58) / 10) * 10 + (log.steps ?? 0),
    sleep: sleepTotal(m.sleep),
    water: Math.min(4, m.water) + (log.water ?? 0),
    mindful: Math.min(4, m.mindful) + (log.mindful ?? 0),
    active: Math.round(m.activeMin * 0.55) + (log.active ?? 0),
  };
  return Object.fromEntries(
    (Object.keys(GOALS) as GoalId[]).map((id) => {
      const share = Math.min(1, value[id] / GOALS[id].target);
      return [id, { id, value: value[id], target: GOALS[id].target, share, done: share >= 1 }];
    }),
  ) as Record<GoalId, GoalProgress>;
}

/** Today's wellness index, moving as goals are logged. */
export function todayWellness(state: Pick<DemoState, 'goalLog'>) {
  const p = todayProgress(state);
  const m = dayMetrics(TODAY);
  return wellness({ steps: p.steps.value, activeMin: p.active.value, water: p.water.value, mindful: p.mindful.value, sleep: m.sleep });
}

export const isUpcoming = (a: Appointment) => a.date >= TODAY && (a.status === 'confirmed' || a.status === 'requested');
export function upcoming(state: Pick<DemoState, 'appointments'>) {
  return state.appointments.filter(isUpcoming).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
}
export function past(state: Pick<DemoState, 'appointments'>) {
  return state.appointments.filter((a) => !isUpcoming(a)).sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time));
}
/** Times a doctor is already seeing this patient on a date, so the same slot is not offered twice. */
export function takenTimes(state: Pick<DemoState, 'appointments'>, doctorId: string, date: string, except?: string) {
  return state.appointments.filter((a) => a.doctorId === doctorId && a.date === date && a.status !== 'cancelled' && a.id !== except).map((a) => a.time);
}

export interface Dose {
  med: Medication;
  state: DoseState | null;
}
export function dosesOn(state: Pick<DemoState, 'medications' | 'doses'>, date = TODAY): Dose[] {
  return state.medications.filter((m) => dueOn(m, date)).map((med) => ({ med, state: state.doses[date]?.[med.id] ?? null }));
}
/** Share of doses taken on each of the last seven days. Earlier days are sample history; today is live. */
export function adherenceWeek(state: Pick<DemoState, 'medications' | 'doses'>) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(TODAY, i - 6);
    const due = state.medications.filter((m) => dueOn(m, date));
    if (date === TODAY) {
      const taken = due.filter((m) => state.doses[date]?.[m.id] === 'taken').length;
      return { date, due: due.length, taken };
    }
    const taken = due.filter((m) => hash01(`${m.id}|${date}`) > 0.14).length;
    return { date, due: due.length, taken };
  });
}

export const unreadCount = (state: Pick<DemoState, 'notices'>) => state.notices.filter((n) => !n.read).length;
export const newLabs = (state: Pick<DemoState, 'reviewedLabs'>) => LABS.filter((l) => !l.pending && !state.reviewedLabs.includes(l.id));

/* ------------------------------------------------------------------ persistence */
function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw) as DemoState;
    if (saved?.v !== 1 || !Array.isArray(saved.appointments) || !Array.isArray(saved.medications)) return initialState();
    if (Math.abs(diffDays(TODAY, saved.seedDay)) > STALE_AFTER_DAYS) return initialState();
    const base = initialState();
    return { ...base, ...saved, prefs: { ...base.prefs, ...saved.prefs }, profile: { ...base.profile, ...saved.profile } };
  } catch {
    return initialState();
  }
}

interface DemoValue {
  state: DemoState;
  dispatch: (a: Action) => void;
}
const DemoContext = createContext<DemoValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, raw] = useReducer(reducer, undefined, load);
  const dispatch = useCallback((a: Action) => raw(a), []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private mode: the demo simply does not persist */
    }
  }, [state]);
  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <DemoContext value={value}>{children}</DemoContext>;
}

export function useDemo() {
  const ctx = use(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}
export type { PortalPage };
