import { useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Close } from './Icons';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The shared dialog shell: a rounded sheet that rises from the bottom on phones
 * and floats in the middle of the screen on larger displays.
 */
export function Sheet({ label, onClose, children, width = 'max-w-[68rem]', tone = 'bg-shell' }: { label: string; onClose: () => void; children: ReactNode; width?: string; tone?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);

  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6" initial="closed" animate="open" exit="closed">
      <motion.div
        className="absolute inset-0 bg-abyss/65 backdrop-blur-[6px]"
        variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
        transition={{ duration: 0.5 }}
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        data-lenis-prevent
        className={`relative max-h-[94svh] w-full overflow-y-auto overscroll-contain rounded-t-[2rem] text-ink shadow-[0_40px_120px_-30px_rgb(7_39_55/0.7)] outline-none md:max-h-[90vh] md:rounded-[2rem] ${width} ${tone}`}
        variants={{ closed: { y: 60, opacity: 0, scale: 0.985 }, open: { y: 0, opacity: 1, scale: 1 } }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div className="pointer-events-none sticky top-0 z-30 flex h-0 justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pointer-events-auto mr-4 mt-4 grid h-11 w-11 flex-none place-items-center rounded-full bg-shell text-ink shadow-[0_6px_20px_-6px_rgb(7_39_55/0.45)] ring-1 ring-ink/10 transition-transform duration-500 ease-[var(--ease-tide)] hover:rotate-90"
          >
            <Close />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
