import { useSite } from '../../context/Site';
import { CREDITS } from '../../data/credits.gen';
import { ArrowUpRight } from '../Icons';
import { Sheet } from '../Sheet';

export function CreditsModal() {
  const { closeModal } = useSite();
  return (
    <Sheet label="Photography credits" onClose={closeModal} width="max-w-[56rem]">
      <div className="p-6 md:p-10">
        <p className="label eyebrow text-ink/60">Photography</p>
        <h2 className="display mt-4 text-[clamp(2.2rem,5vw,3.6rem)]">With thanks</h2>
        <p className="mt-5 max-w-prose leading-relaxed text-ink/80">
          Aurelia is a fictional brand, but the places are real. The photographs come from the photographers below, who share their work freely on Unsplash under the Unsplash License. They are not affiliated with this concept, and the
          places shown are not the invented properties described here.
        </p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink/65">
          Four frames marked “concept interior” or “concept exterior” in the property galleries were generated with AI, because no free photograph could honestly stand in for a room that does not exist.
        </p>
        <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
          {CREDITS.map((c) => (
            <li key={c.page} className="border-b border-ink/10">
              <a href={c.page} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-3">
                <span className="min-w-0 truncate">{c.photographer}</span>
                <span className="flex flex-none items-center gap-1.5 text-xs text-ink/55 transition-colors group-hover:text-ember">
                  Unsplash <ArrowUpRight className="h-3 w-3" />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
