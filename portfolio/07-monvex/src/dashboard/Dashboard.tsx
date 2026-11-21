import type { DashPage } from '../store/demo';
import { Shell } from './Shell';
import { DashUIProvider } from './ui';
import Analytics from './pages/Analytics';
import Cards from './pages/Cards';
import Goals from './pages/Goals';
import Overview from './pages/Overview';
import Settings from './pages/Settings';
import Transactions from './pages/Transactions';

const PAGES: Record<DashPage, () => React.JSX.Element> = { overview: Overview, transactions: Transactions, cards: Cards, analytics: Analytics, goals: Goals, settings: Settings };

/** The simulated banking app. Loaded on demand, so the landing page never pays for it. */
export default function Dashboard({ page }: { page: DashPage }) {
  const Current = PAGES[page];
  return (
    <DashUIProvider>
      <Shell page={page}>
        <Current />
      </Shell>
    </DashUIProvider>
  );
}
