// Pieces the website sections share: reveals, the level marker and the section heading.
import { createContext, use, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Glitch, Scramble } from '../components/fx/Glitch';
import { SNAP } from '../components/ui/kit';

/** True once the boot sequence has finished (or was skipped), so the hero knows when to start. */
export const IntroContext = createContext(true);
export const useIntroDone = () => use(IntroContext);

export function Reveal({ children, delay = 0, className = '', y = 26, as = 'div' }: { children: ReactNode; delay?: number; className?: string; y?: number; as?: 'div' | 'li' }) {
  const Tag = as === 'li' ? motion.li : motion.div;
  return (
    <Tag className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.6, ease: SNAP, delay }}>
      {children}
    </Tag>
  );
}

/** "LV.03 ── TOURNAMENTS": every section of the page is a level. */
export function Level({ n, name, className = '' }: { n: string; name: string; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 text-mist ${className}`}>
      <span className="bg-acid px-1.5 py-0.5 text-void">LV.{n}</span>
      <span className="h-px w-10 bg-line-2" aria-hidden />
      <Scramble text={name} />
    </p>
  );
}

/**
 * A section heading: the level marker, then a poster headline whose lines rise out of a mask.
 * `accent` is the index of the line set in purple; `hollow` the index of a line drawn as an outline.
 */
export function SectionHead({ n, name, lines, accent, hollow, children, id, className = '' }: { n: string; name: string; lines: string[]; accent?: number; hollow?: number; children?: ReactNode; id?: string; className?: string }) {
  return (
    <div className={className}>
      <Level n={n} name={name} />
      <h2 id={id} className="display mt-5 text-[clamp(3.2rem,9.4vw,8.5rem)]" aria-label={lines.join(' ')}>
        {lines.map((line, i) => (
          <span key={line} className="block overflow-hidden pb-[0.06em]" aria-hidden>
            <motion.span className="block" initial={{ y: '105%', skewY: 5 }} whileInView={{ y: 0, skewY: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.75, ease: SNAP, delay: 0.08 + i * 0.09 }}>
              <Glitch text={line} delay={0.45 + i * 0.1} className={i === accent ? 'text-volt' : i === hollow ? 'hollow' : ''} />
            </motion.span>
          </span>
        ))}
      </h2>
      {children && (
        <Reveal delay={0.25} className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
          {children}
        </Reveal>
      )}
    </div>
  );
}

/** A thin strip of repeating text that slides sideways. Decorative: the same message is stated elsewhere. */
export function Ticker({ items, className = '', speed = 38 }: { items: string[]; className?: string; speed?: number }) {
  const row = (
    <span className="flex flex-none items-center">
      {items.map((t, i) => (
        <span key={i} className="flex flex-none items-center gap-6 pr-6">
          <span>{t}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-current opacity-70" />
        </span>
      ))}
    </span>
  );
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`} aria-hidden>
      <div className="flex w-max" style={{ animation: `marquee ${speed}s linear infinite` }}>
        {row}
        {row}
      </div>
    </div>
  );
}
