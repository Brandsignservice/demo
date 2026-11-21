import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '../components/Button';
import { SplitReveal } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { WatchSlot, makePose } from '../components/WatchSlot';
import { useExperience } from '../context/Experience';
import { FINISHES, FINISH_ORDER } from '../lib/watch/finishes';

const EASE = [0.16, 1, 0.3, 1] as const;

function GiantName({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      className="display pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 select-none whitespace-nowrap text-center text-[clamp(4rem,20.5vw,26rem)] text-bone/[0.92]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={name} className="inline-flex overflow-hidden pb-[0.08em]">
          {name.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ y: '110%' }}
              animate={{ y: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 + i * 0.035 } }}
              exit={{ y: '-110%', transition: { duration: 0.45, ease: [0.7, 0, 0.84, 0], delay: i * 0.02 } }}
            >
              {ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export function Collection() {
  const { finish, setFinish, openReserve } = useExperience();
  const pose = useRef(makePose({ rx: 0.1, ry: -0.36, rz: 0.03, fitW: 0.5, fitH: 0.46, parallax: 0.9 })).current;
  const f = FINISHES[finish];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = FINISH_ORDER[(i + dir + FINISH_ORDER.length) % FINISH_ORDER.length];
    setFinish(next);
    document.getElementById(`finish-${next}`)?.focus();
  };

  return (
    <section id="collection" className="relative overflow-clip pt-28 lg:pt-44" aria-labelledby="collection-title">
      <div className="absolute inset-0" aria-hidden="true">
        <motion.div
          className="absolute left-1/2 top-[56%] aspect-square w-[min(140vw,120svh)] -translate-x-1/2 -translate-y-1/2"
          animate={{ background: `radial-gradient(closest-side, ${f.glow}, transparent 72%)` }}
          transition={{ duration: 1.2 }}
        />
      </div>

      <div className="wrap relative z-30">
        <SectionLabel index="05" label="Colour collection" meta="Three finishes · One edition" />
        <SplitReveal
          id="collection-title"
          className="headline mt-10 max-w-3xl text-[clamp(2rem,4.6vw,4.5rem)] lg:mt-14"
          text={['Three ways to', { text: 'wear the light.', className: 'serif-accent text-ember' }]}
        />
      </div>

      <div className="relative h-[74svh] min-h-[30rem] lg:h-[88svh]">
        <GiantName name={f.name} />
        <WatchSlot pose={pose} className="absolute inset-0" />
      </div>

      <div className="wrap relative z-30 -mt-10 pb-28 lg:-mt-24 lg:pb-40">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="tabular font-mono text-xs text-ember">
                  {f.index}
                  <span className="text-fog"> / 03</span>
                </p>
                <p className="headline mt-4 text-3xl lg:text-4xl">{f.material}</p>
                <p className="eyebrow mt-4">{f.strapName}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4" role="radiogroup" aria-label="Choose a finish">
            <div className="flex justify-start gap-3 lg:justify-center">
              {FINISH_ORDER.map((id, i) => {
                const item = FINISHES[id];
                const selected = id === finish;
                return (
                  <button
                    key={id}
                    id={`finish-${id}`}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setFinish(id)}
                    onKeyDown={(e) => onKey(e, i)}
                    className="group flex flex-col items-center gap-3 px-2"
                  >
                    <span
                      className={`relative grid size-14 place-items-center rounded-full border transition-colors duration-500 ${
                        selected ? 'border-ember' : 'border-white/15 group-hover:border-white/50'
                      }`}
                    >
                      <span
                        className={`size-10 rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.5),inset_0_-3px_6px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-expo ${selected ? 'scale-100' : 'scale-90 group-hover:scale-100'}`}
                        style={{ background: item.swatch }}
                      />
                    </span>
                    <span className={`eyebrow transition-colors duration-300 ${selected ? '!text-bone' : ''}`}>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 lg:pl-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.05 }}
              >
                <p className="max-w-sm text-[0.9375rem] leading-relaxed text-mist">{f.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <p className="tabular text-3xl font-light tracking-tight">{f.price}</p>
                  <Button onClick={openReserve}>Reserve {f.name}</Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
