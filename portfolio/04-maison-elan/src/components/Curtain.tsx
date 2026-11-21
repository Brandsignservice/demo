import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from '../lib/router';
import { Monogram } from './Monogram';

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Page transition. A burgundy panel with a domed edge rises over the page, the route is swapped
 * behind it, and it continues upward to uncover the new page.
 */
export function Curtain() {
  const { phase } = useRouter();
  return (
    <AnimatePresence>
      {phase !== 'idle' ? (
        <motion.div key="curtain" className="fixed inset-0 z-[90] overflow-hidden" aria-hidden="true" exit={{ opacity: 1 }}>
          <motion.div
            className="absolute -inset-y-[22vh] inset-x-0 bg-bordeaux"
            style={{ borderRadius: '50% 50% 50% 50% / 11vh 11vh 11vh 11vh' }}
            initial={{ y: '101%' }}
            animate={{ y: phase === 'cover' ? '0%' : '-101%' }}
            transition={{ duration: phase === 'cover' ? 0.74 : 0.88, ease: EASE }}
          />
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-champagne-light"
            initial={{ opacity: 0, y: 14 }}
            animate={phase === 'cover' ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.45, delay: phase === 'cover' ? 0.3 : 0, ease: 'easeOut' }}
          >
            <Monogram className="h-16 w-auto" />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
