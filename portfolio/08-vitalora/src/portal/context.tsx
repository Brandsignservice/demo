// What the portal pages share: moving between pages, opening the booking dialog and handing a
// record, report or visit to the page that shows it.
import { createContext, use } from 'react';
import type { BookingPreset } from '../components/care/BookingFlow';
import type { IconName } from '../components/ui/Icon';
import type { PortalPage } from '../data/patient';

export type Intent = { kind: 'lab' | 'record' | 'reschedule'; id: string };

export interface PortalValue {
  page: PortalPage;
  go: (page: PortalPage) => void;
  book: (preset?: BookingPreset) => void;
  /** go to the page that owns the item and open it there */
  open: (intent: Intent) => void;
  /** the item a page should open when it appears; reading it clears it */
  take: (kind: Intent['kind']) => string | null;
  /** hides a health value when the visitor asked for privacy */
  mask: (value: string | number) => string;
  hidden: boolean;
}

export const PortalContext = createContext<PortalValue | null>(null);
export function usePortal() {
  const ctx = use(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside the portal');
  return ctx;
}

export const NAV: { page: PortalPage; label: string; short: string; icon: IconName; text: string }[] = [
  { page: 'overview', label: 'Overview', short: 'Home', icon: 'home', text: 'Your day at a glance' },
  { page: 'appointments', label: 'Appointments', short: 'Visits', icon: 'calendar', text: 'Upcoming and past visits' },
  { page: 'records', label: 'Medical records', short: 'Records', icon: 'folder', text: 'Summaries, prescriptions and documents' },
  { page: 'labs', label: 'Lab reports', short: 'Labs', icon: 'flask', text: 'Results shown against their ranges' },
  { page: 'health', label: 'Health activity', short: 'Health', icon: 'pulse', text: 'Activity, sleep, heart rate and goals' },
  { page: 'medications', label: 'Medications', short: 'Meds', icon: 'pill', text: 'Today’s checklist and your reminders' },
  { page: 'profile', label: 'Profile & settings', short: 'Profile', icon: 'user', text: 'Your details and preferences' },
];
