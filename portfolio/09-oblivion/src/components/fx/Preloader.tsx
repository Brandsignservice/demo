// The boot sequence shown once per session before the hero: the mark draws itself, a counter runs to 100
// while fonts and the hero artwork load, then the screen cuts away.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { largest } from '../ui/Picture';
import { Mark, Wordmark } from '../ui/Logo';

const LOG = ['INIT OBLIVION//OS 4.0', 'LINKING ARENAS ........ OK', 'SYNCING ROSTERS ....... OK', 'LOADING CONCEPT DATA .. OK', 'READY'];
const MIN_MS = 1900;

export function Preloader({ onDone }: { onDone: () => void }) {
  const [value, setValue] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let raf = 0;
    let loaded = false;
    const started = performance.now();
    const img = new Image();
    img.src = largest('/images/hero');
    const ready = Promise.all([document.fonts?.ready ?? Promise.resolve(), img.decode().catch(() => undefined)]);
    Promise.race([ready, new Promise((r) => window.setTimeout(r, 4500))]).then(() => (loaded = true));
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / MIN_MS);
      // run freely to 86, then wait there for the assets
      const eased = 1 - Math.pow(1 - t, 2.2);
      const next = loaded ? eased * 100 : Math.min(86, eased * 100);
      setValue(next);
      if (t >= 1 && loaded) {
        setValue(100);
        window.setTimeout(() => setLeaving(true), 260);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const shown = Math.floor(value);
  return (
    <motion.div
      className="fixed inset-0 z-[200] overflow-hidden bg-void"
      role="status"
      aria-label="Loading Oblivion"
      data-testid="preloader"
      initial={false}
      animate={leaving ? { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' } : { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
      transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
      onAnimationComplete={() => leaving && done.current()}
    >
      <div className="gridlines absolute inset-0 opacity-60" aria-hidden />
      <div className="scan absolute inset-0" aria-hidden />
      <div className="glow-volt absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 opacity-50" aria-hidden />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 sm:p-8">
        <p className="label text-mist">Oblivion//OS · concept build</p>
        <p className="label text-acid" style={{ animation: 'blink 1s steps(1) infinite' }}>
          ● Booting
        </p>
      </div>

      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-6">
        <Mark className="h-24 w-24 sm:h-32 sm:w-32" draw />
        <Wordmark className="text-[1.6rem] sm:text-[2.2rem]" />
        <div className="h-1 w-56 overflow-hidden bg-white/10 sm:w-72">
          <div className="h-full origin-left bg-acid" style={{ transform: `scaleX(${value / 100})` }} />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 sm:p-8">
        <ul className="label grid grid-cols-1 gap-1 text-mist" aria-hidden>
          {LOG.map((line, i) => (
            <li key={line} className={`transition-opacity duration-200 ${value >= (i + 1) * 19 ? 'opacity-100' : 'opacity-0'} ${i === LOG.length - 1 ? 'text-acid' : ''}`}>
              &gt; {line}
            </li>
          ))}
        </ul>
        <p className="figure text-[clamp(4rem,16vw,11rem)] text-bone" aria-hidden>
          {String(shown).padStart(3, '0')}
        </p>
      </div>
    </motion.div>
  );
}

/** Whether to play the boot sequence: once per session, never under reduced motion, and not when `?intro=0`. */
export function shouldBoot() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (new URLSearchParams(window.location.search).get('intro') === '0') return false;
    if (sessionStorage.getItem('oblivion:booted')) return false;
    sessionStorage.setItem('oblivion:booted', '1');
    return true;
  } catch {
    return false;
  }
}
