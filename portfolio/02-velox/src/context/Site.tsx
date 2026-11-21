import { createContext, useContext } from 'react';

export interface SiteValue {
  /** true once the preloader has cleared the screen */
  entered: boolean;
  /** null while probing, then whether WebGL is usable */
  webgl: boolean | null;
  /** the hero calls this when its live render is ready (or will not happen) */
  heroReady: () => void;
  openRequest: () => void;
  openNotice: (kind: 'privacy' | 'terms') => void;
}

export const SiteContext = createContext<SiteValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteContext>');
  return ctx;
}

export const SECTIONS = [
  { id: 'machine', index: '01', label: 'The Machine', image: '/images/machine-1280.webp' },
  { id: 'showcase', index: '02', label: 'Explore', image: '/images/view-quarter.webp' },
  { id: 'engineering', index: '03', label: 'Engineering', image: '/images/engine-800.webp' },
  { id: 'performance', index: '04', label: 'Performance', image: '/images/gallery-2-1000.webp' },
  { id: 'aero', index: '05', label: 'Aerodynamics', image: '/images/aero-top-1200.webp' },
  { id: 'interior', index: '06', label: 'Interior', image: '/images/cockpit-1200.webp' },
  { id: 'gallery', index: '07', label: 'Gallery', image: '/images/gallery-1-900.webp' },
  { id: 'philosophy', index: '08', label: 'Philosophy', image: '/images/philosophy-1200.webp' },
  { id: 'invitation', index: '09', label: 'Invitation', image: '/images/invitation-1280.webp' },
] as const;
