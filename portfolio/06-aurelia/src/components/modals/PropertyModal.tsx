import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../../context/Site';
import { destination, euro, property } from '../../data/content';
import { Arrow, Chevron } from '../Icons';
import { Picture } from '../Picture';
import { Sheet } from '../Sheet';

export function PropertyModal({ id }: { id: string }) {
  const { closeModal, openModal } = useSite();
  const [index, setIndex] = useState(0);
  const p = property(id);
  if (!p) return null;
  const d = destination(p.destination);
  const count = p.images.length;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  const shot = p.images[index];

  return (
    <Sheet label={`${p.name} — property details`} onClose={closeModal}>
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        {/* gallery */}
        <div className="p-3 pb-0 lg:p-4 lg:pr-0" role="group" aria-roledescription="gallery" aria-label={`${p.name} photographs`} onKeyDown={onKey}>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[1.6rem] bg-sand lg:aspect-auto lg:h-[min(34rem,58vh)]">
            <AnimatePresence initial={false}>
              <motion.div
                key={shot.src}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              >
                <Picture src={shot.src} alt={shot.alt} sizes="(min-width: 1024px) 600px, 100vw" className="h-full w-full object-cover" priority />
              </motion.div>
            </AnimatePresence>
            <p className="absolute bottom-3 left-3 rounded-full bg-abyss/70 px-3.5 py-1.5 text-xs text-white backdrop-blur" aria-live="polite">
              {index + 1} / {count} · {shot.caption}
            </p>
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" className="grid h-10 w-10 place-items-center rounded-full bg-shell/90 text-ink backdrop-blur hover:bg-shell">
                <Chevron className="h-4 w-4 rotate-180" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photograph" className="grid h-10 w-10 place-items-center rounded-full bg-shell/90 text-ink backdrop-blur hover:bg-shell">
                <Chevron />
              </button>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {p.images.map((im, i) => (
              <button
                key={im.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photograph ${i + 1}: ${im.caption}`}
                aria-current={i === index}
                className={`relative aspect-[3/2] overflow-hidden rounded-[1rem] transition-opacity ${i === index ? 'ring-2 ring-sunset ring-offset-2 ring-offset-shell' : 'opacity-60 hover:opacity-100'}`}
              >
                <Picture src={im.src} alt="" sizes="200px" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* details */}
        <div className="p-6 md:p-9 lg:pt-14">
          <p className="label eyebrow text-ink/60">{p.location}</p>
          <h2 className="display mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)]">{p.name}</h2>
          <p className="serif-i mt-4 text-[1.35rem] leading-snug text-ocean">{p.line}</p>
          <p className="mt-4 leading-relaxed text-ink/80">{p.description}</p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {p.highlights.map((h) => (
              <li key={h} className="chip text-ink/85">
                {h}
              </li>
            ))}
          </ul>

          <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-ink/10 py-5">
            {p.facts.map((f) => (
              <div key={f.label}>
                <dt className="label text-ink/55">{f.label}</dt>
                <dd className="serif mt-1.5 text-lg leading-tight">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="grid gap-8 border-t border-ink/10 p-6 md:p-9 lg:grid-cols-[1.15fr_1fr] lg:gap-0">
        <div className="lg:pr-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="serif text-2xl">Starting rates</h3>
            <span className="rounded-full bg-sunset/15 px-3 py-1 text-xs font-semibold text-ember">Fictional concept data</span>
          </div>
          <table className="mt-4 w-full text-left">
            <caption className="sr-only">Illustrative nightly rates for {p.name}</caption>
            <thead>
              <tr className="label text-ink/55">
                <th scope="col" className="pb-2 font-[inherit]">Stay</th>
                <th scope="col" className="hidden pb-2 font-[inherit] sm:table-cell">Sleeps</th>
                <th scope="col" className="pb-2 text-right font-[inherit]">From / night</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10 border-y border-ink/10">
              {p.rates.map((r) => (
                <tr key={r.room}>
                  <th scope="row" className="py-3.5 pr-3 font-medium">
                    {r.room}
                    <span className="block text-sm font-normal text-ink/60 sm:hidden">{r.sleeps}</span>
                  </th>
                  <td className="hidden py-3.5 pr-3 text-ink/70 sm:table-cell">{r.sleeps}</td>
                  <td className="serif py-3.5 text-right text-xl">{euro(r.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-ink/60">
            This property does not exist. Names, details and rates are invented for a portfolio concept, and photographs show real places that are not connected to it.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3 lg:pl-9">
          <button type="button" onClick={() => openModal({ kind: 'inquiry', prefill: { destination: p.destination, subject: p.name } })} className="btn btn-sun w-full">
            Enquire about this residence <Arrow />
          </button>
          {d && (
            <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="btn btn-line w-full">
              Explore {d.name}
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
