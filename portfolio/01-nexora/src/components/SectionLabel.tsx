import { FadeIn } from './Reveal';

interface Props {
  index: string;
  label: string;
  meta?: string;
  className?: string;
}

/** The small mono "02 — Showcase" marker that opens every chapter. */
export function SectionLabel({ index, label, meta, className = '' }: Props) {
  return (
    <FadeIn className={`flex items-center gap-4 ${className}`} y={12}>
      <span className="eyebrow !text-ember">{index}</span>
      <span className="h-px w-10 bg-white/20" />
      <span className="eyebrow !text-bone/80">{label}</span>
      {meta && <span className="eyebrow ml-auto hidden sm:block">{meta}</span>}
    </FadeIn>
  );
}
