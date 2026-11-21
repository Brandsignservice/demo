import { useEffect, useId, useState } from 'react';
import { Drawer, Money } from '../components/ui/kit';
import { cardInfo } from '../data/cards';
import { CATEGORIES, SPEND_CATEGORIES, isSpend, type SpendCategory } from '../data/categories';
import { dayLong, weekday } from '../lib/format';
import { useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { useDash } from './ui';
import { CategoryMark } from './widgets';

export function TxnDrawer() {
  const { txns, dispatch } = useDemo();
  const { openTxn, setOpenTxn } = useDash();
  const toast = useToast();
  const uid = useId();
  const txn = openTxn ? txns.find((t) => t.id === openTxn) : undefined;
  const [note, setNote] = useState('');
  useEffect(() => setNote(txn?.note ?? ''), [txn?.id, txn?.note]);

  const rows: [string, string][] = txn
    ? [
        ['Date', `${weekday(txn.date)}, ${dayLong(txn.date)} at ${txn.time}`],
        ['Status', txn.status === 'Pending' ? 'Pending — still settling' : 'Posted'],
        ['Method', txn.method],
        ...(txn.card ? ([['Card', `Monvex ${cardInfo(txn.card).name} ending ${cardInfo(txn.card).number.slice(-4)}`]] as [string, string][]) : []),
        ['Reference', txn.id.toUpperCase()],
      ]
    : [];

  return (
    <Drawer open={!!txn} onClose={() => setOpenTxn(null)} title="Transaction">
      {txn && (
        <div className="grid gap-6">
          <div className="flex items-center gap-4">
            <CategoryMark category={txn.category} />
            <div className="min-w-0">
              <p className="truncate text-[1.0625rem] font-semibold">{txn.merchant}</p>
              <p className="text-sm text-fog">{CATEGORIES[txn.category].label}</p>
            </div>
          </div>
          <p className={`figure text-[2.6rem] leading-none ${txn.amount > 0 ? 'text-jade-ink' : ''}`}>
            <Money value={txn.amount} sign />
          </p>

          <dl className="divide-y divide-line rounded-2xl border border-line bg-white">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm">
                <dt className="flex-none text-fog">{k}</dt>
                <dd className="min-w-0 break-words text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          {isSpend(txn.category) && txn.amount < 0 ? (
            <div>
              <label htmlFor={`${uid}-cat`} className="mb-1.5 block text-[0.8125rem] font-semibold">
                Category
              </label>
              <select
                id={`${uid}-cat`}
                className="field"
                value={txn.category}
                onChange={(e) => {
                  dispatch({ type: 'recategorise', id: txn.id, category: e.target.value as SpendCategory });
                  toast(`Moved to ${CATEGORIES[e.target.value as SpendCategory].label}`);
                }}
              >
                {SPEND_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORIES[c].label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[0.8125rem] text-fog">Changing this updates your analytics and budgets straight away.</p>
            </div>
          ) : (
            <p className="rounded-2xl bg-mist px-4 py-3 text-sm text-fog">{txn.category === 'savings' ? 'A move between your account and a savings goal. It is not counted as income or spending.' : 'Money in. It counts towards income for the month.'}</p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: 'note', id: txn.id, note: note.trim() });
              toast('Note saved');
            }}
          >
            <label htmlFor={`${uid}-note`} className="mb-1.5 block text-[0.8125rem] font-semibold">
              Note
            </label>
            <textarea id={`${uid}-note`} rows={2} maxLength={140} className="field resize-none" placeholder="Add a note for yourself" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-fog">{note.length}/140</span>
              <button type="submit" className="btn btn-line btn-sm" disabled={note.trim() === (txn.note ?? '')}>
                Save note
              </button>
            </div>
          </form>

          <p className="flex items-center gap-2 text-[0.8125rem] text-fog">
            <span className="h-1.5 w-1.5 rounded-full bg-jade" /> Simulated transaction. No merchant was paid.
          </p>
        </div>
      )}
    </Drawer>
  );
}
