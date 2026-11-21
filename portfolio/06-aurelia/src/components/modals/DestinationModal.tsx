import { useSite } from '../../context/Site';
import { JOURNEYS, destination, euro, moodLabel, property, seasonLabel } from '../../data/content';
import { Arrow } from '../Icons';
import { Picture } from '../Picture';
import { Season } from '../Season';
import { Sheet } from '../Sheet';

export function DestinationModal({ id }: { id: string }) {
  const { closeModal, openModal } = useSite();
  const d = destination(id);
  if (!d) return null;
  const stay = d.property ? property(d.property) : undefined;
  const journeys = JOURNEYS.filter((j) => j.destination === d.id);

  return (
    <Sheet label={`${d.name} — destination`} onClose={closeModal}>
      <div className="relative h-[38svh] min-h-[15rem] overflow-hidden rounded-t-[2rem] md:h-[24rem]">
        <Picture src={d.wide} alt={d.wideAlt} sizes="(min-width: 1100px) 1088px, 100vw" className="h-full w-full object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss/75 via-abyss/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10">
          <p className="label text-white/80">{d.region} · {d.coords}</p>
          <h2 className="display mt-3 text-[clamp(2.6rem,7vw,5.5rem)]">{d.name}</h2>
        </div>
      </div>

      <div className="grid gap-10 p-6 md:p-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <p className="serif-i text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight text-ocean">{d.tagline}.</p>
          <p className="mt-5 max-w-prose text-[1.0625rem] leading-relaxed text-ink/80">{d.intro}</p>

          <h3 className="label mt-9 text-ink/55">Only with Aurelia</h3>
          <ul className="mt-4 space-y-3">
            {d.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[1.0625rem]">
                <span className="mt-[0.6em] h-1.5 w-1.5 flex-none rounded-full bg-sunset" />
                {h}
              </li>
            ))}
          </ul>

          <h3 className="label mt-10 text-ink/55">Journeys here <span className="normal-case tracking-normal text-ink/45">— fictional itineraries</span></h3>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
            {journeys.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                <div className="min-w-0">
                  <p className="serif text-xl leading-tight">{j.title}</p>
                  <p className="mt-1 text-sm text-ink/60">
                    {moodLabel(j.mood)} · {j.nights} nights · {seasonLabel(j.months)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-ink/70">from {euro(j.from)} pp*</span>
                  <button
                    type="button"
                    onClick={() => openModal({ kind: 'inquiry', prefill: { destination: d.id, style: j.mood, subject: `${j.title} · ${d.name}` } })}
                    className="link text-sm font-semibold text-ocean"
                  >
                    Enquire
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink/55">* Illustrative concept prices. Nothing on this site can be booked.</p>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-[1.75rem] bg-sand/60 p-6 md:p-7">
            <h3 className="label text-ink/55">When to go</h3>
            <div className="mt-4">
              <Season months={d.months} />
            </div>
            <p className="mt-3 text-sm text-ink/70">Best {seasonLabel(d.months)}</p>

            <dl className="mt-7 grid grid-cols-2 gap-5 border-t border-ink/10 pt-6">
              <div>
                <dt className="label text-ink/55">Ideal stay</dt>
                <dd className="serif mt-2 text-xl">{d.stay}</dd>
              </div>
              <div>
                <dt className="label text-ink/55">In the mood for</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {d.moods.map((m) => (
                    <span key={m} className="chip !min-h-7 !px-2.5 text-ink/80">
                      {moodLabel(m)}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {stay && (
            <button
              type="button"
              onClick={() => openModal({ kind: 'property', id: stay.id })}
              className="group mt-4 flex w-full items-center gap-4 rounded-[1.75rem] border border-ink/12 p-3 pr-5 text-left transition-colors hover:border-ocean/60 hover:bg-shell"
            >
              <span className="h-20 w-24 flex-none overflow-hidden rounded-[1.1rem]">
                <Picture src={stay.images[0].src} alt="" sizes="96px" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="label block text-ink/55">Where to stay</span>
                <span className="serif mt-1 block text-xl leading-tight">{stay.name}</span>
              </span>
              <Arrow />
            </button>
          )}

          <button type="button" onClick={() => openModal({ kind: 'inquiry', prefill: { destination: d.id, subject: d.name } })} className="btn btn-sun mt-6 w-full">
            Plan this journey <Arrow />
          </button>
        </aside>
      </div>
    </Sheet>
  );
}
