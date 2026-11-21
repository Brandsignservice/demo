import { MONTHS, seasonLabel } from '../data/content';

/** Twelve dots, one per month, with the good months lit. */
export function Season({ months, tone = 'light' }: { months: number[]; tone?: 'light' | 'dark' }) {
  const on = tone === 'dark' ? 'bg-sunset text-abyss' : 'bg-ocean text-shell';
  const off = tone === 'dark' ? 'bg-white/10 text-white/50' : 'bg-ink/6 text-ink/45';
  return (
    <div role="img" aria-label={`Best months: ${seasonLabel(months)}`} className="flex gap-1">
      {MONTHS.map((m, i) => (
        <span key={m} className={`grid h-6 flex-1 place-items-center rounded-full text-[0.625rem] font-semibold ${months.includes(i + 1) ? on : off}`} aria-hidden>
          {m[0]}
        </span>
      ))}
    </div>
  );
}
