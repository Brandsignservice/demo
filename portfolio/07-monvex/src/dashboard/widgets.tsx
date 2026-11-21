// Pieces shared by several dashboard pages.
import { memo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { EASE, Money } from '../components/ui/kit';
import { last4 } from '../data/cards';
import { CATEGORIES, type CategoryId } from '../data/categories';
import { MONTH_KEYS, type Txn } from '../data/seed';
import type { Insight } from '../data/selectors';
import { monthLabel, monthShort } from '../lib/format';

/* ------------------------------------------------- staggered page entrance */
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } } };
export const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } };

export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto grid w-full max-w-[86rem] grid-cols-1 gap-4 md:gap-5 xl:grid-cols-12">
      {children}
    </motion.div>
  );
}

export function Card({ children, className = '', as = 'section', label }: { children: ReactNode; className?: string; as?: 'section' | 'div'; label?: string }) {
  const Tag = as === 'section' ? motion.section : motion.div;
  return (
    <Tag variants={rise} aria-label={label} className={`panel min-w-0 p-5 md:p-6 ${className}`}>
      {children}
    </Tag>
  );
}

export function CardHead({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2 className="title text-[1.125rem]">{title}</h2>
        {hint && <p className="mt-0.5 text-[0.8125rem] text-fog">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------- category mark */
export function CategoryMark({ category, size = 'md' }: { category: CategoryId; size?: 'sm' | 'md' }) {
  const c = CATEGORIES[category];
  return (
    <span className={`grid flex-none place-items-center rounded-2xl ${size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'}`} style={{ background: `color-mix(in srgb, ${c.color} 14%, white)`, color: c.color === '#9bc53d' || c.color === '#c9b458' || c.color === '#e0a04a' || c.color === '#7fb9a0' ? `color-mix(in srgb, ${c.color} 62%, black)` : c.color }}>
      <Icon name={c.icon} className={size === 'sm' ? 'h-[1.05rem] w-[1.05rem]' : 'h-5 w-5'} />
    </span>
  );
}

/* --------------------------------------------------------- transaction row */
export const TxnRow = memo(function TxnRow({ txn, onOpen, showDate = false, dense = false }: { txn: Txn; onOpen: (id: string) => void; showDate?: boolean; dense?: boolean }) {
  const c = CATEGORIES[txn.category];
  return (
    <li>
      <button type="button" onClick={() => onOpen(txn.id)} className={`group flex w-full items-center gap-3 rounded-2xl text-left transition-colors hover:bg-mist ${dense ? 'px-2 py-2' : 'px-2.5 py-2.5'}`} aria-label={`${txn.merchant}, ${txn.amount < 0 ? 'out' : 'in'} ${Math.abs(txn.amount).toFixed(2)} dollars, ${c.label}. Open details`}>
        <CategoryMark category={txn.category} size={dense ? 'sm' : 'md'} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[0.9375rem] font-semibold">{txn.merchant}</span>
            {txn.status === 'Pending' && <span className="tag tag-flat flex-none">Pending</span>}
          </span>
          <span className="block truncate text-[0.8125rem] text-fog">
            {c.label}
            {txn.card ? ` · •• ${last4(txn.card)}` : ` · ${txn.method}`}
            {showDate ? ` · ${Number(txn.date.slice(8, 10))} ${monthShort(txn.date)}` : ` · ${txn.time}`}
          </span>
        </span>
        <Money value={txn.amount} sign className={`flex-none text-[0.9375rem] font-semibold ${txn.amount > 0 ? 'text-jade-ink' : ''}`} />
        <Icon name="chevronRight" className="hidden h-4 w-4 flex-none text-fog/60 transition-transform group-hover:translate-x-0.5 sm:block" />
      </button>
    </li>
  );
});

/* ----------------------------------------------------------- month switcher */
export function MonthSwitcher({ month, onChange, pills = false }: { month: string; onChange: (key: string) => void; pills?: boolean }) {
  const i = MONTH_KEYS.indexOf(month);
  if (pills) {
    return (
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 no-scrollbar" role="radiogroup" aria-label="Month">
        {MONTH_KEYS.map((key) => (
          <button key={key} type="button" role="radio" aria-checked={key === month} onClick={() => onChange(key)} className={`relative min-h-9 flex-none rounded-full px-3.5 text-sm font-semibold transition-colors ${key === month ? 'text-white' : 'text-fog hover:text-ink'}`}>
            {key === month && <motion.span layoutId="month-pill" className="absolute inset-0 rounded-full bg-forest" transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
            <span className="relative">{monthShort(key)}</span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-white p-1">
      <button type="button" onClick={() => onChange(MONTH_KEYS[i - 1])} disabled={i <= 0} aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-mist disabled:opacity-30">
        <Icon name="chevronLeft" className="h-4 w-4" />
      </button>
      <span className="min-w-[8.2rem] text-center text-sm font-semibold" aria-live="polite">
        {monthLabel(month)}
      </span>
      <button type="button" onClick={() => onChange(MONTH_KEYS[i + 1])} disabled={i >= MONTH_KEYS.length - 1} aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-mist disabled:opacity-30">
        <Icon name="chevronRight" className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------- delta tag */
export function Delta({ value, invert = false, suffix }: { value: number | null; invert?: boolean; suffix?: string }) {
  if (value === null) return <span className="tag tag-flat">No comparison</span>;
  const up = value > 0.05;
  const down = value < -0.05;
  const good = invert ? down : up;
  const bad = invert ? up : down;
  return (
    <span className={`tag ${good ? 'tag-up' : bad ? 'tag-down' : 'tag-flat'}`}>
      {(up || down) && <Icon name={up ? 'arrowUp' : 'arrowDown'} className="h-3 w-3" strokeWidth={2.4} />}
      {Math.abs(value).toFixed(1)}%{suffix ? ` ${suffix}` : ''}
    </span>
  );
}

/* --------------------------------------------------------------- insight */
const TONES: Record<Insight['tone'], { icon: IconName; chip: string }> = {
  up: { icon: 'trendUp', chip: 'bg-coral/10 text-coral' },
  down: { icon: 'trendDown', chip: 'bg-jade/15 text-jade-ink' },
  tip: { icon: 'spark', chip: 'bg-volt text-night' },
  watch: { icon: 'info', chip: 'bg-amber/15 text-amber' },
};

export function InsightCard({ insight }: { insight: Insight }) {
  const t = TONES[insight.tone];
  return (
    <motion.article variants={rise} className="panel flex gap-3.5 p-4 md:p-5">
      <span className={`grid h-10 w-10 flex-none place-items-center rounded-2xl ${t.chip}`}>
        <Icon name={t.icon} />
      </span>
      <div className="min-w-0">
        <h3 className="text-[0.9375rem] font-semibold leading-snug">{insight.title}</h3>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-fog">{insight.body}</p>
      </div>
    </motion.article>
  );
}
