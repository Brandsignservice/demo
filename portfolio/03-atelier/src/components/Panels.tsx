import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROJECTS } from '../context/Site';
import { lockScroll } from '../lib/scroll';
import { ArrowLink } from './Arrow';

const SOFT = [0.22, 1, 0.36, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;

function useDialog(open: boolean, onClose: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const focusables = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter((el) => !el.hasAttribute('disabled'));
    const raf = requestAnimationFrame(() => (focusables()[0] ?? panel.current)?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      previous?.focus?.();
    };
  }, [open, onClose]);
  return panel;
}

/** Project sheet: slides in from the right like a page being turned. */
export function ProjectPanel({ id, onClose, onNavigate }: { id: string | null; onClose: () => void; onNavigate: (id: string) => void }) {
  const [last, setLast] = useState(PROJECTS[0].id);
  useEffect(() => {
    if (id) setLast(id);
  }, [id]);
  const panel = useDialog(id !== null, onClose);
  const index = PROJECTS.findIndex((p) => p.id === (id ?? last));
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];

  return (
    <AnimatePresence>
      {id && (
        <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 1 }} exit={{ opacity: 1, transition: { duration: 1 } }}>
          <motion.div className="absolute inset-0 bg-night/50" onClick={onClose} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={`${p.name} — project details`}
            tabIndex={-1}
            data-lenis-prevent
            className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-ivory outline-none lg:w-[min(92vw,78rem)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 1.05, ease: CURTAIN }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-ivory/90 px-[var(--pad)] py-5 backdrop-blur-md lg:px-12">
              <span className="caption text-ink">
                <span className="text-bronze">{p.index}</span> / 06 — Selected project
              </span>
              <button type="button" onClick={onClose} className="caption link">
                Close
              </button>
            </div>
            <AnimatePresence mode="wait">
              <motion.article key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: SOFT }} className="grid gap-x-12 gap-y-10 px-[var(--pad)] pb-14 lg:grid-cols-12 lg:px-12">
                <div className="lg:col-span-7">
                  <motion.div className="relative overflow-hidden bg-cream" style={{ aspectRatio: `${p.width} / ${p.height}` }} initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1.4, ease: CURTAIN, delay: 0.25 }}>
                    <motion.img src={`${p.image}.webp`} alt={p.alt} className="absolute inset-0 size-full object-cover" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: SOFT, delay: 0.25 }} />
                  </motion.div>
                </div>
                <div className="flex flex-col lg:col-span-5 lg:pt-6">
                  <p className="caption text-bronze">{p.category}</p>
                  <h2 className="display mt-5 text-[clamp(2.6rem,4.6vw,4.6rem)]">{p.name}</h2>
                  <p className="caption mt-5 text-ink">
                    {p.location} · {p.year}
                  </p>
                  <p className="mt-8 text-[1.0625rem] leading-relaxed text-ink">{p.summary}</p>
                  <dl className="mt-10 border-t border-charcoal/15">
                    {[['Location', p.location], ['Year', p.year], ...p.facts].map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between gap-6 border-b border-charcoal/15 py-3.5">
                        <dt className="caption text-stone">{k}</dt>
                        <dd className="text-right text-[0.95rem]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-auto flex items-center justify-between pt-12">
                    <button type="button" onClick={() => onNavigate(prev.id)} className="caption link text-ink">
                      ← {prev.name}
                    </button>
                    <ArrowLink onClick={() => onNavigate(next.id)}>Next project</ArrowLink>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const NOTICES = {
  privacy: {
    title: 'Privacy',
    body: [
      'This website is a design and engineering concept. ATELIER is a fictional studio; its projects, people and addresses do not exist.',
      'The site sets no cookies, runs no analytics and sends no form data — the enquiry form is a demonstration that lives entirely in your browser.',
    ],
  },
  terms: {
    title: 'Imprint',
    body: [
      'All projects, statistics, awards and locations shown here are fictional and created for a portfolio.',
      'Every image is an architectural visualisation rendered for this site with a purpose-built path tracer. No photographs of real buildings are used.',
    ],
  },
} as const;

export function NoticeDialog({ kind, onClose }: { kind: 'privacy' | 'terms' | null; onClose: () => void }) {
  const [last, setLast] = useState<'privacy' | 'terms'>('privacy');
  useEffect(() => {
    if (kind) setLast(kind);
  }, [kind]);
  const panel = useDialog(kind !== null, onClose);
  const n = NOTICES[kind ?? last];
  return (
    <AnimatePresence>
      {kind && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <div className="absolute inset-0 bg-night/45" onClick={onClose} aria-hidden="true" />
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-label={n.title} tabIndex={-1} className="relative w-full bg-ivory p-8 outline-none sm:max-w-lg sm:p-12" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.9, ease: SOFT }}>
            <p className="caption text-bronze">Legal</p>
            <h2 className="display mt-5 text-5xl">{n.title}</h2>
            {n.body.map((b: string) => (
              <p key={b} className="mt-5 text-[0.98rem] leading-relaxed text-ink">
                {b}
              </p>
            ))}
            <div className="mt-9">
              <ArrowLink onClick={onClose}>Understood</ArrowLink>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

