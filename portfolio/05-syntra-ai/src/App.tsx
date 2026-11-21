import { useCallback, useEffect, useState } from 'react';
import { SiteProvider, useSite } from './context/Site';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll, scrollToTarget } from './lib/scroll';
import { Dialogs } from './components/Dialogs';
import { Loader } from './components/Loader';
import { Nav } from './components/Nav';
import { Toast } from './components/Ui';
import { Capabilities } from './sections/Capabilities';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { HowItWorks } from './sections/HowItWorks';
import { Integrations } from './sections/Integrations';
import { Intro } from './sections/Intro';
import { Metrics } from './sections/Metrics';
import { Playground } from './sections/Playground';
import { Pricing } from './sections/Pricing';
import { Ticker } from './sections/Ticker';
import { UseCases } from './sections/UseCases';
import { Workspace } from './sections/Workspace';

/** Re-measure scroll-driven animations whenever the page height changes (tabs, panels, the console). */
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

function Shell() {
  const { entered, setEntered } = useSite();
  const [ready, setReady] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);

  useEffect(() => {
    let alive = true;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const patience = new Promise<void>((resolve) => window.setTimeout(resolve, 5000));
    Promise.race([fonts, patience]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('scroll-locked', !entered);
    if (!entered) return;
    const stop = initSmoothScroll();
    const unwatch = watchPageHeight();
    if (window.location.hash && document.querySelector(window.location.hash)) requestAnimationFrame(() => scrollToTarget(window.location.hash, true));
    return () => {
      unwatch();
      stop();
    };
  }, [entered]);

  const onOpen = useCallback(() => setEntered(true), [setEntered]);
  const onDone = useCallback(() => setLoaderGone(true), []);

  return (
    <>
      <a href="#main" className="eyebrow fixed left-4 top-4 z-[110] -translate-y-24 rounded-full bg-snow px-4 py-3 text-void transition-transform focus:translate-y-0">
        Skip to content
      </a>
      {loaderGone ? null : <Loader ready={ready} onOpen={onOpen} onDone={onDone} />}
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Ticker />
        <Intro />
        <Capabilities />
        <Workspace />
        <Playground />
        <HowItWorks />
        <UseCases />
        <Metrics />
        <Integrations />
        <Pricing />
        <FinalCTA />
      </main>
      <Footer />
      <Dialogs />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <Shell />
    </SiteProvider>
  );
}
