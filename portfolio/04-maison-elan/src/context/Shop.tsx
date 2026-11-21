import { createContext, use, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { PRODUCTS, productById, type Product } from '../data/products';
import { lockScroll } from '../lib/scroll';

/**
 * The storefront state: bag, wishlist and the overlay that is currently open.
 * Everything lives in the browser (localStorage). There is no checkout and no payment.
 */

export interface BagLine {
  /** `${productId}:${colourId}:${size}` */
  key: string;
  productId: string;
  colourId: string;
  size: string;
  qty: number;
}

export type Overlay = 'bag' | 'wishlist' | 'search' | 'menu' | null;

export interface Notice {
  title: string;
  eyebrow?: string;
  body: ReactNode;
}

interface ShopState {
  bag: BagLine[];
  wishlist: string[];
}

type Action =
  | { type: 'add'; line: BagLine }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'wish'; id: string };

export const MAX_QTY = 6;
const STORAGE_KEY = 'maison-elan:shop:v1';

function reducer(state: ShopState, action: Action): ShopState {
  switch (action.type) {
    case 'add': {
      const existing = state.bag.find((l) => l.key === action.line.key);
      if (existing) {
        return {
          ...state,
          bag: state.bag.map((l) => (l.key === action.line.key ? { ...l, qty: Math.min(MAX_QTY, l.qty + action.line.qty) } : l)),
        };
      }
      return { ...state, bag: [action.line, ...state.bag] };
    }
    case 'qty':
      return {
        ...state,
        bag: state.bag.map((l) => (l.key === action.key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, action.qty)) } : l)),
      };
    case 'remove':
      return { ...state, bag: state.bag.filter((l) => l.key !== action.key) };
    case 'clear':
      return { ...state, bag: [] };
    case 'wish':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.id) ? state.wishlist.filter((id) => id !== action.id) : [action.id, ...state.wishlist],
      };
  }
}

function load(): ShopState {
  const empty: ShopState = { bag: [], wishlist: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const data = JSON.parse(raw) as Partial<ShopState>;
    const known = new Set(PRODUCTS.map((p) => p.id));
    const bag = (Array.isArray(data.bag) ? data.bag : []).filter((l): l is BagLine => {
      const p = l && typeof l === 'object' ? productById(l.productId) : undefined;
      return !!p && p.colours.some((c) => c.id === l.colourId) && p.sizes.includes(l.size) && Number.isFinite(l.qty) && l.qty > 0;
    });
    const wishlist = (Array.isArray(data.wishlist) ? data.wishlist : []).filter((id) => typeof id === 'string' && known.has(id));
    return { bag, wishlist };
  } catch {
    return empty;
  }
}

export interface DetailedLine extends BagLine {
  product: Product;
  colourName: string;
  image: string;
  lineTotal: number;
}

interface ShopValue {
  lines: DetailedLine[];
  count: number;
  subtotal: number;
  wishlist: Product[];
  isWished: (id: string) => boolean;
  addToBag: (productId: string, colourId: string, size: string, qty?: number, options?: { open?: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (id: string) => void;

  overlay: Overlay;
  open: (overlay: Exclude<Overlay, null>) => void;
  close: () => void;

  notice: Notice | null;
  showNotice: (notice: Notice) => void;
  hideNotice: () => void;

  /** polite live-region message, e.g. "Le Manteau Élan added to your bag" */
  announcement: string;
  /** increments every time something is added, so the header icon can pulse */
  bagPulse: number;

  /** true once the opening sequence has finished and the page may animate */
  entered: boolean;
  setEntered: (v: boolean) => void;

  /** colour of the type over the current hero frame, so the header can match it */
  heroTone: 'light' | 'dark';
  setHeroTone: (tone: 'light' | 'dark') => void;
}

const ShopContext = createContext<ShopValue | null>(null);

export function useShop() {
  const ctx = use(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [bagPulse, setBagPulse] = useState(0);
  const [entered, setEntered] = useState(false);
  const [heroTone, setHeroTone] = useState<'light' | 'dark'>('light');
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* private mode or blocked storage: the bag simply lasts for this visit */
    }
  }, [state]);

  // One overlay or dialog at a time; the page behind never scrolls.
  const anyOpen = overlay !== null || notice !== null;
  useEffect(() => {
    lockScroll(anyOpen);
    return () => lockScroll(false);
  }, [anyOpen]);

  const open = useCallback((next: Exclude<Overlay, null>) => {
    opener.current = document.activeElement as HTMLElement | null;
    setOverlay(next);
  }, []);

  const close = useCallback(() => {
    setOverlay(null);
    const el = opener.current;
    opener.current = null;
    if (el && document.contains(el)) window.setTimeout(() => el.focus({ preventScroll: true }), 60);
  }, []);

  const noticeOpener = useRef<HTMLElement | null>(null);
  const showNotice = useCallback((n: Notice) => {
    noticeOpener.current = document.activeElement as HTMLElement | null;
    setNotice(n);
  }, []);
  const hideNotice = useCallback(() => {
    setNotice(null);
    const el = noticeOpener.current;
    noticeOpener.current = null;
    if (el && document.contains(el)) window.setTimeout(() => el.focus({ preventScroll: true }), 60);
  }, []);

  const addToBag = useCallback<ShopValue['addToBag']>((productId, colourId, size, qty = 1, options = {}) => {
    const product = productById(productId);
    if (!product) return;
    dispatch({ type: 'add', line: { key: `${productId}:${colourId}:${size}`, productId, colourId, size, qty } });
    setBagPulse((n) => n + 1);
    setAnnouncement(`${product.name} added to your bag.`);
    if (options.open !== false) {
      opener.current = opener.current ?? (document.activeElement as HTMLElement | null);
      setOverlay('bag');
    }
  }, []);

  const setQty = useCallback((key: string, qty: number) => dispatch({ type: 'qty', key, qty }), []);
  const remove = useCallback((key: string) => {
    dispatch({ type: 'remove', key });
    setAnnouncement('Piece removed from your bag.');
  }, []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const wishRef = useRef(state.wishlist);
  wishRef.current = state.wishlist;
  const toggleWish = useCallback((id: string) => {
    const product = productById(id);
    const had = wishRef.current.includes(id);
    dispatch({ type: 'wish', id });
    if (product) setAnnouncement(had ? `${product.name} removed from your wishlist.` : `${product.name} saved to your wishlist.`);
  }, []);

  const lines = useMemo<DetailedLine[]>(
    () =>
      state.bag.flatMap((l) => {
        const product = productById(l.productId);
        const colour = product?.colours.find((c) => c.id === l.colourId);
        if (!product || !colour) return [];
        return [{ ...l, product, colourName: colour.name, image: colour.image, lineTotal: product.price * l.qty }];
      }),
    [state.bag],
  );

  const value = useMemo<ShopValue>(() => {
    const wished = new Set(state.wishlist);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.lineTotal, 0),
      wishlist: state.wishlist.flatMap((id) => productById(id) ?? []),
      isWished: (id) => wished.has(id),
      addToBag,
      setQty,
      remove,
      clear,
      toggleWish,
      overlay,
      open,
      close,
      notice,
      showNotice,
      hideNotice,
      announcement,
      bagPulse,
      entered,
      setEntered,
      heroTone,
      setHeroTone,
    };
  }, [lines, state.wishlist, addToBag, setQty, remove, clear, toggleWish, overlay, open, close, notice, showNotice, hideNotice, announcement, bagPulse, entered, heroTone]);

  return <ShopContext value={value}>{children}</ShopContext>;
}
