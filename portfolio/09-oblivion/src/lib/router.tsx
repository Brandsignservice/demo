// A small History-API router: `/` is the website, `/hub/<page>` the simulated player hub.
// Moving between the two plays the slice transition; moves inside the hub are instant.
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
export type HubPage = 'profile' | 'stats' | 'tournaments' | 'matches' | 'achievements' | 'leaderboard' | 'notifications';

export const HUB_PAGES: HubPage[] = ['profile', 'stats', 'tournaments', 'matches', 'achievements', 'leaderboard', 'notifications'];
export type Route = { name: 'home' } | { name: 'hub'; page: HubPage } | { name: 'missing' };
export type Phase = 'idle' | 'cover' | 'reveal';

export const COVER_MS = 560;
export const REVEAL_MS = 640;

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { name: 'home' };
  const m = path.match(/^\/hub(?:\/([a-z]+))?$/);
  if (m) {
    const page = (m[1] ?? 'profile') as HubPage;
    return HUB_PAGES.includes(page) ? { name: 'hub', page } : { name: 'missing' };
  }
  return { name: 'missing' };
}

export const hubPath = (page: HubPage) => (page === 'profile' ? '/hub' : `/hub/${page}`);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Glides to an element and, once the glide ends, lands exactly on it (sections above may still be loading). */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (reduced()) {
    el.scrollIntoView({ behavior: 'auto' });
    return;
  }
  el.scrollIntoView({ behavior: 'smooth' });
  let done = false;
  const top = () => el.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '0');
  const stop = () => {
    done = true;
    window.removeEventListener('scrollend', land);
    ['wheel', 'touchstart', 'keydown'].forEach((type) => window.removeEventListener(type, stop));
  };
  const land = () => {
    if (done) return;
    stop();
    if (Math.abs(top()) > 6) el.scrollIntoView({ behavior: 'auto' });
  };
  window.addEventListener('scrollend', land);
  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, stop, { passive: true }));
  window.setTimeout(land, 2200);
}

interface RouterValue {
  route: Route;
  phase: Phase;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}
const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => window.location.pathname);
  const [phase, setPhase] = useState<Phase>('idle');
  const busy = useRef(false);
  const route = useMemo(() => parse(path), [path]);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts: { replace?: boolean } = {}) => {
    if (busy.current) return;
    const url = new URL(to, window.location.origin);
    const from = parse(window.location.pathname);
    const next = parse(url.pathname);
    if (url.pathname === window.location.pathname) {
      if (url.hash) scrollToId(url.hash.slice(1));
      else if (next.name !== 'hub') window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
      return;
    }
    const commit = () => {
      window.history[opts.replace ? 'replaceState' : 'pushState'](null, '', url.pathname);
      setPath(url.pathname);
      window.scrollTo(0, 0);
      if (url.hash) requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(url.hash.slice(1))));
    };
    const crossing = (from.name === 'hub') !== (next.name === 'hub');
    if (!crossing || reduced()) {
      commit();
      return;
    }
    busy.current = true;
    setPhase('cover');
    window.setTimeout(() => {
      commit();
      setPhase('reveal');
      window.setTimeout(() => {
        setPhase('idle');
        busy.current = false;
      }, REVEAL_MS);
    }, COVER_MS);
  }, []);

  const value = useMemo(() => ({ route, phase, navigate }), [route, phase, navigate]);
  return <RouterContext value={value}>{children}</RouterContext>;
}

export function useRouter() {
  const ctx = use(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside <RouterProvider>');
  return ctx;
}

export function Link({ to, onClick, children, ...rest }: { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
