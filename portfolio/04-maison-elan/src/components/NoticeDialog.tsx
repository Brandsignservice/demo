import { useId, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CloseIcon } from './Icons';
import { Monogram } from './Monogram';

/** Centred dialog used for service information and for the concept-store notice at checkout. */
export function NoticeDialog() {
  const { notice, hideNotice } = useShop();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useFocusTrap(panel, notice !== null, hideNotice, closeButton);

  return (
    <AnimatePresence>
      {notice ? (
        <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-noir/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={hideNotice} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative max-h-[88dvh] w-full max-w-[34rem] overflow-y-auto overscroll-contain bg-ivory px-7 pb-9 pt-8 text-ink sm:px-11 sm:pb-11 sm:pt-10"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
          >
            <div className="flex items-start justify-between">
              <Monogram className="h-10 w-auto text-bordeaux" />
              <button ref={closeButton} type="button" className="-mr-2 -mt-2 flex h-11 items-center gap-2.5 px-2" onClick={hideNotice}>
                <span className="label">Close</span>
                <CloseIcon size={17} />
              </button>
            </div>
            {notice.eyebrow ? <p className="label mt-8 text-smoke">{notice.eyebrow}</p> : null}
            <h2 id={titleId} className="serif mt-3 text-[clamp(1.8rem,5vw,2.5rem)] leading-[1.05]">
              {notice.title}
            </h2>
            <div className="mt-6 space-y-4 text-[0.95rem] leading-relaxed text-ink/80">{notice.body}</div>
            <button type="button" className="btn btn-solid mt-9" onClick={hideNotice}>
              Continue
            </button>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
