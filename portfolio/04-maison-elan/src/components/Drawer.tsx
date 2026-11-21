import { useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CloseIcon } from './Icons';

const EASE = [0.76, 0, 0.24, 1] as const;

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** small tracked line above the title */
  eyebrow?: string;
  children: ReactNode;
  /** pinned to the bottom of the panel */
  footer?: ReactNode;
  id?: string;
}

/** A panel that slides in from the right over a dimmed page. Used for the bag and the wishlist. */
export function Drawer({ open, onClose, title, eyebrow, children, footer, id }: DrawerProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(panel, open, onClose);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-noir/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-[31rem] flex-col bg-ivory text-ink shadow-[-30px_0_80px_-40px_rgba(13,10,10,0.5)] outline-none"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="flex shrink-0 items-end justify-between border-b border-ink/10 px-6 pb-5 pt-7 sm:px-9">
              <div>
                {eyebrow ? <p className="label-sm mb-2 text-smoke">{eyebrow}</p> : null}
                <h2 id={titleId} className="serif text-[2rem] leading-none">
                  {title}
                </h2>
              </div>
              <button type="button" className="-mr-2 flex h-11 items-center gap-2.5 px-2" onClick={onClose}>
                <span className="label">Close</span>
                <CloseIcon size={17} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-9" data-lenis-prevent>
              {children}
            </div>
            {footer ? <div className="shrink-0 border-t border-ink/10 bg-paper px-6 pb-7 pt-6 sm:px-9">{footer}</div> : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
