// The match simulation: a hook that plays a scripted match back tick by tick, and the scoreboard that shows it.
// It is a replay of invented data on a timer. Nothing here is live.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { game } from '../../data/games';
import { team } from '../../data/teams';
import { tournament, type Match } from '../../data/tournaments';
import { Icon } from '../ui/Icon';
import { Roll, SNAP, Segmented } from '../ui/kit';
import { Crest } from './Crest';

export type Speed = 1 | 2 | 4;
const TICK_MS = 3400;

export function useMatchSim(m: Match, visible = true) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(m.joinAt);
  const [playing, setPlaying] = useState(!reduce);
  const [speed, setSpeed] = useState<Speed>(1);
  const done = index >= m.ticks.length;

  useEffect(() => {
    if (!playing || done || !visible) return;
    const t = window.setTimeout(() => setIndex((i) => Math.min(m.ticks.length, i + 1)), TICK_MS / speed);
    return () => window.clearTimeout(t);
  }, [playing, done, visible, index, speed, m.ticks.length]);

  const now = index > 0 ? m.ticks[index - 1] : null;
  return {
    index,
    total: m.ticks.length,
    a: now?.a ?? 0,
    b: now?.b ?? 0,
    last: now,
    done,
    playing: playing && !done,
    speed,
    setSpeed,
    toggle: () => setPlaying((p) => !p),
    step: () => setIndex((i) => Math.min(m.ticks.length, i + 1)),
    restart: () => {
      setIndex(0);
      setPlaying(true);
    },
    played: m.ticks.slice(0, index),
  };
}

/** One side's progress towards the target, as pips. */
function Pips({ value, target, color, flip = false }: { value: number; target: number; color: string; flip?: boolean }) {
  return (
    <span className={`flex gap-[3px] ${flip ? 'flex-row-reverse' : ''}`} aria-hidden>
      {Array.from({ length: target }, (_, i) => (
        <span key={i} className="h-2 flex-1 transition-colors duration-300" style={{ background: i < value ? color : 'rgb(255 255 255 / 0.1)', maxWidth: '1.6rem' }} />
      ))}
    </span>
  );
}

export function SimBoard({ m, compact = false }: { m: Match; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: '0px 0px -10% 0px' });
  const sim = useMatchSim(m, visible);
  const g = game(m.game);
  const ta = team(m.a!);
  const tb = team(m.b!);
  const t = tournament(m.tournamentId)!;
  const leader = sim.a === sim.b ? null : sim.a > sim.b ? ta : tb;
  const status = sim.done ? 'Final · simulated' : sim.playing ? 'Simulation running' : 'Simulation paused';

  return (
    <div ref={ref} data-testid="sim" data-match={m.id} data-index={sim.index} data-done={sim.done} data-playing={sim.playing} className={compact ? '' : 'cut relative bg-panel [--c:20px] [--edge:var(--color-line-2)]'}>
      <div className={compact ? '' : 'p-5 sm:p-7'}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="label text-mist">
            {t.name} · {m.stage} · {g.title}
          </p>
          <p className={`tag ${sim.done ? 'tag-plain' : sim.playing ? 'tag-rage' : 'tag-gold'}`} data-testid="sim-status">
            {!sim.done && sim.playing && (
              <span className="relative grid h-1.5 w-1.5 place-items-center">
                <span className="absolute h-1.5 w-1.5 bg-rage" style={{ animation: 'pulse-dot 1.4s ease-out infinite' }} />
                <span className="relative h-1.5 w-1.5 bg-rage" />
              </span>
            )}
            {status}
          </p>
        </div>

        {/* the score */}
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
          <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Crest id={ta.id} className="h-14 w-14 sm:h-20 sm:w-20" />
            <div className="min-w-0">
              <p className="title truncate text-[clamp(1.2rem,3vw,2rem)]" style={{ color: ta.ink }}>
                {ta.name}
              </p>
              <p className="label text-mist">
                {ta.tag} · {ta.region}
              </p>
            </div>
          </div>
          <div className="text-center" aria-live="polite" aria-atomic="true">
            <p className="figure flex items-center justify-center text-[clamp(3.4rem,11vw,7rem)]">
              <span data-testid="sim-a">
                <Roll value={sim.a} />
              </span>
              <span className="px-[0.12em] text-dim" aria-hidden>
                :
              </span>
              <span data-testid="sim-b">
                <Roll value={sim.b} />
              </span>
            </p>
            <p className="label mt-1 text-mist">
              First to {g.target} {g.unit}
            </p>
          </div>
          <div className="flex min-w-0 flex-col items-end gap-3 text-right sm:flex-row-reverse sm:items-center">
            <Crest id={tb.id} className="h-14 w-14 sm:h-20 sm:w-20" />
            <div className="min-w-0">
              <p className="title truncate text-[clamp(1.2rem,3vw,2rem)]" style={{ color: tb.ink }}>
                {tb.name}
              </p>
              <p className="label text-mist">
                {tb.tag} · {tb.region}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Pips value={sim.a} target={g.target} color={ta.color} />
          <Pips value={sim.b} target={g.target} color={tb.color} flip />
        </div>

        {/* what just happened */}
        <div className="@container mt-6"><div className="grid grid-cols-1 gap-5 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-end">
          <div>
            <p className="label text-mist">
              {g.unit === 'maps' ? 'Map' : g.unit.replace(/s$/, '')} {sim.index} of {sim.total} played{leader ? ` · ${leader.tag} lead` : sim.index ? ' · level' : ''}
            </p>
            <ul className="mt-3 grid grid-cols-1 min-h-[6.5rem] content-start gap-1.5" data-testid="sim-feed">
              <AnimatePresence initial={false} mode="popLayout">
                {[...sim.played].reverse().slice(0, 3).map((k, i) => {
                  const side = k.winner === 'a' ? ta : tb;
                  return (
                    <motion.li key={k.n} layout initial={{ opacity: 0, x: -18 }} animate={{ opacity: i === 0 ? 1 : 0.55, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: SNAP }} className="flex items-center gap-3 text-[0.9375rem]">
                      <span className="label w-9 flex-none text-dim">#{String(k.n).padStart(2, '0')}</span>
                      <span className="h-3 w-1 flex-none" style={{ background: side.color }} />
                      <span className="min-w-0 truncate">{k.note}</span>
                      {k.hot && i === 0 && <span className="tag tag-acid flex-none">Key</span>}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {sim.index === 0 && <li className="text-[0.9375rem] text-mist">Waiting for the first {g.unit.replace(/s$/, '')}…</li>}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Simulation controls">
            <button type="button" onClick={sim.done ? sim.restart : sim.toggle} className="btn btn-acid btn-sm" data-testid="sim-toggle">
              <Icon name={sim.done ? 'restart' : sim.playing ? 'pause' : 'play'} className="h-4 w-4" />
              {sim.done ? 'Run again' : sim.playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={sim.step} disabled={sim.done} className="btn btn-line btn-sm" data-testid="sim-step">
              Next {g.unit.replace(/s$/, '')}
            </button>
            <Segmented label="Simulation speed" size="sm" value={sim.speed} onChange={sim.setSpeed} options={[{ value: 1, label: '1×' }, { value: 2, label: '2×' }, { value: 4, label: '4×' }]} />
            <button type="button" onClick={sim.restart} aria-label="Restart the simulation" className="grid h-10 w-10 place-items-center text-mist transition-colors hover:bg-white/8 hover:text-bone" data-testid="sim-restart">
              <Icon name="restart" className="h-4 w-4" />
            </button>
          </div>
        </div>
        </div>

        {/* every tick so far, as a strip */}
        <div className="mt-5 flex flex-wrap gap-[3px]" role="img" aria-label={`${ta.name} ${sim.a}, ${tb.name} ${sim.b} after ${sim.index} of ${sim.total}`} data-testid="sim-strip">
          {m.ticks.map((k, i) => (
            <span key={k.n} className="h-3 w-3 transition-all duration-300 sm:h-3.5 sm:w-3.5" style={{ background: i < sim.index ? (k.winner === 'a' ? ta.color : tb.color) : 'rgb(255 255 255 / 0.07)', transform: i === sim.index - 1 ? 'scale(1.35)' : undefined }} />
          ))}
        </div>
        <p className="mt-4 text-[0.8125rem] text-mist">A scripted simulation of an invented match, replayed on a timer. It is not a live broadcast and no real result is shown.</p>
      </div>
    </div>
  );
}
