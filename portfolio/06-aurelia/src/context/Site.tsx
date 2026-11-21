import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lockScroll } from '../lib/scroll';
import type { Mood } from '../data/content';

export interface InquiryPrefill {
  destination?: string;
  month?: number;
  style?: Mood;
  /** what the enquiry is about, shown at the top of the form */
  subject?: string;
}

export type Modal =
  | { kind: 'destination'; id: string }
  | { kind: 'property'; id: string }
  | { kind: 'story'; id: string }
  | { kind: 'inquiry'; prefill?: InquiryPrefill }
  | { kind: 'credits' }
  | null;

interface SiteValue {
  /** true once the opening sequence has begun to lift */
  entered: boolean;
  setEntered: (v: boolean) => void;
  modal: Modal;
  openModal: (m: Exclude<Modal, null>) => void;
  closeModal: () => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  toast: string;
  notify: (message: string) => void;
}

const SiteContext = createContext<SiteValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [entered, setEntered] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const opener = useRef<HTMLElement | null>(null);
  const timer = useRef(0);

  const openModal = useCallback((m: Exclude<Modal, null>) => {
    setModal((current) => {
      // remember what was focused when the first dialog opened, so focus can go back there
      if (!current) opener.current = document.activeElement as HTMLElement | null;
      return m;
    });
    setMenuOpen(false);
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    const el = opener.current;
    opener.current = null;
    if (el && document.contains(el)) window.setTimeout(() => el.focus({ preventScroll: true }), 60);
  }, []);

  const notify = useCallback((message: string) => {
    window.clearTimeout(timer.current);
    setToast(message);
    timer.current = window.setTimeout(() => setToast(''), 4200);
  }, []);

  const overlay = modal !== null || menuOpen;
  useEffect(() => {
    lockScroll(overlay);
  }, [overlay]);

  const value = useMemo<SiteValue>(
    () => ({ entered, setEntered, modal, openModal, closeModal, menuOpen, setMenuOpen, toast, notify }),
    [entered, modal, openModal, closeModal, menuOpen, toast, notify],
  );
  return <SiteContext value={value}>{children}</SiteContext>;
}

export function useSite() {
  const ctx = use(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
  return ctx;
}
