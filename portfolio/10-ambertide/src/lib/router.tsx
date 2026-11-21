// A small History-API router: `/` is the festival site, `/weekend` the planner.
// Moving between the two plays a wave that rises over the page and drains away.
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

export type Route = 'home' | 'weekend' | 'missing';
export type Phase = 'idle' | 'cover' | 'reveal';
export const COVER_MS = 520;
export const REVEAL_MS = 560;

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === '/' ? 'home' : path === '/weekend' ? 'weekend' : 'missing';
}
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Glides to an element and, once the glide ends, lands exactly on it. */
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

/** After a page change the target may not be on the page yet (the route is loaded on demand): wait for it, then go. */
function seek(id: string, tries = 60) {
  if (document.getElementById(id)) requestAnimationFrame(() => scrollToId(id));
  else if (tries > 0) window.setTimeout(() => seek(id, tries - 1), 50);
}

interface RouterValue {
  route: Route;
  phase: Phase;
  navigate: (to: string) => void;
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

  const navigate = useCallback((to: string) => {
    if (busy.current) return;
    const url = new URL(to, window.location.origin);
    if (url.pathname === window.location.pathname) {
      if (url.hash) scrollToId(url.hash.slice(1));
      else window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
      return;
    }
    const commit = () => {
      window.history.pushState(null, '', url.pathname);
      setPath(url.pathname);
      window.scrollTo(0, 0);
      if (url.hash) seek(url.hash.slice(1));
    };
    if (reduced()) {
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

/** The page transition: three waves of ink rise from the bottom, then sink. */
export function WaveTransition() {
  const { phase } = useRouter();
  if (phase === 'idle') return null;
  const covering = phase === 'cover';
  const wave = 'M0 40c60-40 120-40 180 0s120 40 180 0 120-40 180 0 120 40 180 0 120-40 180 0 120 40 180 0 120-40 120-20V2000H0z';
  return (
    <div className="pointer-events-none fixed inset-0 z-[150] overflow-hidden" aria-hidden data-testid="transition">
      {['#1f3fff', '#ff4a26', '#19160f'].map((fill, i) => (
        <svg key={fill} viewBox="0 0 1200 2000" preserveAspectRatio="none" className="absolute left-[-10%] top-[-8vh] h-[120vh] w-[120%]" style={{ animation: `${covering ? 'wave-up' : 'wave-down'} ${covering ? COVER_MS - 120 : REVEAL_MS - 140}ms cubic-bezier(0.65,0,0.2,1) ${covering ? i * 60 : (2 - i) * 60}ms both` }}>
          <path d={wave} fill={fill} />
        </svg>
      ))}
      <style>{'@keyframes wave-up{from{transform:translateY(112%)}to{transform:translateY(0)}}@keyframes wave-down{from{transform:translateY(0)}to{transform:translateY(-118%)}}'}</style>
    </div>
  );
}
