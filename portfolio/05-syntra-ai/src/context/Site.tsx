import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lockScroll } from '../lib/scroll';

/** What a dialog is about: a request form, a chosen plan, or a short notice. */
export type Dialog =
  | { kind: 'access'; plan?: string; billing?: 'monthly' | 'annual'; price?: string }
  | { kind: 'notice'; eyebrow?: string; title: string; body: ReactNode }
  | null;

interface SiteValue {
  /** true once the opening sequence has finished and the page may animate */
  entered: boolean;
  setEntered: (v: boolean) => void;
  dialog: Dialog;
  openDialog: (d: Exclude<Dialog, null>) => void;
  closeDialog: () => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  /** short status line shown bottom-centre and read to screen readers */
  toast: string;
  notify: (message: string) => void;
}

const SiteContext = createContext<SiteValue | null>(null);

export function useSite() {
  const ctx = use(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
  return ctx;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [entered, setEntered] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [menuOpen, setMenuOpenState] = useState(false);
  const [toast, setToast] = useState('');
  const opener = useRef<HTMLElement | null>(null);
  const timer = useRef(0);

  const locked = dialog !== null || menuOpen;
  useEffect(() => {
    lockScroll(locked);
    return () => lockScroll(false);
  }, [locked]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const restoreFocus = () => {
    const el = opener.current;
    opener.current = null;
    if (el && document.contains(el)) window.setTimeout(() => el.focus({ preventScroll: true }), 60);
  };

  const openDialog = useCallback((d: Exclude<Dialog, null>) => {
    opener.current = opener.current ?? (document.activeElement as HTMLElement | null);
    setMenuOpenState(false);
    setDialog(d);
  }, []);
  const closeDialog = useCallback(() => {
    setDialog(null);
    restoreFocus();
  }, []);
  const setMenuOpen = useCallback((v: boolean) => {
    if (v) opener.current = document.activeElement as HTMLElement | null;
    setMenuOpenState(v);
    if (!v) restoreFocus();
  }, []);
  const notify = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(''), 3200);
  }, []);

  const value = useMemo<SiteValue>(
    () => ({ entered, setEntered, dialog, openDialog, closeDialog, menuOpen, setMenuOpen, toast, notify }),
    [entered, dialog, openDialog, closeDialog, menuOpen, setMenuOpen, toast, notify],
  );
  return <SiteContext value={value}>{children}</SiteContext>;
}
