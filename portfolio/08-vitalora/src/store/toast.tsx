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
    setItems((list) => [...list.slice(-1), { id, text, tone }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4200);
  }, []);
  const value = useMemo(() => push, [push]);

  return (
    <ToastContext value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[5.75rem] z-[130] flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.p key={t.id} layout initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }} className="flex max-w-md items-center gap-2.5 rounded-full bg-white py-2.5 pl-2.5 pr-5 text-sm font-semibold text-ink shadow-[var(--shadow-lift)]">
              <span className={`grid h-7 w-7 flex-none place-items-center rounded-full ${t.tone === 'ok' ? 'bg-mint text-deep' : 'bg-sky-soft text-deep'}`}>
                <Icon name={t.tone === 'ok' ? 'check' : 'info'} className="h-4 w-4" strokeWidth={2.3} />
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
