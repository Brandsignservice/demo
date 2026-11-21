import { useCallback, useEffect, useState } from 'react';
import { ShopProvider, useShop } from './context/Shop';
import { HERO_SLIDES } from './data/content';
import { productById } from './data/products';
import { ScrollTrigger } from './lib/gsap';
import { RouterProvider, useRouter } from './lib/router';
import { initSmoothScroll, scrollToTarget } from './lib/scroll';
import { BagDrawer } from './components/BagDrawer';
import { Curtain } from './components/Curtain';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { MobileMenu } from './components/MobileMenu';
import { NoticeDialog } from './components/NoticeDialog';
import { largest, srcSet } from './components/Picture';
import { SearchOverlay } from './components/SearchOverlay';
import { WishlistDrawer } from './components/WishlistDrawer';
import { Boutique } from './pages/Boutique';
import { Home } from './pages/Home';
import { PORTRAIT } from './sections/Hero';
import { NotFound } from './pages/NotFound';
import { Piece } from './pages/Piece';

/** Re-measure scroll-driven animations whenever the page height changes (filters, accordions, late images). */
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

/** Fonts and, on the home page, the first campaign frame: what must be ready before the door opens. */
async function boot(isHome: boolean) {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const frame = new Promise<void>((resolve) => {
    if (!isHome) return resolve();
    const src = window.matchMedia(PORTRAIT).matches ? HERO_SLIDES[0].mobile : HERO_SLIDES[0].image;
    const img = new Image();
    img.sizes = '100vw';
    img.srcset = srcSet(src) ?? '';
    img.src = largest(src);
    img.decode().then(() => resolve(), () => resolve());
  });
  const patience = new Promise<void>((resolve) => window.setTimeout(resolve, 6000));
  await Promise.race([Promise.all([fonts, frame]), patience]);
}

function Shell() {
  const { location } = useRouter();
  const { entered, setEntered, announcement } = useShop();
  const [ready, setReady] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  const route = location.route;

  useEffect(() => {
    let alive = true;
    boot(window.location.pathname === '/').then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // The page cannot be scrolled while the opening sequence covers it.
  useEffect(() => {
    document.documentElement.classList.toggle('scroll-locked', !entered);
  }, [entered]);

  useEffect(() => {
    if (!entered) return;
    const stop = initSmoothScroll();
    const unwatch = watchPageHeight();
    if (window.location.hash && document.querySelector(window.location.hash)) {
      requestAnimationFrame(() => scrollToTarget(window.location.hash, true));
    }
    return () => {
      unwatch();
      stop();
    };
  }, [entered]);

  const product = route.name === 'piece' ? productById(route.id) : undefined;
  useEffect(() => {
    if (route.name === 'home') document.title = 'MAISON ÉLAN — Elegance is an attitude';
    else if (route.name === 'boutique') document.title = 'The Boutique — MAISON ÉLAN';
    else if (route.name === 'notfound' || !product) document.title = 'Page not found — MAISON ÉLAN';
  }, [route.name, product]);

  const onOpen = useCallback(() => setEntered(true), [setEntered]);
  const onDone = useCallback(() => setLoaderGone(true), []);

  return (
    <>
      <a href="#main" className="label fixed left-4 top-4 z-[110] -translate-y-24 bg-ivory px-4 py-3 text-ink transition-transform focus:translate-y-0">
        Skip to content
      </a>
      {loaderGone ? null : <Loader ready={ready} onOpen={onOpen} onDone={onDone} />}
      <Header />
      <main id="main" key={location.path} tabIndex={-1} className="outline-none">
        {route.name === 'home' ? <Home /> : route.name === 'boutique' ? <Boutique /> : product ? <Piece product={product} /> : <NotFound />}
      </main>
      <Footer />
      <BagDrawer />
      <WishlistDrawer />
      <SearchOverlay />
      <MobileMenu />
      <NoticeDialog />
      <Curtain />
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ShopProvider>
        <Shell />
      </ShopProvider>
    </RouterProvider>
  );
}
