import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../../components/ui/Icon';
import { Money, Segmented } from '../../components/ui/kit';
import { CATEGORIES, SPEND_CATEGORIES, type CategoryId } from '../../data/categories';
import { MONTH_KEYS, type Txn } from '../../data/seed';
import { dayLabel, monthLabel, round2 } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { useDash, type TxnFilters } from '../ui';
import { Card, Page, TxnRow, rise } from '../widgets';

const PAGE = 40;
const FILTER_CATS: CategoryId[] = [...SPEND_CATEGORIES, 'income', 'savings'];

export function applyFilters(txns: Txn[], f: TxnFilters) {
  const q = f.q.trim().toLowerCase();
  const out = txns.filter((t) => {
    if (f.month !== 'all' && t.date.slice(0, 7) !== f.month) return false;
    if (f.type === 'in' && !(t.amount > 0 && t.category !== 'savings')) return false;
    if (f.type === 'out' && !(t.amount < 0 && t.category !== 'savings')) return false;
    if (f.type === 'transfer' && t.category !== 'savings') return false;
    if (f.cats.length && !f.cats.includes(t.category)) return false;
    if (q) {
      const hay = `${t.merchant} ${CATEGORIES[t.category].label} ${t.method} ${t.note ?? ''} ${Math.abs(t.amount).toFixed(2)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (f.sort === 'old') out.reverse();
  if (f.sort === 'big') out.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  return out;
}

export default function Transactions() {
  const { txns } = useDemo();
  const { filters, setFilters, resetFilters, setOpenTxn } = useDash();
  const [limit, setLimit] = useState(PAGE);
  const deferred = useDeferredValue(filters);
  const list = useMemo(() => applyFilters(txns, deferred), [txns, deferred]);
  useEffect(() => setLimit(PAGE), [deferred]);

  const totals = useMemo(() => {
    let moneyIn = 0;
    let moneyOut = 0;
    for (const t of list) {
      if (t.amount > 0) moneyIn += t.amount;
      else moneyOut -= t.amount;
    }
    return { in: round2(moneyIn), out: round2(moneyOut), net: round2(moneyIn - moneyOut) };
  }, [list]);

  const shown = list.slice(0, limit);
  const grouped = useMemo(() => {
    if (deferred.sort === 'big') return [{ day: '', items: shown }];
    const groups: { day: string; items: Txn[] }[] = [];
    for (const t of shown) {
      const last = groups[groups.length - 1];
      if (last && last.day === t.date) last.items.push(t);
      else groups.push({ day: t.date, items: [t] });
    }
    return groups;
  }, [shown, deferred.sort]);

  const active = filters.q !== '' || filters.type !== 'all' || filters.month !== 'all' || filters.cats.length > 0;
  const toggleCat = (c: CategoryId) => setFilters({ cats: filters.cats.includes(c) ? filters.cats.filter((x) => x !== c) : [...filters.cats, c] });

  return (
    <Page>
      <Card className="xl:col-span-12" label="Search and filters">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fog" />
            <input type="search" id="txn-search" aria-label="Search by merchant, category, note or amount" placeholder="Search by merchant, category, note or amount" className="field !pl-10" value={filters.q} onChange={(e) => setFilters({ q: e.target.value })} />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Segmented
              label="Type"
              size="sm"
              value={filters.type}
              onChange={(type) => setFilters({ type })}
              options={[
                { value: 'all', label: 'All' },
                { value: 'in', label: 'Money in' },
                { value: 'out', label: 'Money out' },
                { value: 'transfer', label: 'Transfers' },
              ]}
            />
            <div className="flex w-full gap-2.5 sm:w-auto">
            <select aria-label="Month" className="field !min-h-10 min-w-0 flex-1 !rounded-full sm:!w-auto sm:flex-none" value={filters.month} onChange={(e) => setFilters({ month: e.target.value })}>
              <option value="all">All months</option>
              {[...MONTH_KEYS].reverse().map((k) => (
                <option key={k} value={k}>
                  {monthLabel(k)}
                </option>
              ))}
            </select>
            <select aria-label="Sort" className="field !min-h-10 min-w-0 flex-1 !rounded-full sm:!w-auto sm:flex-none" value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value as TxnFilters['sort'] })}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
              <option value="big">Largest first</option>
            </select>
            </div>
          </div>
        </div>

        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 no-scrollbar md:-mx-6 md:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="group" aria-label="Filter by category">
          {FILTER_CATS.map((c) => {
            const on = filters.cats.includes(c);
            return (
              <button key={c} type="button" aria-pressed={on} onClick={() => toggleCat(c)} className="chip flex-none">
                <span className="h-2 w-2 rounded-full" style={{ background: on ? '#c8f04b' : CATEGORIES[c].color }} />
                {CATEGORIES[c].label}
              </button>
            );
          })}
        </div>
      </Card>

      <motion.div variants={rise} className="grid min-w-0 grid-cols-2 gap-4 md:grid-cols-4 md:gap-5 xl:col-span-12" aria-live="polite">
        {[
          { label: 'Transactions', node: <span className="nums" data-testid="txn-count">{list.length}</span> },
          { label: 'Money in', node: <Money value={totals.in} className="text-jade-ink" /> , id: 'in' },
          { label: 'Money out', node: <Money value={totals.out} />, id: 'out' },
          { label: 'Net', node: <Money value={totals.net} sign className={totals.net >= 0 ? 'text-jade-ink' : 'text-coral'} />, id: 'net' },
        ].map((x) => (
          <div key={x.label} className="panel px-4 py-3.5 md:px-5">
            <p className="text-[0.8125rem] text-fog">{x.label}</p>
            <p className="figure mt-0.5 truncate text-[1.25rem] md:text-[1.125rem] lg:text-[1.4rem]" data-testid={x.id ? `txn-${x.id}` : undefined}>
              {x.node}
            </p>
          </div>
        ))}
      </motion.div>

      <Card className="xl:col-span-12" label="Transaction history">
        {list.length === 0 ? (
          <div className="grid place-items-center gap-3 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-mist text-fog">
              <Icon name="search" className="h-6 w-6" />
            </span>
            <p className="title text-lg">Nothing matches those filters</p>
            <p className="max-w-sm text-sm text-fog">Try a shorter search, another month, or clear the filters to see everything again.</p>
            <button type="button" onClick={resetFilters} className="btn btn-forest btn-sm mt-1">
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-fog">
                Showing <span className="nums font-semibold text-ink">{shown.length}</span> of <span className="nums font-semibold text-ink">{list.length}</span>
              </p>
              {active && (
                <button type="button" onClick={resetFilters} className="flex items-center gap-1.5 text-sm font-semibold text-jade-ink underline-offset-4 hover:underline min-h-8">
                  <Icon name="x" className="h-4 w-4" /> Clear filters
                </button>
              )}
            </div>
            <div className="grid gap-4">
              {grouped.map((g) => (
                <div key={g.day || 'all'}>
                  {g.day && (
                    <div className="sticky top-[4.5rem] z-10 -mx-1 flex items-baseline justify-between gap-3 bg-white/95 px-1 py-1.5">
                      <h3 className="text-[0.8125rem] font-semibold text-fog">{dayLabel(g.day)}</h3>
                      <Money value={round2(g.items.reduce((sum, t) => sum + t.amount, 0))} sign className="text-[0.8125rem] text-fog" />
                    </div>
                  )}
                  <ul className="-mx-2.5 grid" data-testid="txn-list">
                    {g.items.map((t) => (
                      <TxnRow key={t.id} txn={t} onOpen={setOpenTxn} showDate={!g.day} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {limit < list.length && (
              <div className="mt-5 flex justify-center">
                <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="btn btn-line btn-sm">
                  Show {Math.min(PAGE, list.length - limit)} more
                </button>
              </div>
            )}
          </>
        )}
      </Card>
    </Page>
  );
}
