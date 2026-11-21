// The simulated patient portal. Everything in it runs on the sample patient in the demo store.
import type { PortalPage } from '../data/patient';
import { Appointments } from './pages/Appointments';
import { Health } from './pages/Health';
import { Labs } from './pages/Labs';
import { Medications } from './pages/Medications';
import { Overview } from './pages/Overview';
import { Profile } from './pages/Profile';
import { Records } from './pages/Records';
import { Shell } from './Shell';

const PAGES: Record<PortalPage, () => React.ReactNode> = {
  overview: Overview,
  appointments: Appointments,
  records: Records,
  labs: Labs,
  health: Health,
  medications: Medications,
  profile: Profile,
};

export default function Portal({ page }: { page: PortalPage }) {
  const Page = PAGES[page];
  return (
    <Shell page={page}>
      <Page />
    </Shell>
  );
}
