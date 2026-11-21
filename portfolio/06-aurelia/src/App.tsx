import { useEffect, useState } from 'react';
import { Loader } from './components/Loader';
import { MobileMenu } from './components/MobileMenu';
import { Modals } from './components/Modals';
import { Nav } from './components/Nav';
import { Toast } from './components/Toast';
import { SiteProvider, useSite } from './context/Site';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll } from './lib/scroll';
import { Destinations } from './sections/Destinations';
import { Difference } from './sections/Difference';
import { Discovery } from './sections/Discovery';
import { Experiences } from './sections/Experiences';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { Newsletter } from './sections/Newsletter';
import { Properties } from './sections/Properties';
import { Stories } from './sections/Stories';
import { Voices } from './sections/Voices';

/** Scroll positions are measured once; re-measure whenever the page grows or shrinks. */
function watchPageHeight() {
  let last = document.documentElement.scrollHeight;
  let timer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const h = document.documentElement.scrollHeight;
      if (Math.abs(h - last) < 4) return;
      ScrollTrigger.refresh();
      last = document.documentElement.scrollHeight;
    }, 180);
  });
  ro.observe(document.body);
  return () => {
    window.clearTimeout(timer);
    ro.disconnect();
  };
}

function Shell() {
  const { setEntered } = useSite();
  const [loading, setLoading] = useState(true);

  useEffect(() => initSmoothScroll(), []);
  useEffect(() => watchPageHeight(), []);
  useEffect(() => {
    // fonts change line heights; measure again once they are in
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <a href="#main" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-ocean px-5 py-3 text-sm font-semibold text-shell transition-transform focus:translate-y-0">
        Skip to content
      </a>
      {loading && <Loader onOpen={() => setEntered(true)} onDone={() => setLoading(false)} />}
      <Nav />
      <MobileMenu />
      <main id="main">
        <Hero />
        <Intro />
        <Destinations />
        <Experiences />
        <Properties />
        <Discovery />
        <Difference />
        <Stories />
        <Voices />
        <Newsletter />
        <FinalCTA />
      </main>
      <Footer />
      <Modals />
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
