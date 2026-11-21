import { useSite } from '../../context/Site';
import { STORIES, destination } from '../../data/content';
import { Arrow } from '../Icons';
import { Picture } from '../Picture';
import { Sheet } from '../Sheet';

export function StoryModal({ id }: { id: string }) {
  const { closeModal, openModal } = useSite();
  const s = STORIES.find((x) => x.id === id);
  if (!s) return null;
  const d = s.destination ? destination(s.destination) : undefined;
  const [first, ...rest] = s.body;

  return (
    <Sheet label={`${s.title} — journal story`} onClose={closeModal} width="max-w-[52rem]">
      <article>
        <div className="relative aspect-[3/2] overflow-hidden rounded-t-[2rem] md:aspect-[16/9]">
          <Picture src={s.image} alt={s.alt} sizes="(min-width: 840px) 832px, 100vw" className="h-full w-full object-cover" priority />
        </div>
        <div className="mx-auto max-w-[40rem] px-6 pb-12 pt-9 md:px-4 md:pt-12">
          <p className="label eyebrow text-ink/60">
            {s.kicker} · {s.read}
          </p>
          <h2 className="serif mt-5 text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.02]">{s.title}</h2>
          <p className="serif-i mt-5 text-[1.4rem] leading-snug text-ocean">{s.excerpt}</p>

          <p className="mt-8 text-[1.0938rem] leading-[1.8] text-ink/85 first-letter:float-left first-letter:mr-3 first-letter:font-[family-name:var(--font-display)] first-letter:text-[4.2rem] first-letter:leading-[0.8] first-letter:text-ember">
            {first}
          </p>
          <blockquote className="my-10 border-l-2 border-sunset pl-6">
            <p className="serif-i text-[clamp(1.5rem,3.2vw,2rem)] leading-tight">“{s.quote}”</p>
          </blockquote>
          {rest.map((para) => (
            <p key={para.slice(0, 24)} className="mt-6 text-[1.0938rem] leading-[1.8] text-ink/85">
              {para}
            </p>
          ))}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
            <p className="text-xs text-ink/60">Fictional editorial written for this concept.</p>
            {d ? (
              <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="btn btn-ocean btn-sm">
                Explore {d.name} <Arrow />
              </button>
            ) : (
              <button type="button" onClick={() => openModal({ kind: 'inquiry', prefill: { style: 'adventure', subject: 'Luxury Safari Journeys' } })} className="btn btn-ocean btn-sm">
                Ask about safaris <Arrow />
              </button>
            )}
          </div>
        </div>
      </article>
    </Sheet>
  );
}
