import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Cursor } from './components/Cursor';
import { NoticeDialog, ReserveDialog } from './components/Dialogs';
import { Loader } from './components/Loader';
import { Nav } from './components/Nav';
import { ExperienceContext, type ExperienceValue, type WebGLStatus } from './context/Experience';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll, lockScroll } from './lib/scroll';
import type { WatchStage } from './lib/watch/WatchStage';
import type { FinishId } from './lib/watch/finishes';
import { Collection } from './sections/Collection';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { Lifestyle } from './sections/Lifestyle';
import { Performance } from './sections/Performance';
import { Philosophy } from './sections/Philosophy';
import { Showcase } from './sections/Showcase';
import { Specs } from './sections/Specs';
import { Technology } from './sections/Technology';

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Re-measure scroll-driven animations whenever the page height changes (accordions, view toggles, late images). */
function watchPageHeight() {
  let last = document.body.scrollHeight;
  let timer = 0;
  const ro = new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - last) < 2) return;
    last = h;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
  });
  ro.observe(document.body);
  return () => {
    window.clearTimeout(timer);
    ro.disconnect();
  };
}

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<WatchStage | null>(null);
  const [webgl, setWebgl] = useState<WebGLStatus>('pending');
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const [finish, setFinishState] = useState<FinishId>('ember');
  const [reserveOpen, setReserveOpen] = useState(false);
  const [notice, setNotice] = useState<'privacy' | 'terms' | null>(null);

  // boot: fonts → 3D stage → open the curtain
  useEffect(() => {
    let cancelled = false;
    let created: WatchStage | null = null;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);

    (async () => {
      setProgress(0.12);
      await Promise.race([
        Promise.all([
          document.fonts.load('300 1em "Geist Variable"'),
          document.fonts.load('500 1em "Geist Variable"'),
          document.fonts.load('500 1em "Geist Mono Variable"'),
          document.fonts.load('italic 400 1em "Instrument Serif"'),
        ]),
        wait(3000),
      ]);
      if (cancelled) return;
      setProgress(0.4);
      try {
        const { WatchStage } = await import('./lib/watch/WatchStage');
        if (cancelled) return;
        setProgress(0.72);
        await wait(60); // let the counter paint before the (synchronous) scene build
        if (cancelled || !canvas.current) return;
        created = new WatchStage(canvas.current, 'ember');
        setStage(created);
        setWebgl('ready');
      } catch (err) {
        console.warn('[NEXORA] WebGL unavailable — using pre-rendered stills.', err);
        if (!cancelled) setWebgl('fallback');
      }
      if (!cancelled) setProgress(1);
    })();

    return () => {
      cancelled = true;
      created?.dispose();
      setStage(null);
    };
  }, []);

  const handleEntered = useCallback(() => {
    lockScroll(false);
    setEntered(true);
  }, []);

  // smooth scrolling starts once the experience is revealed
  useEffect(() => {
    if (!entered) return;
    const destroy = initSmoothScroll();
    const unwatch = watchPageHeight();
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 400);
    window.addEventListener('load', refresh);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
      unwatch();
      destroy();
    };
  }, [entered]);

  const setFinish = useCallback(
    (id: FinishId) => {
      setFinishState(id);
      stage?.setFinish(id);
    },
    [stage],
  );

  const value = useMemo<ExperienceValue>(
    () => ({
      stage,
      webgl,
      entered,
      finish,
      setFinish,
      openReserve: () => setReserveOpen(true),
      openNotice: (kind) => setNotice(kind),
    }),
    [stage, webgl, entered, finish, setFinish],
  );

  return (
    <ExperienceContext value={value}>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[110] -translate-y-24 rounded-full bg-bone px-5 py-3 text-sm font-medium text-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Loader progress={progress} onDone={handleEntered} />
      <Cursor />
      <Nav />

      {/* one WebGL canvas for the whole story — sections dock the watch via <WatchSlot /> */}
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-20 h-lvh w-full ${webgl === 'fallback' ? 'hidden' : ''}`}
      />

      <main id="main">
        <Hero />
        <Philosophy />
        <Showcase />
        <Technology />
        <Performance />
        <Collection />
        <Lifestyle />
        <Specs />
        <FinalCTA />
      </main>
      <Footer />

      <ReserveDialog open={reserveOpen} onClose={() => setReserveOpen(false)} />
      <NoticeDialog kind={notice} onClose={() => setNotice(null)} />
      <div className="grain" aria-hidden="true" />
    </ExperienceContext>
  );
}
