// The simulated player hub. Everything in it runs on the made-up player in the demo store.
import { Board } from '../components/esports/Board';
import type { HubPage } from '../lib/router';
import { Alerts } from './pages/Alerts';
import { Badges } from './pages/Badges';
import { Events } from './pages/Events';
import { History } from './pages/History';
import { Profile } from './pages/Profile';
import { Stats } from './pages/Stats';
import { Shell } from './Shell';

function Ladder() {
  return (
    <div className="cut bg-panel p-4 [--c:18px] sm:p-6">
      <Board variant="hub" />
    </div>
  );
}

const PAGES: Record<HubPage, () => React.ReactNode> = {
  profile: Profile,
  stats: Stats,
  tournaments: Events,
  matches: History,
  achievements: Badges,
  leaderboard: Ladder,
  notifications: Alerts,
};

export default function Hub({ page }: { page: HubPage }) {
  const Page = PAGES[page];
  return (
    <Shell page={page}>
      <Page />
    </Shell>
  );
}
