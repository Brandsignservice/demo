// Section E: the leaderboard.
import { Board } from '../components/esports/Board';
import { Reveal, SectionHead } from './parts';

export function Players() {
  return (
    <section id="players" className="relative isolate overflow-clip bg-abyss py-[clamp(5rem,10vw,9rem)]" aria-labelledby="players-title">
      <div className="glow-acid pointer-events-none absolute -left-[10%] top-[5%] -z-10 h-[40%] w-[45%] opacity-40" aria-hidden />
      <div className="wrap">
        <SectionHead id="players-title" n="05" name="Top players" lines={['The ladder', 'never sleeps.']} hollow={1}>
          <p>Season points across every title, updated after each (simulated) match. Sort it, filter it, and open any player for the full picture.</p>
        </SectionHead>
        <Reveal className="mt-9" y={36}>
          <Board variant="site" />
        </Reveal>
      </div>
    </section>
  );
}
