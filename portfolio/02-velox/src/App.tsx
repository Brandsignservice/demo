import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NoticeDialog, RequestDialog } from './components/Dialogs';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { SideRail } from './components/SideRail';
import { Streaks } from './components/Streaks';
import { SiteContext, type SiteValue } from './context/Site';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll, lockScroll } from './lib/scroll';
import { Aero } from './sections/Aero';
import { Engineering } from './sections/Engineering';
import { Footer } from './sections/Footer';
import { Gallery } from './sections/Gallery';
import { Hero } from './sections/Hero';
import { Interior } from './sections/Interior';
import { Invitation } from './sections/Invitation';
import { Machine } from './sections/Machine';
import { Performance } from './sections/Performance';
import { Philosophy } from './sections/Philosophy';
import { Showcase } from './sections/Showcase';

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

function detectWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2'));
  } catch {
    return false;
  }
}

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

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
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [notice, setNotice] = useState<'privacy' | 'terms' | null>(null);
  const heroGate = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  if (!heroGate.current) {
    let resolve = () => {};
    const promise = new Promise<void>((r) => (resolve = r));
    heroGate.current = { promise, resolve };
  }

  // boot: fonts + the opening frame, then ignition
  useEffect(() => {
    let cancelled = false;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    // append ?static to the URL to preview the no-WebGL experience
    setWebgl(detectWebGL() && !new URLSearchParams(location.search).has('static'));
    (async () => {
      setProgress(0.2);
      await Promise.race([
        Promise.all([
          document.fonts.load('italic 700 1em "Barlow Condensed"'),
          document.fonts.load('italic 800 1em "Barlow Condensed"'),
          document.fonts.load('600 1em "Barlow Condensed"'),
          document.fonts.load('400 1em "Michroma"'),
          document.fonts.load('300 1em "Barlow"'),
        ]),
        wait(3000),
      ]);
      if (cancelled) return;
      setProgress(0.6);
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      await Promise.race([preloadImage(mobile ? '/images/hero-mobile.webp' : window.innerWidth > 1400 ? '/images/hero.webp' : '/images/hero-1280.webp'), wait(4000)]);
      if (cancelled) return;
      setProgress(0.82);
      // let the 3D scene build behind the curtain so the reveal itself stays smooth
      await Promise.race([heroGate.current!.promise, wait(4500)]);
      if (!cancelled) setProgress(1);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleEntered = useCallback(() => {
    lockScroll(false);
    setEntered(true);
  }, []);

  useEffect(() => {
    if (!entered) return;
    const destroy = initSmoothScroll();
    const unwatch = watchPageHeight();
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 500);
    window.addEventListener('load', refresh);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
      unwatch();
      destroy();
    };
  }, [entered]);

  const value = useMemo<SiteValue>(
    () => ({ entered, webgl, heroReady: () => heroGate.current!.resolve(), openRequest: () => setRequestOpen(true), openNotice: (k) => setNotice(k) }),
    [entered, webgl],
  );

  return (
    <SiteContext value={value}>
      <a href="#main" className="fixed left-4 top-4 z-[110] -translate-y-24 bg-white px-5 py-3 text-sm font-500 text-void transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <Preloader progress={progress} onDone={handleEntered} />
      <Header />
      <SideRail />

      <main id="main">
        <Hero />
        <Machine />
        <Showcase />
        <Streaks />
        <Engineering />
        <Performance />
        <Streaks flip />
        <Aero />
        <Interior />
        <Gallery />
        <Philosophy />
        <Invitation />
      </main>
      <Footer />

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
      <NoticeDialog kind={notice} onClose={() => setNotice(null)} />
      <div className="grain" aria-hidden="true" />
    </SiteContext>
  );
}
