import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';

interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info' | 'hot';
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
      <div className="pointer-events-none fixed inset-x-0 bottom-[5.5rem] z-[130] flex flex-col items-center gap-2 px-4 xl:bottom-6" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.p key={t.id} layout initial={{ opacity: 0, y: 20, skewX: -8 }} animate={{ opacity: 1, y: 0, skewX: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease: [0.2, 0.9, 0.1, 1] }} className="notch flex max-w-md items-center gap-3 bg-bone py-2.5 pl-2.5 pr-6 text-[0.9375rem] font-semibold text-void">
              <span className={`grid h-7 w-7 flex-none place-items-center ${t.tone === 'ok' ? 'bg-acid' : t.tone === 'hot' ? 'bg-rage' : 'bg-volt text-white'}`}>
                <Icon name={t.tone === 'ok' ? 'check' : t.tone === 'hot' ? 'bolt' : 'info'} className="h-4 w-4" strokeWidth={2.4} />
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
