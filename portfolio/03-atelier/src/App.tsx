import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader } from './components/Loader';
import { Nav } from './components/Nav';
import { NoticeDialog, ProjectPanel } from './components/Panels';
import { SiteContext, type SiteValue } from './context/Site';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll, lockScroll } from './lib/scroll';
import { Contact } from './sections/Contact';
import { Featured } from './sections/Featured';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { Materials } from './sections/Materials';
import { Philosophy } from './sections/Philosophy';
import { Projects } from './sections/Projects';
import { Services } from './sections/Services';
import { Stats } from './sections/Stats';
import { Studio } from './sections/Studio';

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const preload = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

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
  const [project, setProject] = useState<string | null>(null);
  const [notice, setNotice] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    let cancelled = false;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    (async () => {
      setProgress(0.25);
      await Promise.race([
        Promise.all([
          document.fonts.load('300 1em "Cormorant"'),
          document.fonts.load('italic 300 1em "Cormorant"'),
          document.fonts.load('400 1em "Jost Variable"'),
        ]),
        wait(3000),
      ]);
      if (cancelled) return;
      setProgress(0.65);
      await Promise.race([preload(window.matchMedia('(max-width: 767px)').matches ? '/images/hero-960.webp' : '/images/hero.webp'), wait(4500)]);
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
    const t = window.setTimeout(refresh, 600);
    window.addEventListener('load', refresh);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
      unwatch();
      destroy();
    };
  }, [entered]);

  const value = useMemo<SiteValue>(() => ({ entered, openProject: (id) => setProject(id), openNotice: (k) => setNotice(k) }), [entered]);

  return (
    <SiteContext value={value}>
      <a href="#main" className="fixed left-4 top-4 z-[110] -translate-y-24 bg-charcoal px-5 py-3 text-sm text-ivory transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <Loader progress={progress} onDone={handleEntered} />
      <Nav />
      <main id="main">
        <Hero />
        <Studio />
        <Projects />
        <Philosophy />
        <Services />
        <Materials />
        <Stats />
        <Featured />
        <Contact />
      </main>
      <Footer />
      <ProjectPanel id={project} onClose={() => setProject(null)} onNavigate={(id) => setProject(id)} />
      <NoticeDialog kind={notice} onClose={() => setNotice(null)} />
    </SiteContext>
  );
}
