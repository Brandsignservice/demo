import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BankCard } from '../../components/bank/BankCard';
import { Icon } from '../../components/ui/Icon';
import { EASE, Money, Switch } from '../../components/ui/kit';
import { CARDS, cardInfo, type CardId } from '../../data/cards';
import { CURRENT_MONTH } from '../../data/seed';
import { cardSpend } from '../../data/selectors';
import { money, monthName } from '../../lib/format';
import { useDemo, type CardState } from '../../store/demo';
import { useToast } from '../../store/toast';
import { useDash } from '../ui';
import { Card, CardHead, Page, TxnRow, rise } from '../widgets';

const REVEAL_SECONDS = 20;
const PLAN_FOR: Record<CardId, string> = { flow: 'Every plan', onyx: 'Premium and Business', atlas: 'Business' };

export default function Cards() {
  const { state, dispatch, txns } = useDemo();
  const { setOpenTxn } = useDash();
  const toast = useToast();
  const [selected, setSelected] = useState<CardId>('onyx');
  const [reveal, setReveal] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [left, setLeft] = useState(REVEAL_SECONDS);

  const info = cardInfo(selected);
  const card = state.cards[selected];
  const spent = useMemo(() => cardSpend(txns, selected, CURRENT_MONTH), [txns, selected]);
  const activity = useMemo(() => txns.filter((t) => t.card === selected).slice(0, 6), [txns, selected]);
  const used = card.limit > 0 ? (spent / card.limit) * 100 : 0;

  // sample details hide themselves again after a short while
  useEffect(() => {
    if (!reveal) return;
    setLeft(REVEAL_SECONDS);
    const tick = window.setInterval(() => setLeft((n) => n - 1), 1000);
    const done = window.setTimeout(() => setReveal(false), REVEAL_SECONDS * 1000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [reveal, selected]);

  const choose = (id: CardId) => {
    setSelected(id);
    setReveal(false);
    setFlipped(false);
  };
  const patch = (p: Partial<CardState>) => dispatch({ type: 'card', id: selected, patch: p });
  const freeze = (v: boolean) => {
    dispatch({ type: 'card', id: selected, patch: { frozen: v }, notice: { title: v ? `${info.name} card frozen` : `${info.name} card unfrozen`, body: v ? 'New payments will be declined until you unfreeze it.' : 'Your card is ready to use again.' } });
    toast(v ? `${info.name} card frozen` : `${info.name} card unfrozen`);
  };

  const toggles: { key: 'online' | 'contactless' | 'atm'; label: string; text: string; unavailable?: string }[] = [
    { key: 'online', label: 'Online payments', text: 'Allow purchases on websites and in apps.' },
    { key: 'contactless', label: 'Contactless', text: 'Tap to pay in shops and on transport.' },
    { key: 'atm', label: 'Cash withdrawals', text: 'Allow withdrawals at cash machines.', unavailable: info.kind === 'Virtual' ? 'Not available on a virtual card.' : undefined },
  ];

  return (
    <Page>
      <div className="contents xl:col-span-7 xl:grid xl:min-w-0 xl:content-start xl:gap-5">
      {/* stage */}
      <Card className="order-1 xl:order-none" label="Your cards">
        <CardHead title="Your cards" hint="Three sample cards. Select one to manage it." />
        <div className="relative mx-auto grid max-w-[26rem] place-items-center py-2 [perspective:1400px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={selected} className="w-full" initial={{ opacity: 0, rotateY: -55, x: 70, scale: 0.92 }} animate={{ opacity: 1, rotateY: 0, x: 0, scale: 1 }} exit={{ opacity: 0, rotateY: 55, x: -70, scale: 0.92 }} transition={{ duration: 0.55, ease: EASE }}>
              <BankCard id={selected} holder={state.profile.name} frozen={card.frozen} reveal={reveal} flipped={flipped} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => freeze(!card.frozen)} aria-pressed={card.frozen} className={`btn btn-sm ${card.frozen ? 'btn-forest' : 'btn-line'}`}>
            <Icon name="snow" className="h-4 w-4" /> {card.frozen ? 'Unfreeze' : 'Freeze'}
          </button>
          <button type="button" onClick={() => setReveal((v) => !v)} aria-pressed={reveal} className="btn btn-line btn-sm">
            <Icon name={reveal ? 'eyeOff' : 'eye'} className="h-4 w-4" /> {reveal ? `Hide details · ${left}s` : 'Show details'}
          </button>
          <button type="button" onClick={() => setFlipped((v) => !v)} aria-pressed={flipped} className="btn btn-line btn-sm">
            <Icon name="flip" className="h-4 w-4" /> Flip
          </button>
        </div>
        <p className="mt-3 text-center text-[0.8125rem] text-fog">Sample numbers only. This is not a real card and cannot be used to pay.</p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5" role="radiogroup" aria-label="Choose a card">
          {CARDS.map((c) => {
            const on = c.id === selected;
            return (
              <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => choose(c.id)} className={`group rounded-2xl border p-2.5 text-left transition-colors sm:p-3 ${on ? 'border-forest bg-mist' : 'border-line hover:border-ink/40'}`}>
                <span className={`block transition-transform duration-500 ease-[var(--ease-out-quint)] ${on ? '' : 'group-hover:-translate-y-1'}`}>
                  <BankCard id={c.id} holder={state.profile.name} frozen={state.cards[c.id].frozen} />
                </span>
                <span className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{c.name}</span>
                  <span className={`h-2 w-2 flex-none rounded-full ${state.cards[c.id].frozen ? 'bg-fog/50' : 'bg-jade'}`} aria-hidden />
                </span>
                <span className="block truncate text-xs text-fog">
                  {c.kind} · {state.cards[c.id].frozen ? 'Frozen' : 'Active'}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="order-4 xl:order-none" label="Card activity">
        <CardHead title={`Recent ${info.name} activity`} />
        {activity.length === 0 ? (
          <p className="py-8 text-center text-sm text-fog">No payments on this card yet.</p>
        ) : (
          <ul className="-mx-2.5 grid">
            {activity.map((t) => (
              <TxnRow key={t.id} txn={t} onOpen={setOpenTxn} showDate />
            ))}
          </ul>
        )}
      </Card>
      </div>

      {/* controls */}
      <div className="contents xl:col-span-5 xl:grid xl:min-w-0 xl:content-start xl:gap-5">
        <Card className="order-2 xl:order-none" label="Card controls">
          <CardHead title={`Monvex ${info.name}`} hint={info.blurb}>
            <span className={`tag ${card.frozen ? 'tag-flat' : 'tag-up'}`}>{card.frozen ? 'Frozen' : 'Active'}</span>
          </CardHead>

          <div className="rounded-2xl bg-mist p-4">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="card-limit" className="text-sm font-semibold">
                Monthly limit
              </label>
              <span className="figure text-lg" data-testid="card-limit">
                {money(card.limit, { whole: true })}
              </span>
            </div>
            <input id="card-limit" type="range" className="range mt-2" min={500} max={10000} step={100} value={card.limit} disabled={card.frozen} onChange={(e) => patch({ limit: Number(e.target.value) })} style={{ ['--fill' as string]: `${((card.limit - 500) / 9500) * 100}%` }} aria-valuetext={money(card.limit, { whole: true })} />
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10">
              <div className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-out-quint)] ${used > 100 ? 'bg-coral' : used > 85 ? 'bg-amber' : 'bg-jade'}`} style={{ width: `${Math.min(100, used)}%` }} />
            </div>
            <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 text-[0.8125rem] text-fog">
              <span>
                <Money value={spent} className="font-semibold text-ink" /> spent in {monthName(CURRENT_MONTH)}
              </span>
              <span className={used > 100 ? 'font-semibold text-coral' : ''}>{used > 100 ? `${money(spent - card.limit)} over the limit` : `${money(card.limit - spent)} left`}</span>
            </p>
          </div>

          <ul className="mt-4 divide-y divide-line">
            {toggles.map((t) => (
              <li key={t.key} className="flex items-center justify-between gap-4 py-3.5">
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-semibold">{t.label}</span>
                  <span className="block text-[0.8125rem] text-fog">{t.unavailable ?? t.text}</span>
                </span>
                <Switch label={t.label} checked={!t.unavailable && card[t.key]} disabled={card.frozen || !!t.unavailable} onChange={(v) => { patch({ [t.key]: v }); toast(`${t.label} ${v ? 'on' : 'off'}`); }} />
              </li>
            ))}
          </ul>
          {card.frozen && <p className="mt-1 rounded-2xl bg-volt-soft px-4 py-3 text-sm">This card is frozen. Unfreeze it to change its settings.</p>}
        </Card>

        <Card className="order-3 xl:order-none" label="Card details">
          <CardHead title="Details" />
          <dl className="divide-y divide-line text-sm">
            {(
              [
                ['Type', info.kind],
                ['Made of', info.material],
                ['Number', reveal ? info.number : `•••• •••• •••• ${info.number.slice(-4)}`],
                ['Expires', reveal ? info.expiry : '••/••'],
                ['Security code', reveal ? info.cvc : '•••'],
                ['Included with', PLAN_FOR[selected]],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-fog">{k}</dt>
                <dd className={`text-right font-medium ${k === 'Number' || k === 'Expires' || k === 'Security code' ? 'font-[family-name:var(--font-mono)]' : ''}`}>{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

      <motion.section variants={rise} aria-label="What this card includes" className="on-dark order-5 min-w-0 rounded-3xl bg-forest p-5 text-white md:p-6 xl:order-none">
        <h2 className="title text-[1.125rem]">What {info.name} includes</h2>
        <ul className="mt-4 grid gap-3">
          {info.perks.map((p) => (
            <li key={p} className="flex items-start gap-3 text-[0.9375rem] text-white/85">
              <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-volt text-night">
                <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </motion.section>
      </div>
    </Page>
  );
}
