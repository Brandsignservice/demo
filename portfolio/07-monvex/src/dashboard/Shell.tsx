import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FundDialog, GoalDialog } from '../components/bank/GoalDialogs';
import { Icon, type IconName } from '../components/ui/Icon';
import { EASE } from '../components/ui/kit';
import { Logo, Mark } from '../components/ui/Logo';
import { plan } from '../data/plans';
import { DEMO_TODAY } from '../data/seed';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { dayLong, weekday } from '../lib/format';
import { Link, dashPath, useRouter } from '../lib/router';
import { useDemo, type DashPage } from '../store/demo';
import { NotificationsPanel } from './NotificationsPanel';
import { TxnDrawer } from './TxnDrawer';
import { useDash } from './ui';

const NAV: { page: DashPage; label: string; icon: IconName }[] = [
  { page: 'overview', label: 'Overview', icon: 'grid' },
  { page: 'transactions', label: 'Transactions', icon: 'list' },
  { page: 'cards', label: 'Cards', icon: 'card' },
  { page: 'analytics', label: 'Analytics', icon: 'chart' },
  { page: 'goals', label: 'Goals', icon: 'target' },
  { page: 'settings', label: 'Settings', icon: 'sliders' },
];
const TITLES: Record<DashPage, string> = { overview: 'Overview', transactions: 'Transactions', cards: 'Cards', analytics: 'Analytics', goals: 'Goals', settings: 'Settings' };

function Sidebar({ page }: { page: DashPage }) {
  const { state } = useDemo();
  const { collapsed, setCollapsed } = useDash();
  const wide = useMediaQuery('(min-width: 1024px)');
  const rail = collapsed || !wide;

  return (
    <aside className="on-dark sticky top-0 z-40 hidden h-dvh flex-none flex-col overflow-hidden bg-night text-white transition-[width] duration-300 ease-[var(--ease-out-quint)] md:flex" style={{ width: rail ? '4.75rem' : '15.5rem' }} aria-label="Sidebar">
      <div className="flex h-[4.5rem] flex-none items-center px-[1.125rem]">
        <Link to="/" aria-label="Monvex — back to the website" className="rounded-xl">
          <Logo compact={rail} />
        </Link>
      </div>

      <nav aria-label="Dashboard" className="mt-2 flex-1 px-3">
        <ul className="grid gap-1">
          {NAV.map((item) => {
            const on = item.page === page;
            return (
              <li key={item.page}>
                <Link to={dashPath(item.page)} aria-current={on ? 'page' : undefined} aria-label={rail ? item.label : undefined} title={rail ? item.label : undefined} className={`relative flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[0.9375rem] font-medium transition-colors ${on ? 'text-volt' : 'text-white/65 hover:bg-white/[0.06] hover:text-white'}`}>
                  {on && <motion.span layoutId="side-active" className="absolute inset-0 rounded-2xl bg-white/[0.09]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <Icon name={item.icon} className="relative h-5 w-5 flex-none" />
                  <span className={`relative whitespace-nowrap transition-opacity duration-200 ${rail ? 'opacity-0' : 'opacity-100'}`}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex-none px-3 pb-4">
        <div className={`mb-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-opacity duration-200 ${rail ? 'pointer-events-none h-0 overflow-hidden border-0 p-0 opacity-0' : 'opacity-100'}`}>
          <p className="flex items-center gap-2 text-[0.8125rem] font-semibold">
            <span className="h-2 w-2 rounded-full bg-volt" style={{ animation: 'pulse-dot 2.4s ease-out infinite' }} />
            Demo mode
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60">Every account, balance and transaction here is simulated. Nothing connects to a real bank.</p>
          <p className="mt-2.5 text-xs text-white/60">
            Plan: <span className="font-semibold text-white">{plan(state.plan).name}</span>
          </p>
        </div>
        <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} className="hidden h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-[0.9375rem] font-medium text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white lg:flex">
          <Icon name="sidebar" className="h-5 w-5 flex-none" />
          <span className={`whitespace-nowrap transition-opacity duration-200 ${rail ? 'opacity-0' : ''}`}>Collapse</span>
        </button>
        <Link to="/" aria-label={rail ? 'Back to website' : undefined} title={rail ? 'Back to website' : undefined} className="flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[0.9375rem] font-medium text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white">
          <Icon name="logout" className="h-5 w-5 flex-none" />
          <span className={`whitespace-nowrap transition-opacity duration-200 ${rail ? 'opacity-0' : ''}`}>Back to website</span>
        </Link>
      </div>
    </aside>
  );
}

function Topbar({ page }: { page: DashPage }) {
  const { state, dispatch, unread } = useDemo();
  const { filters, setFilters, setNoticesOpen } = useDash();
  const { navigate } = useRouter();
  const initials = state.profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[4.5rem] flex-none items-center gap-2.5 border-b border-line bg-mist/92 px-4 backdrop-blur-sm md:gap-3 md:px-6 lg:px-8">
      <Link to="/" aria-label="Monvex — back to the website" className="rounded-xl md:hidden">
        <Mark className="h-9 w-9" tile="var(--color-forest)" line="var(--color-volt)" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="title truncate text-[1.25rem] md:text-[1.4rem]">{TITLES[page]}</h1>
        <p className="hidden truncate text-[0.8125rem] text-fog sm:block">
          {weekday(DEMO_TODAY)}, {dayLong(DEMO_TODAY)} · simulated account
        </p>
      </div>

      <form
        role="search"
        className="relative hidden lg:block"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(dashPath('transactions'));
        }}
      >
        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fog" />
        <input
          type="search"
          aria-label="Search transactions"
          placeholder="Search transactions"
          value={filters.q}
          onChange={(e) => {
            setFilters({ q: e.target.value });
            if (page !== 'transactions' && e.target.value) navigate(dashPath('transactions'));
          }}
          className="field !min-h-10 w-56 !rounded-full !pl-10 xl:w-72"
        />
      </form>
      <Link to={dashPath('transactions')} aria-label="Search transactions" className="grid h-10 w-10 flex-none place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink/40 lg:hidden">
        <Icon name="search" className="h-[1.125rem] w-[1.125rem]" />
      </Link>

      <button type="button" onClick={() => dispatch({ type: 'pref', key: 'hideBalances', value: !state.prefs.hideBalances })} aria-pressed={state.prefs.hideBalances} aria-label={state.prefs.hideBalances ? 'Show balances' : 'Hide balances'} className="grid h-10 w-10 flex-none place-items-center rounded-full border border-line bg-white transition-colors hover:border-ink/40">
        <Icon name={state.prefs.hideBalances ? 'eyeOff' : 'eye'} className="h-[1.125rem] w-[1.125rem]" />
      </button>
      <button type="button" onClick={() => setNoticesOpen(true)} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-haspopup="dialog" className="relative grid h-10 w-10 flex-none place-items-center rounded-full border border-line bg-white transition-colors hover:border-ink/40">
        <Icon name="bell" className="h-[1.125rem] w-[1.125rem]" />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span key="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="nums absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-volt px-1 text-[0.6875rem] font-bold text-night ring-2 ring-mist">
              {unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <Link to={dashPath('settings')} aria-label={`Profile and settings for ${state.profile.name}`} className="grid h-10 w-10 flex-none place-items-center rounded-full bg-forest text-[0.8125rem] font-bold text-volt transition-transform hover:scale-105">
        {initials || 'M'}
      </Link>
    </header>
  );
}

function BottomNav({ page }: { page: DashPage }) {
  return (
    <nav aria-label="Dashboard" className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 text-white md:hidden">
      <ul className="grid grid-cols-5">
        {NAV.slice(0, 5).map((item) => {
          const on = item.page === page;
          return (
            <li key={item.page}>
              <Link to={dashPath(item.page)} aria-current={on ? 'page' : undefined} className={`relative flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[0.6875rem] font-semibold transition-colors ${on ? 'text-volt' : 'text-white/60'}`}>
                {on && <motion.span layoutId="tab-active" className="absolute inset-x-2 inset-y-0.5 rounded-2xl bg-white/[0.09]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <Icon name={item.icon} className="relative h-5 w-5" />
                <span className="relative">{item.label === 'Transactions' ? 'Activity' : item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Shell({ page, children }: { page: DashPage; children: ReactNode }) {
  const { state } = useDemo();
  const { goalDialog, setGoalDialog } = useDash();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = `${TITLES[page]} · Monvex demo`;
    window.scrollTo(0, 0);
    return () => {
      document.title = 'MONVEX — Banking, Reimagined';
    };
  }, [page]);

  const editing = goalDialog?.mode === 'edit' ? state.goals.find((g) => g.id === goalDialog.id) : undefined;

  return (
    <div className="flex min-h-dvh bg-mist">
      <a href="#dash-main" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <Sidebar page={page} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar page={page} />
        <main id="dash-main" ref={main} tabIndex={-1} className="flex-1 px-4 pb-28 pt-4 outline-none md:px-6 md:pb-10 md:pt-6 lg:px-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={page} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: EASE }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <BottomNav page={page} />
      <NotificationsPanel />
      <TxnDrawer />
      <GoalDialog open={goalDialog?.mode === 'create' || (goalDialog?.mode === 'edit' && !!editing)} goal={editing} onClose={() => setGoalDialog(null)} />
      <FundDialog open={goalDialog?.mode === 'fund'} goalId={goalDialog?.mode === 'fund' ? goalDialog.id : undefined} direction={goalDialog?.mode === 'fund' ? goalDialog.direction : 'add'} onClose={() => setGoalDialog(null)} />
    </div>
  );
}
