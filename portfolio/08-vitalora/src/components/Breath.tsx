import { COVER_MS, REVEAL_MS, useRouter } from '../lib/router';
import { Mark } from './ui/Logo';

/** The transition between the website and the portal: a soft mint circle breathes out over the screen, then fades. */
export function Breath() {
  const { phase } = useRouter();
  if (phase === 'idle') return null;
  const covering = phase === 'cover';
  return (
    <div className="fixed inset-0 z-[150] grid place-items-center overflow-hidden" aria-hidden style={covering ? undefined : { animation: `breath-out ${REVEAL_MS}ms var(--ease-calm) both` }}>
      <span className="absolute left-1/2 top-1/2 aspect-square w-[150vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mint-soft" style={covering ? { animation: `breath-in ${COVER_MS}ms var(--ease-breath) both` } : undefined} />
      <span className="absolute left-1/2 top-1/2 aspect-square w-[150vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ice" style={covering ? { animation: `breath-in ${COVER_MS}ms var(--ease-breath) 70ms both` } : undefined} />
      <span className="relative" style={covering ? { animation: `breath-mark ${COVER_MS}ms var(--ease-calm) both` } : undefined}>
        <Mark className="h-14 w-14" />
      </span>
      <style>{`@keyframes breath-in{from{transform:translate(-50%,-50%) scale(0)}to{transform:translate(-50%,-50%) scale(1)}}@keyframes breath-out{to{opacity:0}}@keyframes breath-mark{0%,40%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
}
