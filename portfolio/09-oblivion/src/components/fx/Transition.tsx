// The cut between the website and the player hub: horizontal slices slam shut from alternating sides, then open.
import { COVER_MS, REVEAL_MS, useRouter } from '../../lib/router';
import { Mark } from '../ui/Logo';

const SLICES = 7;

export function SliceTransition() {
  const { phase } = useRouter();
  if (phase === 'idle') return null;
  const covering = phase === 'cover';
  return (
    <div className="fixed inset-0 z-[150] flex flex-col" aria-hidden data-testid="transition">
      {Array.from({ length: SLICES }, (_, i) => {
        const fromLeft = i % 2 === 0;
        return (
          <span
            key={i}
            className="relative block flex-1 bg-void"
            style={{
              transformOrigin: covering ? (fromLeft ? 'left' : 'right') : fromLeft ? 'right' : 'left',
              animation: `${covering ? 'slice-in' : 'slice-out'} ${covering ? COVER_MS - 180 : REVEAL_MS - 200}ms cubic-bezier(0.7,0,0.2,1) ${i * 26}ms both`,
              boxShadow: `inset ${fromLeft ? '-3px' : '3px'} 0 0 ${i % 3 === 0 ? 'var(--color-acid)' : i % 3 === 1 ? 'var(--color-volt)' : 'var(--color-rage)'}`,
            }}
          />
        );
      })}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ animation: covering ? `slice-mark ${COVER_MS}ms steps(3,end) both` : `slice-mark-out ${REVEAL_MS / 2}ms linear both` }}>
        <Mark className="h-16 w-16" />
      </span>
      <style>{'@keyframes slice-in{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes slice-out{from{transform:scaleX(1)}to{transform:scaleX(0)}}@keyframes slice-mark{0%,55%{opacity:0;transform:translate(-50%,-50%) scale(1.4) skewX(-20deg)}100%{opacity:1;transform:translate(-50%,-50%)}}@keyframes slice-mark-out{to{opacity:0}}'}</style>
    </div>
  );
}
