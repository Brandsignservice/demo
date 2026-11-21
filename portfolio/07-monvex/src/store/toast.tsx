import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';

interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info';
}
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const next = useRef(1);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = next.current++;
    setItems((list) => [...list.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3800);
  }, []);
  const value = useMemo(() => push, [push]);

  return (
    <ToastContext value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 md:bottom-6" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.p
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="flex max-w-md items-center gap-2.5 rounded-full bg-night py-2.5 pl-3 pr-5 text-sm font-medium text-white shadow-[0_16px_40px_-14px_rgb(4_19_14/0.7)]"
            >
              <span className={`grid h-6 w-6 flex-none place-items-center rounded-full ${t.tone === 'ok' ? 'bg-volt text-night' : 'bg-white/15 text-white'}`}>
                <Icon name={t.tone === 'ok' ? 'check' : 'info'} className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              {t.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

export const useToast = () => use(ToastContext);
