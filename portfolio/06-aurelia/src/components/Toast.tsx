import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';

export function Toast() {
  const { toast } = useSite();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[120] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-w-md items-center gap-3 rounded-full bg-abyss px-5 py-3 text-sm text-shell shadow-[0_18px_50px_-12px_rgb(7_39_55/0.6)]"
          >
            <span className="h-2 w-2 flex-none rounded-full bg-sunset" />
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
