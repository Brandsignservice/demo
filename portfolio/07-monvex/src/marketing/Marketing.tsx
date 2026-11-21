import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Icon } from '../components/ui/Icon';
import { CATEGORIES } from '../data/categories';
import { goalProgress } from '../data/selectors';
import { money } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { CardsShowcase } from './CardsShowcase';
import { GoalsLab } from './GoalsLab';
import { Hero } from './Hero';
import { Nav } from './Nav';
import { NoticeProvider, Reveal, SectionHead } from './parts';
import { Experience, Management } from './SectionsA';
import { FinalCTA, Footer, Pricing, Security, SmartFeatures } from './SectionsC';

const AnalyticsPreview = lazy(() => import('./AnalyticsPreview'));

/** A strip of the account's latest activity, drifting past under the hero. */
function Ticker() {
  const { state, txns } = useDemo();
  const items = [
    ...txns.slice(0, 7).map((t) => ({ key: t.id, icon: CATEGORIES[t.category].icon, text: t.merchant, value: money(t.amount, { sign: true }), up: t.amount > 0 })),
    ...state.goals.slice(0, 2).map((g) => ({ key: g.id, icon: 'target' as const, text: g.name, value: `${goalProgress(g).toFixed(0)}% saved`, up: true })),
  ];
  const row = (hidden: boolean) => (
    <ul className="flex flex-none items-center" aria-hidden={hidden}>
      {items.map((it) => (
        <li key={it.key} className="flex flex-none items-center gap-2.5 border-r border-white/10 px-6 py-3.5 text-sm">
          <Icon name={it.icon} className="h-4 w-4 text-white/50" />
          <span className="text-white/80">{it.text}</span>
          <span className={`nums font-semibold ${it.up ? 'text-volt' : 'text-white'}`}>{it.value}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="on-dark relative flex overflow-hidden border-y border-white/10 bg-night text-white" role="region" aria-label="Latest simulated activity">
      <span className="relative z-10 flex flex-none items-center gap-2 bg-night px-5 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white/60 shadow-[1.5rem_0_1.5rem_var(--color-night)]">
        <span className="h-1.5 w-1.5 rounded-full bg-volt" style={{ animation: 'pulse-dot 2.4s ease-out infinite' }} /> Simulated
      </span>
      <div className="flex w-max" style={{ animation: 'marquee 46s linear infinite' }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** Mounts the analytics preview (and with it the chart library) only once it is close to the screen. */
function AnalyticsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="analytics" className="relative bg-mist py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHead index="D" kicker="Financial analytics" lines={['The whole picture,', 'on one screen.']} accentLine={1} />
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="text-[1.0625rem] leading-relaxed text-fog">Balance, income against spending, where the month went and how your savings are doing. This is the real dashboard running below: change the month and everything follows.</p>
            <Link to="/dashboard/analytics" className="btn btn-forest mt-6">
              Open the full dashboard <Icon name="arrowRight" className="go h-4 w-4" />
            </Link>
          </Reveal>
        </div>
        <Reveal className="mt-[clamp(2.5rem,6vw,4.5rem)]" y={40}>
          <div ref={ref} className="min-h-[82.5rem] lg:min-h-[41.125rem]">
            {near && (
              <Suspense fallback={<div className="h-[82.5rem] rounded-[2.25rem] border border-line bg-paper lg:h-[41.125rem]" style={{ backgroundImage: 'linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.7) 50%, transparent 70%)', backgroundSize: '200% 100%', animation: 'shimmer 1.6s linear infinite' }} role="status" aria-label="Loading the dashboard preview" />}>
                <AnalyticsPreview />
              </Suspense>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Marketing() {
  return (
    <NoticeProvider>
      <a href="#main" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-volt px-5 py-3 text-sm font-semibold text-night transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Ticker />
        <Experience />
        <Management />
        <CardsShowcase />
        <AnalyticsSection />
        <GoalsLab />
        <SmartFeatures />
        <Security />
        <Pricing />
        <FinalCTA />
      </main>
      <Footer />
    </NoticeProvider>
  );
}
