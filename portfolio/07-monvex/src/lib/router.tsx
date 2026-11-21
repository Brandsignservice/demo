// A very small History-API router: `/` is the marketing page, `/dashboard/<page>` the simulated app.
// Moving between the two plays the "rising bars" cover; moves inside the dashboard are instant.
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import type { DashPage } from '../store/demo';

export const DASH_PAGES: DashPage[] = ['overview', 'transactions', 'cards', 'analytics', 'goals', 'settings'];
export type Route = { name: 'home' } | { name: 'dashboard'; page: DashPage } | { name: 'missing' };
export type Phase = 'idle' | 'cover' | 'reveal';

export const COVER_MS = 620;
export const REVEAL_MS = 700;

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { name: 'home' };
  const m = path.match(/^\/dashboard(?:\/([a-z]+))?$/);
  if (m) {
    const page = (m[1] ?? 'overview') as DashPage;
    return DASH_PAGES.includes(page) ? { name: 'dashboard', page } : { name: 'missing' };
  }
  return { name: 'missing' };
}

export const dashPath = (page: DashPage) => (page === 'overview' ? '/dashboard' : `/dashboard/${page}`);

interface RouterValue {
  route: Route;
  phase: Phase;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}
const RouterContext = createContext<RouterValue | null>(null);

function scrollToHash(hash: string) {
  const el = hash ? document.getElementById(hash.slice(1)) : null;
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.scrollIntoView({ behavior: 'auto' });
    return;
  }
  el.scrollIntoView({ behavior: 'smooth' });
  // Sections above the target can still be arriving while the page glides, which moves the target.
  // When the glide ends, land exactly on it — unless the visitor has taken over the scrolling.
  let done = false;
  const stop = () => {
    done = true;
    window.removeEventListener('scrollend', land);
    ['wheel', 'touchstart', 'keydown'].forEach((type) => window.removeEventListener(type, stop));
  };
  const land = () => {
    if (done) return;
    stop();
    if (Math.abs(el.getBoundingClientRect().top) > 6) el.scrollIntoView({ behavior: 'auto' });
  };
  window.addEventListener('scrollend', land);
  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, stop, { passive: true }));
  window.setTimeout(land, 2200);
}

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
    const same = url.pathname === window.location.pathname;
    if (same) {
      if (url.hash) scrollToHash(url.hash);
      else if (next.name !== 'dashboard') window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    const commit = () => {
      window.history[opts.replace ? 'replaceState' : 'pushState'](null, '', url.pathname);
      setPath(url.pathname);
      window.scrollTo(0, 0);
      if (url.hash) requestAnimationFrame(() => requestAnimationFrame(() => scrollToHash(url.hash)));
    };
    const crossing = (from.name === 'dashboard') !== (next.name === 'dashboard');
    if (!crossing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
