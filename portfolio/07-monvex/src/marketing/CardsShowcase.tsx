// Section C: the three cards, shown as a turning carousel with the details of whichever is in front.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BankCard } from '../components/bank/BankCard';
import { Icon } from '../components/ui/Icon';
import { EASE } from '../components/ui/kit';
import { CARDS, type CardId } from '../data/cards';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { Reveal, SectionHead } from './parts';

const PLAN_FOR: Record<CardId, string> = { flow: 'Every plan', onyx: 'Premium and Business', atlas: 'Business' };
const ORDER: CardId[] = ['flow', 'onyx', 'atlas'];

export function CardsShowcase() {
  const { state } = useDemo();
  const [selected, setSelected] = useState<CardId>('onyx');
  const [flipped, setFlipped] = useState(false);
  const info = CARDS.find((c) => c.id === selected)!;
  const at = ORDER.indexOf(selected);

  const choose = (id: CardId) => {
    setSelected(id);
    setFlipped(false);
  };
  /** -1 = waiting on the left, 0 = in front, 1 = waiting on the right */
  const slot = (id: CardId) => {
    const d = (ORDER.indexOf(id) - at + 3) % 3;
    return d === 0 ? 0 : d === 1 ? 1 : -1;
  };

  return (
    <section id="cards" className="on-dark relative isolate overflow-hidden bg-forest py-[clamp(4.5rem,10vw,9rem)] text-white">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="ledger absolute inset-0 opacity-70 [mask-image:radial-gradient(70%_70%_at_30%_50%,#000,transparent_80%)]" />
        <div className="absolute left-[8%] top-[18%] h-[70%] w-[46%] bg-[radial-gradient(closest-side,rgb(16_166_114/0.34),transparent)]" />
      </div>
      <div className="wrap">
        <SectionHead index="C" kicker="Digital cards" lines={['Three cards.', 'One set of controls.']} accentLine={1} dark>
          <p>Virtual for the internet, metal for the everyday, and a business card that keeps work money separate. Pick one to turn it around.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,6vw,4.5rem)] grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* carousel */}
          <Reveal className="lg:col-span-7">
            <div className="relative mx-auto h-[clamp(15rem,46vw,24rem)] w-full max-w-[40rem] [perspective:1600px]">
              {ORDER.map((id) => {
                const s = slot(id);
                const front = s === 0;
                return (
                  <motion.div
                    key={id}
                    className="absolute left-1/2 top-1/2 w-[62%] max-w-[24rem]"
                    style={{ x: '-50%', y: '-50%', zIndex: front ? 3 : 1 }}
                    animate={{ translateX: `${s * 46}%`, rotateY: s * -38, rotateZ: s * 4, scale: front ? 1 : 0.76, opacity: front ? 1 : 0.55 }}
                    transition={{ duration: 0.85, ease: EASE }}
                  >
                    {front ? (
                      <BankCard id={id} holder={state.profile.name} flipped={flipped} />
                    ) : (
                      <button type="button" onClick={() => choose(id)} aria-label={`Bring the ${CARDS.find((c) => c.id === id)!.name} card forward`} className="block w-full rounded-[1.2rem] transition-transform duration-500 hover:-translate-y-2">
                        <BankCard id={id} holder={state.profile.name} />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <div role="radiogroup" aria-label="Choose a card" className="inline-flex rounded-full bg-white/10 p-1">
                {ORDER.map((id) => {
                  const on = id === selected;
                  const c = CARDS.find((x) => x.id === id)!;
                  return (
                    <button key={id} type="button" role="radio" aria-checked={on} onClick={() => choose(id)} className={`relative min-h-10 rounded-full px-5 text-sm font-semibold transition-colors ${on ? 'text-night' : 'text-white/75 hover:text-white'}`}>
                      {on && <motion.span layoutId="card-tab" className="absolute inset-0 rounded-full bg-volt" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                      <span className="relative">{c.name}</span>
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={() => setFlipped((v) => !v)} aria-pressed={flipped} className="btn btn-ghost-dark btn-sm">
                <Icon name="flip" className="h-4 w-4" /> {flipped ? 'Show front' : 'Flip card'}
              </button>
            </div>
          </Reveal>

          {/* details */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div key={selected} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.4, ease: EASE }} aria-live="polite">
                <p className="kicker text-volt">{info.kind} card</p>
                <h3 className="display mt-3 text-[clamp(2.4rem,5vw,3.75rem)]">Monvex {info.name}</h3>
                <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/75">{info.blurb}</p>
                <ul className="mt-6 grid gap-3">
                  {info.perks.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-white/90">
                      <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-volt text-night">
                        <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <dl className="mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 text-sm">
                  <div>
                    <dt className="text-white/55">Made of</dt>
                    <dd className="mt-1 font-semibold">{info.material}</dd>
                  </div>
                  <div>
                    <dt className="text-white/55">Included with</dt>
                    <dd className="mt-1 font-semibold">{PLAN_FOR[selected]}</dd>
                  </div>
                  <div>
                    <dt className="text-white/55">Sample number</dt>
                    <dd className="mt-1 font-[family-name:var(--font-mono)]">•••• {info.number.slice(-4)}</dd>
                  </div>
                  <div>
                    <dt className="text-white/55">Status in the demo</dt>
                    <dd className="mt-1 font-semibold">{state.cards[selected].frozen ? 'Frozen' : 'Active'}</dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link to="/dashboard/cards" className="btn btn-volt">
                Manage cards in the dashboard <Icon name="arrowRight" className="go h-4 w-4" />
              </Link>
            </div>
            <p className="mt-4 text-[0.8125rem] text-white/55">Fictional cards with invented details. They cannot be used to pay.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
