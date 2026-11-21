import type { DependencyList, RefObject } from 'react';
import { useShop } from '../context/Shop';
import { reveals } from '../lib/reveal';
import { useGsap } from './useGsap';

/** Arms the declarative reveals inside `scope` once the opening sequence has finished. */
export function useReveals(scope: RefObject<HTMLElement | null>, deps: DependencyList = [], extra?: () => void) {
  const { entered } = useShop();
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
