import { COVER_MS, REVEAL_MS, useRouter } from '../lib/router';
import { Mark } from './ui/Logo';

/** How tall each bar stands before the row fills the screen: a bar chart that keeps rising. */
const BARS = [38, 62, 46, 78, 56, 90, 70];

/** The page transition between the site and the dashboard: seven chart bars rise to cover the screen, then lift away. */
export function Shutter() {
  const { phase } = useRouter();
  if (phase === 'idle') return null;
  const covering = phase === 'cover';
  return (
    <div className="pointer-events-auto fixed inset-0 z-[150] flex" aria-hidden>
      {BARS.map((h, i) => (
        <div key={i} className="relative h-full flex-1">
          <div
            className="absolute inset-x-0 bottom-0 bg-forest"
            style={
              covering
                ? { height: '100%', animation: `shutter-rise-${i} ${COVER_MS}ms cubic-bezier(0.65,0,0.35,1) both`, ['--h' as string]: `${h}%` }
                : { height: '100%', animation: `shutter-leave ${REVEAL_MS - 80}ms cubic-bezier(0.65,0,0.35,1) ${i * 28}ms both` }
            }
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-volt" />
          </div>
          <style>{`@keyframes shutter-rise-${i}{0%{transform:translateY(100%)}55%{transform:translateY(${100 - h}%)}100%{transform:translateY(0)}}`}</style>
        </div>
      ))}
      <style>{`@keyframes shutter-leave{to{transform:translateY(-101%)}}@keyframes shutter-mark{0%,30%{opacity:0;transform:scale(.8)}60%,100%{opacity:1;transform:scale(1)}}`}</style>
      <div className="absolute inset-0 grid place-items-center" style={covering ? { animation: `shutter-mark ${COVER_MS}ms ease both` } : { opacity: 0, transition: 'opacity .2s' }}>
        <Mark className="h-14 w-14" />
      </div>
    </div>
  );
}
