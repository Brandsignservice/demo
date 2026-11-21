import type { DependencyList, RefObject } from 'react';
import { useSite } from '../context/Site';
import { reveals } from '../lib/reveal';
import { useGsap } from './useGsap';

/** Arms the declarative reveals inside `scope` once the opening sequence has finished. */
export function useReveals(scope: RefObject<HTMLElement | null>, deps: DependencyList = [], extra?: () => void) {
  const { entered } = useSite();
  useGsap(
    scope,
    () => {
      if (!entered || !scope.current) return;
      reveals(scope.current);
      extra?.();
    },
    [entered, ...deps],
  );
}
