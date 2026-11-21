import { createContext, useContext } from 'react';
import type { WatchStage } from '../lib/watch/WatchStage';
import type { FinishId } from '../lib/watch/finishes';

export type WebGLStatus = 'pending' | 'ready' | 'fallback';

export interface ExperienceValue {
  stage: WatchStage | null;
  webgl: WebGLStatus;
  /** true once the loader has left the screen */
  entered: boolean;
  finish: FinishId;
  setFinish: (id: FinishId) => void;
  openReserve: () => void;
  openNotice: (kind: 'privacy' | 'terms') => void;
}

export const ExperienceContext = createContext<ExperienceValue | null>(null);

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience must be used inside <ExperienceContext>');
  return ctx;
}
