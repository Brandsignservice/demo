/**
 * A tide line: layered wave bands that drift sideways at different speeds.
 * Each band is drawn twice side by side and slid by half its width, so the loop is seamless.
 */
const BANDS = [
  { d: 'M0 34c120-28 240-28 360 0s240 28 360 0 240-28 360 0 240 28 360 0v66H0z', opacity: 0.35, seconds: 26, y: 0 },
  { d: 'M0 46c120 22 240 22 360 0s240-22 360 0 240 22 360 0 240-22 360 0v54H0z', opacity: 0.6, seconds: 19, y: 6 },
  { d: 'M0 62c120-20 240-20 360 0s240 20 360 0 240-20 360 0 240 20 360 0v38H0z', opacity: 1, seconds: 14, y: 14 },
];

export function Waves({ className = '', fill = 'var(--color-ivory)', flip = false }: { className?: string; fill?: string; flip?: boolean }) {
  return (
    <div className={`pointer-events-none h-[clamp(3.25rem,7vw,6.5rem)] w-full overflow-hidden ${flip ? 'rotate-180' : ''} ${className}`} aria-hidden>
      {BANDS.map((b, i) => (
        <div key={i} data-wave={i} className="absolute inset-x-0 bottom-0 h-full">
          <svg
            viewBox="0 0 2880 100"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-full w-[200%] min-w-[1800px] max-w-none"
            style={{ animation: `drift ${b.seconds}s linear infinite`, transform: 'translate3d(0,0,0)' }}
          >
            <g fill={fill} opacity={b.opacity} transform={`translate(0 ${b.y})`}>
              <path d={b.d} />
              <path d={b.d} transform="translate(1440 0)" />
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}
