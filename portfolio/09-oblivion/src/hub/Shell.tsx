// The frame around every hub page: a command bar across the top, the player's card down the side on wide
// screens, and a tab bar on small ones.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AVATAR_TINTS, Avatar, Crest } from '../components/esports/Crest';
import { useOverlay } from '../components/esports/Overlays';
import { Icon, type IconName } from '../components/ui/Icon';
import { Dialog, Meter, SNAP } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { game } from '../data/games';
import { MY_MATCHES, MY_POINTS, summarise } from '../data/me';
import { team } from '../data/teams';
import { SIM_MATCHES } from '../data/tournaments';
import { number, pct } from '../lib/format';
import { Link, hubPath, useRouter, type HubPage } from '../lib/router';
import { claimable, levelOf, unreadCount, useDemo, xpOf } from '../store/demo';

export const HUB_NAV: { page: HubPage; label: string; short: string; icon: IconName; text: string }[] = [
  { page: 'profile', label: 'Profile', short: 'Profile', icon: 'user', text: 'Your card, level and what is next' },
  { page: 'stats', label: 'Statistics', short: 'Stats', icon: 'chart', text: 'Points, skills and performance by title' },
  { page: 'tournaments', label: 'Tournaments', short: 'Events', icon: 'trophy', text: 'Your entries, open sign-ups and brackets' },
  { page: 'matches', label: 'Match history', short: 'Matches', icon: 'swords', text: 'Every match this season, filterable' },
  { page: 'achievements', label: 'Achievements', short: 'Badges', icon: 'medal', text: 'Claim badges and pin your best' },
  { page: 'leaderboard', label: 'Leaderboard', short: 'Ladder', icon: 'signal', text: 'The season ladder and where you stand' },
  { page: 'notifications', label: 'Notifications', short: 'Alerts', icon: 'bell', text: 'Invites, reminders and reports' },
];
const TABS: HubPage[] = ['profile', 'stats', 'matches', 'tournaments'];

export function Shell({ page, children }: { page: HubPage; children: ReactNode }) {
  const { state } = useDemo();
  const { navigate } = useRouter();
  const { open } = useOverlay();
  const [more, setMore] = useState(false);
  const main = useRef<HTMLElement>(null);
  const shown = useRef(page);
  const here = HUB_NAV.find((n) => n.page === page)!;
  const index = HUB_NAV.indexOf(here);
  const unread = unreadCount(state);
  const ready = claimable(state).length;
  const xp = xpOf(state);
  const lv = levelOf(xp);
  const me = summarise(MY_MATCHES);
  const sim = SIM_MATCHES[0];
  const tint = AVATAR_TINTS[state.profile.tint];
  const badge: Partial<Record<HubPage, number>> = { notifications: unread, achievements: ready };

  useEffect(() => {
    document.title = `${here.label} · Oblivion player hub (concept)`;
    window.scrollTo(0, 0);
    // only when the page really changed: on arrival the skip link stays the first stop
    if (shown.current !== page) main.current?.focus({ preventScroll: true });
    shown.current = page;
    return () => {
      document.title = 'OBLIVION — Enter the next level';
    };
  }, [here.label, page]);

  return (
    <div className="min-h-dvh bg-void" data-testid="hub" data-page={page}>
      <a href="#hub-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:bg-acid focus:px-5 focus:py-3 focus:font-semibold focus:text-void">
        Skip to content
      </a>
      <div className="gridlines pointer-events-none fixed inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,#000,transparent_60%)]" aria-hidden />
      <div className="glow-volt pointer-events-none fixed -right-[20%] -top-[30%] h-[80vh] w-[70vw] opacity-30" aria-hidden />

      {/* command bar */}
      <header className="sticky top-0 z-40 bg-void/92 backdrop-blur-md">
        <div className="flex h-16 items-center gap-4 px-[clamp(1rem,3vw,2.5rem)]">
          <Link to="/" aria-label="Oblivion, back to the website" className="flex-none">
            <Logo compact className="sm:hidden" />
            <Logo className="max-sm:hidden" />
          </Link>
          <p className="tag tag-gold flex-none max-[22rem]:hidden">Player hub · simulated</p>
          <nav aria-label="Hub sections" className="ml-2 hidden min-w-0 flex-1 xl:block">
            <ul className="flex">
              {HUB_NAV.map((n, i) => {
                const on = n.page === page;
                const count = badge[n.page];
                return (
                  <li key={n.page}>
                    <Link to={hubPath(n.page)} aria-current={on ? 'page' : undefined} className={`label group relative flex h-16 items-center gap-1.5 whitespace-nowrap px-2.5 transition-colors 2xl:px-3.5 ${on ? 'text-bone' : 'text-mist hover:text-bone'}`}>
                      <span className={on ? 'text-acid' : 'text-dim group-hover:text-acid'} aria-hidden>
                        0{i + 1}
                      </span>
                      <span className="3xl:hidden">{n.short}</span>
                      <span className="max-3xl:hidden">{n.label}</span>
                      {!!count && <span className="nums grid h-4 min-w-4 place-items-center bg-rage px-1 text-[0.625rem] font-bold text-void">{count}</span>}
                      {on && <motion.span layoutId="hub-nav" className="absolute inset-x-3 bottom-0 h-0.5 bg-acid" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ml-auto flex flex-none items-center gap-2">
            <Link to={hubPath('notifications')} aria-label={`Notifications, ${unread} unread`} className="relative grid h-11 w-11 place-items-center bg-white/6 text-bone transition-colors hover:bg-white/12 xl:hidden" data-testid="bell">
              <Icon name="bell" />
              {unread > 0 && <span className="nums absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center bg-rage px-1 text-[0.6875rem] font-bold text-void">{unread}</span>}
            </Link>
            <Link to="/" className="btn btn-line btn-sm max-md:hidden xl:max-[1400px]:hidden">
              <Icon name="arrowLeft" className="h-4 w-4" /> Website
            </Link>
            <Link to={hubPath('profile')} aria-label={`Your profile: ${state.profile.handle}`} className="flex items-center gap-2.5 bg-white/6 py-1 pl-1 pr-3 transition-colors hover:bg-white/12" data-testid="chip">
              <Avatar handle={state.profile.handle} color={tint} className="h-9 w-9" label="" />
              <span className="max-sm:hidden">
                <span className="title block text-base leading-none" data-testid="chip-handle">
                  {state.profile.handle}
                </span>
                <span className="label text-acid">LV {lv.level}</span>
              </span>
            </Link>
          </div>
        </div>
        <div className="h-px bg-line" />
      </header>

      <div className="relative mx-auto grid max-w-[104rem] grid-cols-1 gap-6 px-[clamp(1rem,3vw,2.5rem)] pb-32 pt-6 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-8 xl:pb-14">
        {/* the player's card */}
        <aside className="hidden xl:block" aria-label="Your player card">
          <div className="sticky top-[5.5rem] grid grid-cols-1 gap-3">
            <div className="cut relative isolate overflow-hidden bg-panel [--c:20px]" data-testid="rail">
              <div className="pointer-events-none absolute -right-10 -top-10 -z-10 h-48 w-48 opacity-50" style={{ background: `radial-gradient(closest-side, ${tint}, transparent)` }} aria-hidden />
              <div className="p-5">
                <Avatar handle={state.profile.handle} color={tint} className="h-24 w-24" label="Your avatar" />
                <p className="label mt-4 text-mist">
                  {state.profile.role} · {game(state.profile.game).tag}
                </p>
                <p className="display break-all text-[2.6rem]">{state.profile.handle}</p>
                {state.teamId ? (
                  <button type="button" onClick={() => open({ kind: 'team', id: state.teamId! })} className="label mt-1 inline-flex min-h-8 items-center gap-2 hover:underline" style={{ color: team(state.teamId).ink }}>
                    <Crest id={state.teamId} className="h-5 w-5" plain /> {team(state.teamId).name} · trial
                  </button>
                ) : (
                  <p className="label mt-1 text-mist">Free agent</p>
                )}
                <div className="mt-4">
                  <p className="label flex items-center justify-between text-mist">
                    <span>
                      Level <span className="text-acid" data-testid="rail-level">{lv.level}</span>
                    </span>
                    <span className="nums" data-testid="rail-xp">
                      {number(lv.into)} / 1,000 XP
                    </span>
                  </p>
                  <div className="mt-1.5">
                    <Meter value={lv.share} label="Progress to the next level" />
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ['Points', number(MY_POINTS)],
                    ['Win rate', pct(me.winRate, 0)],
                    ['K/D', me.kd.toFixed(2)],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-void/70 px-1 py-2 shadow-[inset_0_0_0_1px_var(--color-line)]">
                      <dd className="figure text-xl">{v}</dd>
                      <dt className="label mt-0.5 text-mist">{k}</dt>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="hazard h-1.5 text-volt/60" aria-hidden />
            </div>

            {sim && sim.a && sim.b && (
              <button type="button" onClick={() => open({ kind: 'match', id: sim.id })} className="cut block bg-panel p-4 text-left transition-colors hover:bg-panel-2 [--c:14px]">
                <span className="label flex items-center gap-2 text-rage-hi">
                  <span className="h-2 w-2 bg-rage" style={{ animation: 'blink 1.2s steps(1) infinite' }} /> Simulated match
                </span>
                <span className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Crest id={sim.a} className="h-8 w-8" />
                    <span className="title">{team(sim.a).tag}</span>
                  </span>
                  <span className="figure text-2xl">
                    {sim.scoreA}
                    <span className="px-1 text-dim">:</span>
                    {sim.scoreB}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="title">{team(sim.b).tag}</span>
                    <Crest id={sim.b} className="h-8 w-8" />
                  </span>
                </span>
              </button>
            )}
            <p className="text-[0.8125rem] leading-relaxed text-mist">Everything in the hub is concept data for a made-up player. Nothing you do here leaves this browser.</p>
          </div>
        </aside>

        <main id="hub-main" ref={main} tabIndex={-1} className="min-w-0 outline-none">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div className="min-w-0">
              <p className="label flex items-center gap-3 text-mist">
                <span className="bg-acid px-1.5 py-0.5 text-void">HUB.0{index + 1}</span>
                <span className="h-px w-8 bg-line-2" aria-hidden />
                {here.text}
              </p>
              <h1 className="display mt-3 text-[clamp(3rem,8vw,5.5rem)]" data-testid="page-title">
                {here.label}
              </h1>
            </div>
          </div>
          <div className="mt-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={page} initial={{ opacity: 0, clipPath: 'inset(0 0 12% 0)', y: 10 }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)', y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: SNAP }}>
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="mt-10 flex items-start gap-2 border-t border-line pt-5 text-[0.8125rem] leading-relaxed text-mist xl:hidden">
            <span className="tag tag-plain mt-px flex-none">Concept</span>
            Everything in the hub is simulated data for a made-up player. Nothing you do here leaves this browser.
          </p>
        </main>
      </div>

      {/* tab bar on small screens */}
      <nav aria-label="Hub sections" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line-2 bg-void/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md xl:hidden">
        {TABS.map((tpage) => {
          const n = HUB_NAV.find((x) => x.page === tpage)!;
          const on = tpage === page;
          return (
            <Link key={tpage} to={hubPath(tpage)} aria-current={on ? 'page' : undefined} aria-label={n.label} className={`label relative flex min-h-[3.75rem] flex-col items-center justify-center gap-1 ${on ? 'text-acid' : 'text-mist'}`}>
              {on && <motion.span layoutId="hub-tab" className="absolute inset-x-3 top-0 h-0.5 bg-acid" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              <Icon name={n.icon} />
              {n.short}
            </Link>
          );
        })}
        <button type="button" onClick={() => setMore(true)} aria-label="More sections" aria-current={!TABS.includes(page) ? 'page' : undefined} className={`label relative flex min-h-[3.75rem] flex-col items-center justify-center gap-1 ${!TABS.includes(page) ? 'text-acid' : 'text-mist'}`}>
          {!TABS.includes(page) && <span className="absolute inset-x-3 top-0 h-0.5 bg-acid" />}
          <Icon name="more" />
          More
          {ready + unread > 0 && <span className="absolute right-[26%] top-2 h-2 w-2 bg-rage" aria-hidden />}
        </button>
      </nav>

      <Dialog open={more} onClose={() => setMore(false)} title="More">
        <ul className="grid grid-cols-1 gap-2">
          {HUB_NAV.filter((n) => !TABS.includes(n.page)).map((n) => (
            <li key={n.page}>
              <button
                type="button"
                onClick={() => {
                  setMore(false);
                  navigate(hubPath(n.page));
                }}
                aria-current={n.page === page ? 'page' : undefined}
                className="flex w-full items-center gap-3.5 bg-abyss p-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2 aria-[current]:shadow-[inset_0_0_0_1px_var(--color-acid)]"
              >
                <span className="grid h-11 w-11 flex-none place-items-center bg-white/6 text-volt-hi">
                  <Icon name={n.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="title block text-lg">{n.label}</span>
                  <span className="block truncate text-[0.8125rem] text-mist">{n.text}</span>
                </span>
                {!!badge[n.page] && <span className="nums grid h-5 min-w-5 place-items-center bg-rage px-1 text-xs font-bold text-void">{badge[n.page]}</span>}
                <Icon name="chevronRight" className="h-4 w-4 flex-none text-mist" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 pl-1">
          <Link to="/" className="btn btn-line">
            <Icon name="arrowLeft" className="h-4 w-4" /> Back to the website
          </Link>
        </div>
      </Dialog>

    </div>
  );
}
