// Building blocks for the marketing page: reveals, section headings and the "this is a concept" notice.
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Dialog, EASE } from '../components/ui/kit';
import { Link } from '../lib/router';

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({ children, delay = 0, className = '', y = 26 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** A headline that arrives word by word, each one tipping up into place. */
export function Words({ text, className = '', delay = 0, accent }: { text: string; className?: string; delay?: number; accent?: string }) {
  const words = text.split(' ');
  return (
    <motion.span className={`inline-block ${className}`} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -12% 0px' }} transition={{ staggerChildren: 0.055, delayChildren: delay }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom [perspective:600px]" aria-hidden>
          <motion.span className={`inline-block origin-bottom ${accent ?? ''}`} variants={{ hidden: { y: '105%', rotateX: -55, opacity: 0 }, show: { y: 0, rotateX: 0, opacity: 1, transition: { duration: 0.75, ease: EASE } } }}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function SectionHead({ index, kicker, lines, accentLine, children, dark = false, center = false }: { index: string; kicker: string; lines: string[]; accentLine?: number; children?: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <Reveal>
        <p className={`kicker flex items-center gap-3 ${center ? 'justify-center' : ''} ${dark ? 'text-volt' : 'text-jade-ink'}`}>
          <span className={`rounded-full border px-2 py-0.5 ${dark ? 'border-volt/40' : 'border-jade-ink/35'}`}>{index}</span>
          {kicker}
        </p>
      </Reveal>
      <h2 className="display mt-5 text-[clamp(2.2rem,5.6vw,4.6rem)]">
        {lines.map((line, i) => (
          <span key={i} className="block">
            <Words text={line} delay={i * 0.12} accent={accentLine === i ? (dark ? 'text-volt' : 'text-jade-ink') : undefined} />
          </span>
        ))}
      </h2>
      {children && (
        <Reveal delay={0.15}>
          <div className={`mt-6 text-[1.0625rem] leading-relaxed md:text-lg ${center ? 'mx-auto max-w-2xl' : 'max-w-2xl'} ${dark ? 'text-white/75' : 'text-fog'}`}>{children}</div>
        </Reveal>
      )}
    </div>
  );
}

/* --------------------------------------------- "this is a concept" notice */
const NoticeContext = createContext<(title: string) => void>(() => {});

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const [last, setLast] = useState('');
  const open = useCallback((t: string) => {
    setLast(t);
    setTitle(t);
  }, []);
  const value = useMemo(() => open, [open]);
  return (
    <NoticeContext value={value}>
      {children}
      <Dialog open={title !== null} onClose={() => setTitle(null)} title={title ?? last} width="sm:max-w-md">
        <p className="text-fog">Monvex is a design and engineering concept, not a real bank. There is no page behind this link, and no company, licence or customer service team exists.</p>
        <p className="mt-3 text-fog">Everything that can be done is in the interactive dashboard, where every account, balance and transaction is simulated.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => setTitle(null)} className="btn btn-line btn-sm">
            Close
          </button>
          <Link to="/dashboard" className="btn btn-forest btn-sm">
            Open the dashboard
          </Link>
        </div>
      </Dialog>
    </NoticeContext>
  );
}
export const useNotice = () => use(NoticeContext);

/** Thin plus marks at the corners of a block: part of the ledger-grid motif. */
export function Corners({ className = 'text-ink/25' }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {['left-0 top-0 -translate-x-1/2 -translate-y-1/2', 'right-0 top-0 translate-x-1/2 -translate-y-1/2', 'left-0 bottom-0 -translate-x-1/2 translate-y-1/2', 'right-0 bottom-0 translate-x-1/2 translate-y-1/2'].map((pos) => (
        <svg key={pos} viewBox="0 0 12 12" className={`absolute h-3 w-3 ${pos}`} fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M6 0v12M0 6h12" />
        </svg>
      ))}
    </span>
  );
}
