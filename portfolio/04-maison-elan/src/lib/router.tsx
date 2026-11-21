import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ScrollTrigger, prefersReducedMotion } from './gsap';
import { holdReveals } from './reveal';
import { scrollToTarget } from './scroll';

/**
 * A very small History-API router with a staged page transition.
 *
 * Navigating to another page runs three phases: `cover` (the curtain rises),
 * the route is swapped while the page is hidden, then `reveal` (the curtain leaves).
 * Query-only changes on the same page skip the curtain entirely.
 */

export type Route =
  | { name: 'home' }
  | { name: 'boutique' }
  | { name: 'piece'; id: string }
  | { name: 'notfound' };

export interface Location {
  path: string;
  search: string;
  hash: string;
  route: Route;
  /** unique per history entry, used to restore scroll on back / forward */
  key: string;
}

export type Phase = 'idle' | 'cover' | 'reveal';

interface RouterValue {
  location: Location;
  phase: Phase;
  navigate: (to: string, options?: { replace?: boolean; scroll?: boolean }) => void;
  /** read a query parameter from the rendered location */
  query: URLSearchParams;
}

const COVER_MS = 760;
const REVEAL_MS = 900;

function match(path: string): Route {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') return { name: 'home' };
  if (clean === '/boutique') return { name: 'boutique' };
  const piece = clean.match(/^\/piece\/([a-z0-9-]+)$/);
  if (piece) return { name: 'piece', id: piece[1] };
  return { name: 'notfound' };
}

const newKey = () => Math.random().toString(36).slice(2, 10);

function read(): Location {
  const { pathname, search, hash } = window.location;
  const key = (window.history.state as { key?: string } | null)?.key ?? 'initial';
  return { path: pathname, search, hash, route: match(pathname), key };
}

const RouterContext = createContext<RouterValue | null>(null);

export function useRouter() {
  const ctx = use(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside <RouterProvider>');
  return ctx;
}

const scrollMemory = new Map<string, number>();

/** Jump to a hash target (or the top) once the new page has laid out. */
function settleScroll(hash: string, top: number) {
  const go = () => {
    ScrollTrigger.refresh();
    if (hash && document.querySelector(hash)) scrollToTarget(hash, true);
    else scrollToTarget(top, true);
  };
  requestAnimationFrame(() => requestAnimationFrame(go));
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location>(() => {
    if (!(window.history.state as { key?: string } | null)?.key) {
      window.history.replaceState({ key: newKey() }, '');
    }
    return read();
  });
  const [phase, setPhase] = useState<Phase>('idle');
  const current = useRef(location);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const commit = useCallback((next: Location, top: number) => {
    current.current = next;
    setLocation(next);
    settleScroll(next.hash, top);
  }, []);

  /** Swap pages behind the curtain. */
  const transitionTo = useCallback(
    (next: Location, top = 0) => {
      const reduce = prefersReducedMotion();
      busy.current = true;
      setPhase('cover');
      timers.current.push(
        window.setTimeout(
          () => {
            // let the curtain start to leave before the new page plays its entrance
            holdReveals(reduce ? 0 : REVEAL_MS * 0.5);
            commit(next, top);
            setPhase('reveal');
            timers.current.push(
              window.setTimeout(
                () => {
                  setPhase('idle');
                  busy.current = false;
                },
                reduce ? 200 : REVEAL_MS,
              ),
            );
          },
          reduce ? 200 : COVER_MS,
        ),
      );
    },
    [commit],
  );

  const navigate = useCallback<RouterValue['navigate']>(
    (to, options = {}) => {
      if (busy.current) return;
      const url = new URL(to, window.location.origin);
      const here = current.current;
      const samePath = url.pathname === here.path;
      const sameAll = samePath && url.search === here.search;

      // Same page: only move within it.
      if (sameAll) {
        if (url.hash !== here.hash) window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
        const next = { ...here, hash: url.hash };
        current.current = next;
        setLocation(next);
        if (url.hash && document.querySelector(url.hash)) scrollToTarget(url.hash);
        else if (options.scroll !== false) scrollToTarget(0);
        return;
      }

      scrollMemory.set(here.key, window.scrollY);
      const state = { key: options.replace ? here.key : newKey() };
      const href = url.pathname + url.search + url.hash;
      if (options.replace) window.history.replaceState(state, '', href);
      else window.history.pushState(state, '', href);
      const next = read();

      // Filters and other query-only changes update in place, without the curtain.
      if (samePath) {
        current.current = next;
        setLocation(next);
        if (options.scroll === true) scrollToTarget(0);
        return;
      }
      transitionTo(next);
    },
    [transitionTo],
  );

  useEffect(() => {
    const onPop = () => {
      const next = read();
      const here = current.current;
      scrollMemory.set(here.key, window.scrollY);
      if (next.path === here.path) {
        current.current = next;
        setLocation(next);
        if (next.hash && document.querySelector(next.hash)) scrollToTarget(next.hash);
        return;
      }
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      transitionTo(next, scrollMemory.get(next.key) ?? 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [transitionTo]);

  const value = useMemo<RouterValue>(
    () => ({ location, phase, navigate, query: new URLSearchParams(location.search) }),
    [location, phase, navigate],
  );

  return <RouterContext value={value}>{children}</RouterContext>;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  /** called before navigation, e.g. to close a drawer */
  onNavigate?: () => void;
}

/** Internal link: a real anchor (so it can be opened in a new tab) that navigates in-app. */
export function Link({ to, onNavigate, onClick, children, ...rest }: LinkProps) {
  const { navigate, location } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate?.();
    navigate(to);
  };
  const path = to.split(/[?#]/)[0];
  const isCurrent = !to.includes('#') && !to.includes('?') && path === location.path;
  return (
    <a href={to} onClick={handle} aria-current={isCurrent ? 'page' : undefined} {...rest}>
      {children}
    </a>
  );
}
