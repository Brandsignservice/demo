// The frame around every portal page: side navigation, header, mobile tab bar, notifications and booking.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookingFlow, type BookingPreset } from '../components/care/BookingFlow';
import { Icon } from '../components/ui/Icon';
import { Dialog, EASE, Ring } from '../components/ui/kit';
import { Logo, Mark } from '../components/ui/Logo';
import { RECORDS, type PortalPage } from '../data/patient';
import { TODAY, greeting } from '../lib/clock';
import { dateLong } from '../lib/format';
import { Link, portalPath, useRouter } from '../lib/router';
import { newLabs, todayWellness, unreadCount, upcoming, useDemo } from '../store/demo';
import { NAV, PortalContext, type Intent, type PortalValue } from './context';
import { Notifications } from './Notifications';

const TABS: PortalPage[] = ['overview', 'appointments', 'health', 'medications'];

export function Shell({ page, children }: { page: PortalPage; children: ReactNode }) {
  const { state, dispatch } = useDemo();
  const { navigate } = useRouter();
  const [notices, setNotices] = useState(false);
  const [more, setMore] = useState(false);
  const [booking, setBooking] = useState<{ preset?: BookingPreset; nonce: number } | null>(null);
  const intent = useRef<Intent | null>(null);
  const main = useRef<HTMLElement>(null);
  const shown = useRef(page);

  const hidden = state.prefs.hideValues;
  const unread = unreadCount(state);
  const here = NAV.find((n) => n.page === page)!;

  const go = useCallback((to: PortalPage) => navigate(portalPath(to)), [navigate]);
  const value = useMemo<PortalValue>(
    () => ({
      page,
      go,
      book: (preset) => setBooking({ preset, nonce: Date.now() }),
      open: (i) => {
        intent.current = i;
        go(i.kind === 'lab' ? 'labs' : i.kind === 'record' ? 'records' : 'appointments');
      },
      take: (kind) => {
        if (intent.current?.kind !== kind) return null;
        const id = intent.current.id;
        intent.current = null;
        return id;
      },
      mask: (v) => (hidden ? '•••' : String(v)),
      hidden,
    }),
    [page, go, hidden],
  );

  // each page gets its own title, starts at the top and, after the first, takes focus for keyboard and screen-reader users
  useEffect(() => {
    document.title = `${here.label} · Vitalora patient portal (demo)`;
    window.scrollTo(0, 0);
    // only when the page really changed: on arrival the skip link stays the first stop
    if (shown.current !== page) main.current?.focus({ preventScroll: true });
    shown.current = page;
    return () => {
      document.title = 'VITALORA — A healthier tomorrow starts today';
    };
  }, [here.label, page]);

  // "Larger text" scales everything sized in rem while the portal is open
  useEffect(() => {
    document.documentElement.classList.toggle('text-large', state.prefs.largeText);
    return () => document.documentElement.classList.remove('text-large');
  }, [state.prefs.largeText]);

  const badge: Partial<Record<PortalPage, number>> = {
    appointments: upcoming(state).length,
    labs: newLabs(state).length,
    records: RECORDS.filter((r) => !state.viewedRecords.includes(r.id)).length,
  };
  const title = page === 'overview' ? `${greeting()}, ${state.profile.preferred || 'there'}.` : here.label;
  const subtitle = page === 'overview' ? `${dateLong(TODAY)} · here is your day at a glance` : here.text;
  const initials = (state.profile.name || 'Sample Patient')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  const index = todayWellness(state);

  return (
    <PortalContext value={value}>
      <div className="min-h-dvh bg-ice" data-testid="portal" data-page={page}>
        <a href="#portal-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-deep focus:px-5 focus:py-3 focus:text-white">
          Skip to content
        </a>

        {/* side navigation */}
        <aside className="fixed inset-y-3 left-3 z-40 hidden w-[15.5rem] flex-col overflow-y-auto rounded-[2rem] bg-white p-4 shadow-[var(--shadow-soft)] no-scrollbar lg:flex" aria-label="Patient portal">
          <Link to="/" aria-label="Vitalora, back to the website" className="self-start rounded-xl">
            <Logo />
          </Link>
          <p className="tag tag-amber mt-3 self-start">Demo portal · sample data</p>
          <nav aria-label="Portal sections" className="mt-5 grid grid-cols-1 gap-1">
            {NAV.map((n) => {
              const on = n.page === page;
              const count = badge[n.page];
              return (
                <Link key={n.page} to={portalPath(n.page)} aria-current={on ? 'page' : undefined} className={`group relative flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[0.9375rem] font-semibold transition-colors duration-300 ${on ? 'text-deep' : 'text-slate hover:bg-ice hover:text-ink'}`}>
                  {on && <motion.span layoutId="portal-pill" className="absolute inset-0 rounded-2xl bg-mint-soft" transition={{ type: 'spring', stiffness: 360, damping: 32 }} />}
                  <Icon name={n.icon} className="relative h-5 w-5 flex-none" />
                  <span className="relative flex-1 truncate">{n.label}</span>
                  {!!count && n.page !== 'appointments' && <span className="tag relative bg-coral text-white">{count}</span>}
                  {!!count && n.page === 'appointments' && <span className="relative text-xs font-semibold text-slate">{count}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-6">
            <button type="button" onClick={() => go('health')} className="leaf flex w-full items-center gap-3 bg-mint-soft p-3.5 text-left transition-shadow duration-300 hover:shadow-[var(--shadow-soft)]">
              <Ring value={index} size={52} stroke={7} track="#fff" label={`Today's wellness index ${index} of 100`}>
                <span className="figure text-[0.95rem]">{hidden ? '••' : index}</span>
              </Ring>
              <span className="min-w-0 text-sm leading-snug">
                <span className="block font-semibold text-deep">Wellness today</span>
                <span className="block text-xs text-deep/75">Log a goal to move it</span>
              </span>
            </button>
            <Link to="/" className="mt-3 flex min-h-11 items-center gap-2.5 rounded-2xl px-3 text-sm font-semibold text-slate transition-colors hover:bg-ice hover:text-ink">
              <Icon name="arrowLeft" className="h-4 w-4" /> Back to website
            </Link>
          </div>
        </aside>

        <div className="lg:pl-[17rem]">
          <header className="z-30 px-4 pb-3 pt-3 sm:px-6 lg:sticky lg:top-0 lg:bg-ice/90 lg:px-8 lg:pb-4 lg:pt-5 lg:backdrop-blur">
            <div className="mx-auto flex max-w-[80rem] flex-wrap items-center gap-x-3 gap-y-4">
              <Link to="/" aria-label="Vitalora, back to the website" className="rounded-xl lg:hidden">
                <Mark className="h-10 w-10" />
              </Link>
              <p className="tag tag-amber lg:hidden">Demo · sample data</p>
              <div className="order-last w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
                <h1 className="title truncate text-[clamp(1.6rem,3.4vw,2.1rem)] max-lg:whitespace-normal" data-testid="page-title">
                  {title}
                </h1>
                <p className="truncate text-sm text-slate max-lg:whitespace-normal">{subtitle}</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <button type="button" onClick={() => value.book()} className="btn btn-deep btn-sm max-sm:hidden">
                  <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} /> Book a visit
                </button>
                <button type="button" onClick={() => dispatch({ type: 'pref', key: 'hideValues', value: !hidden })} aria-pressed={hidden} aria-label="Hide health values" title={hidden ? 'Show health values' : 'Hide health values'} className="grid h-11 w-11 place-items-center rounded-full bg-white text-deep shadow-[var(--shadow-soft)] transition-colors hover:bg-frost aria-pressed:bg-deep aria-pressed:text-white">
                  <Icon name={hidden ? 'eyeOff' : 'eye'} className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => setNotices(true)} aria-label={`Notifications, ${unread} unread`} className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-deep shadow-[var(--shadow-soft)] transition-colors hover:bg-frost" data-testid="bell">
                  <Icon name="bell" className="h-5 w-5" />
                  <AnimatePresence>
                    {unread > 0 && (
                      <motion.span key="n" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="nums absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[0.6875rem] font-bold text-white ring-2 ring-ice" data-testid="unread">
                        {unread}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
                <Link to={portalPath('profile')} aria-label={`Profile and settings for ${state.profile.name || 'the sample patient'}`} className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-mint to-sky text-sm font-bold text-deep shadow-[var(--shadow-soft)] transition-transform duration-300 hover:scale-105">
                  {initials || 'SP'}
                </Link>
              </div>
            </div>
          </header>

          <main id="portal-main" ref={main} tabIndex={-1} className="px-4 pb-32 outline-none sm:px-6 lg:px-8 lg:pb-12">
            <div className="mx-auto max-w-[80rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={page} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                  {children}
                </motion.div>
              </AnimatePresence>
              <p className="mt-8 flex items-start gap-2 text-[0.8125rem] leading-relaxed text-slate">
                <Icon name="shield" className="mt-0.5 h-4 w-4 flex-none text-teal" />
                <span>
                  Demonstration portal. The patient, professionals, appointments, records, results and analytics shown here are simulated sample data. Nothing is medical advice, and nothing you enter leaves this browser.
                </span>
              </p>
            </div>
          </main>
        </div>

        {/* tab bar on phones and tablets */}
        <nav aria-label="Portal sections" className="fixed inset-x-2.5 bottom-2.5 z-40 grid grid-cols-5 rounded-[1.75rem] bg-white p-1.5 shadow-[var(--shadow-lift)] ring-1 ring-line lg:hidden">
          {TABS.map((t) => {
            const n = NAV.find((x) => x.page === t)!;
            const on = t === page;
            return (
              <Link key={t} to={portalPath(t)} aria-current={on ? 'page' : undefined} aria-label={n.label} className={`relative flex min-h-[3.4rem] flex-col items-center justify-center gap-0.5 rounded-[1.3rem] text-[0.6875rem] font-semibold transition-colors ${on ? 'text-deep' : 'text-slate'}`}>
                {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[1.3rem] bg-mint-soft" transition={{ type: 'spring', stiffness: 360, damping: 32 }} />}
                <Icon name={n.icon} className="relative h-5 w-5" />
                <span className="relative">{n.short}</span>
              </Link>
            );
          })}
          <button type="button" onClick={() => setMore(true)} aria-label="More sections" aria-current={!TABS.includes(page) ? 'page' : undefined} className={`relative flex min-h-[3.4rem] flex-col items-center justify-center gap-0.5 rounded-[1.3rem] text-[0.6875rem] font-semibold ${!TABS.includes(page) ? 'bg-mint-soft text-deep' : 'text-slate'}`}>
            <Icon name="more" className="h-5 w-5" />
            <span>More</span>
          </button>
        </nav>

        <Dialog open={more} onClose={() => setMore(false)} title="More">
          <ul className="grid grid-cols-1 gap-2">
            {NAV.filter((n) => !TABS.includes(n.page)).map((n) => (
              <li key={n.page}>
                <button
                  type="button"
                  onClick={() => {
                    setMore(false);
                    go(n.page);
                  }}
                  aria-current={n.page === page ? 'page' : undefined}
                  className="flex w-full items-center gap-3.5 rounded-3xl bg-ice p-3 text-left transition-colors hover:bg-frost aria-[current]:bg-mint-soft"
                >
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-white text-teal">
                    <Icon name={n.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{n.label}</span>
                    <span className="block truncate text-[0.8125rem] text-slate">{n.text}</span>
                  </span>
                  {!!badge[n.page] && <span className="tag bg-coral text-white">{badge[n.page]}</span>}
                  <Icon name="chevronRight" className="h-4 w-4 flex-none text-slate" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMore(false);
                value.book();
              }}
              className="btn btn-deep"
            >
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} /> Book a visit
            </button>
            <Link to="/" className="btn btn-soft">
              <Icon name="arrowLeft" className="h-4 w-4" /> Back to website
            </Link>
          </div>
        </Dialog>

        <Notifications open={notices} onClose={() => setNotices(false)} />

        <Dialog open={!!booking} onClose={() => setBooking(null)} title="Book a visit" width="sm:max-w-3xl">
          {booking && (
            <BookingFlow
              key={booking.nonce}
              preset={booking.preset}
              variant="dialog"
              onViewPortal={() => {
                setBooking(null);
                go('appointments');
              }}
            />
          )}
        </Dialog>
      </div>
    </PortalContext>
  );
}
