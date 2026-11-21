// Tickets: choose, add extras, see the sum, and walk through a checkout that takes no money and keeps no details.
import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Dialog, Field, Heading, Note, OUT, POP, Reveal, Stepper } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { DAYS, PLACE, YEAR, day as dayOf } from '../data/festival';
import { ADDONS, FEE_RATE, MAX_PEOPLE, PROMOS, TIERS, gbp, quote, room, validateBuyer, type Buyer, type BuyerErrors } from '../data/tickets';
import { dayOfMonth, hash01, monthName } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo, useToast, type Booking } from '../store/demo';

/** A printed ticket stub for a confirmed demo booking. */
export function Stub({ booking }: { booking: Booking }) {
  const bars = Array.from({ length: 44 }, (_, i) => 1 + Math.floor(hash01(`${booking.ref}:${i}`) * 3));
  return (
    <div className="relative mx-auto flex w-full max-w-xl overflow-hidden rounded-[1.4rem] border-2 border-ink bg-sun shadow-[6px_6px_0_var(--color-ink)]" data-testid="stub">
      <div className="min-w-0 flex-1 p-5 sm:p-6">
        <p className="label">Ambertide {YEAR} · demo booking</p>
        <p className="display mt-2 break-words text-[clamp(2rem,6vw,3rem)]" data-testid="stub-name">
          {booking.name}
        </p>
        <ul className="mt-3 text-[0.9375rem] font-semibold">
          {booking.lines.map((l) => (
            <li key={l.id}>
              {l.qty} × {l.label}
            </li>
          ))}
        </ul>
        <p className="label mt-4">
          {dayOfMonth(DAYS[0].date)}–{dayOfMonth(DAYS[2].date)} {monthName(DAYS[0].date)} · {PLACE} · admits {booking.people}
        </p>
      </div>
      <div className="relative flex w-[7.2rem] flex-none flex-col items-center justify-between border-l-2 border-dashed border-ink bg-card p-3 text-center sm:w-[8.5rem]">
        <span className="absolute -left-[0.7rem] -top-[0.7rem] h-5 w-5 rounded-full border-2 border-ink bg-paper" aria-hidden />
        <span className="absolute -bottom-[0.7rem] -left-[0.7rem] h-5 w-5 rounded-full border-2 border-ink bg-paper" aria-hidden />
        <p className="label">Ref</p>
        <p className="title nums text-lg leading-tight" data-testid="stub-ref">
          {booking.ref}
        </p>
        <svg viewBox="0 0 110 44" className="mt-2 h-11 w-full" role="img" aria-label="A decorative barcode. It cannot be scanned.">
          {(() => {
            let x = 0;
            return bars.map((w, i) => {
              const el = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="44" fill="#19160f" /> : null;
              x += w + 0.4;
              return el;
            });
          })()}
        </svg>
        <p className="title mt-2 text-xl" data-testid="stub-total">
          {gbp(booking.total)}
        </p>
        <p className="text-[0.6875rem] font-semibold leading-tight">not charged</p>
      </div>
    </div>
  );
}

function Checkout({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [v, setV] = useState<Buyer>({ name: '', email: '', agree: false });
  const [errors, setErrors] = useState<BuyerErrors>({});
  const [tried, setTried] = useState(false);
  const q = quote(state.order, dayOf(state.order.day).name);
  const set = <K extends keyof Buyer>(k: K, value: Buyer[K]) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (tried) setErrors(validateBuyer(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validateBuyer(v);
    setErrors(found);
    const first = (['name', 'email', 'agree'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    dispatch({ type: 'order/confirm', name: v.name });
    toast('Demo booking confirmed. Nothing was charged.');
    onDone();
  };
  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-5 p-5 sm:p-8" data-testid="checkout">
      <div>
        <p className="label text-ink-soft">Checkout · demonstration</p>
        <h2 className="display mt-2 text-[clamp(2.4rem,7vw,3.6rem)]">Nearly there.</h2>
        <p className="mt-2 text-ink-soft">No card is asked for and nothing is charged. Your details are checked on this page and then thrown away.</p>
      </div>
      <Field label="Name on the booking" htmlFor={`${uid}-name`} error={errors.name}>
        <input id={`${uid}-name`} name="name" autoComplete="off" className="field" value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-name-error` : undefined} />
      </Field>
      <Field label="Email" htmlFor={`${uid}-email`} error={errors.email} hint="Checked for format only. Never stored or sent.">
        <input id={`${uid}-email`} name="email" type="email" autoComplete="off" className="field" value={v.email} onChange={(e) => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-email-error` : undefined} />
      </Field>
      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="agree" checked={v.agree} onChange={(e) => set('agree', e.target.checked)} className="mt-0.5 h-6 w-6 flex-none accent-[var(--color-cobalt)]" aria-invalid={errors.agree ? true : undefined} aria-describedby={errors.agree ? `${uid}-agree-error` : undefined} />
          <span>I understand this is a demonstration: Ambertide is not a real event and no ticket will be issued.</span>
        </label>
        {errors.agree && (
          <p id={`${uid}-agree-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-ember">
            <Icon name="alert" className="mt-0.5 h-4 w-4" /> {errors.agree}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ink bg-card px-4 py-3">
        <p>
          <span className="label block text-ink-soft">Total for {q.people}</span>
          <span className="title text-3xl">{gbp(q.total)}</span>
        </p>
        <button type="submit" className="btn btn-tomato btn-lg">
          Confirm demo booking
        </button>
      </div>
    </form>
  );
}

export function Tickets() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [paying, setPaying] = useState(false);
  const [code, setCode] = useState(state.order.promo);
  const [codeError, setCodeError] = useState('');
  const o = state.order;
  const q = quote(o, dayOf(o.day).name);
  const full = q.people >= MAX_PEOPLE;

  const apply = (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) {
      dispatch({ type: 'order/promo', code: '' });
      setCodeError('');
      return;
    }
    if (!PROMOS[c]) {
      setCodeError('That code is not one of the demo codes. Try DEMO10.');
      dispatch({ type: 'order/promo', code: '' });
      return;
    }
    setCodeError('');
    dispatch({ type: 'order/promo', code: c });
    toast(`${c} applied: ${Math.round(PROMOS[c] * 100)}% off tickets`);
  };

  return (
    <section id="tickets" className="relative isolate overflow-clip bg-paper py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="tickets-title">
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <Heading id="tickets-title" kicker="Tickets">
              Pick your <span className="text-cobalt">weekend.</span>
            </Heading>
          </Reveal>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <div className="riso block-print ml-auto aspect-[4/3] w-full max-w-[20rem] rotate-2 [--riso:var(--color-mint)]">
              <Picture src="/images/guitar" alt="A guitarist in silhouette on stage, facing a crowd" sizes="(min-width: 1024px) 320px, 80vw" />
            </div>
          </Reveal>
        </div>
        <Note className="mt-6 max-w-2xl">Prices, fees and codes are invented. Nothing can be bought here: the checkout is a demonstration that takes no payment.</Note>

        {state.booking ? (
          <Reveal className="mt-10">
            <div className="block-print bg-mint p-6 text-center sm:p-10" role="status" data-testid="booked">
              <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.6, ease: POP }} className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-card">
                <Icon name="check" className="h-8 w-8" strokeWidth={3} />
              </motion.span>
              <h3 className="display mt-4 text-[clamp(2.6rem,7vw,5rem)]">See you on the sand.</h3>
              <p className="mx-auto mt-2 max-w-xl text-lg">Your demo booking is confirmed. No money moved, no ticket exists, and the address you typed was not kept.</p>
              <div className="mt-7">
                <Stub booking={state.booking} />
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link to="/weekend" className="btn btn-ink btn-lg">
                  Plan my weekend <Icon name="arrowRight" className="go h-5 w-5" />
                </Link>
                <button type="button" onClick={() => dispatch({ type: 'order/new' })} className="btn btn-lg" data-testid="order-new">
                  Start another order
                </button>
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {TIERS.map((t, i) => {
                  const n = o.qty[t.id];
                  return (
                    <Reveal as="li" key={t.id} delay={(i % 2) * 0.08}>
                      <article className={`block-print flex h-full flex-col overflow-hidden bg-card transition-transform duration-200 ${n > 0 ? '-translate-y-1' : ''}`} data-testid="tier" data-tier={t.id} data-qty={n}>
                        <div className="flex items-start justify-between gap-3 border-b-2 border-ink px-5 py-4" style={{ background: t.color }}>
                          <div>
                            <h3 className="title text-2xl">{t.name}</h3>
                            <p className="label mt-1">{t.per}</p>
                          </div>
                          <p className="display text-[2.6rem] leading-none">{gbp(t.price)}</p>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          {t.badge && <p className="tag tag-ink mb-3 self-start">{t.badge}</p>}
                          <p className="text-ink-soft">{t.text}</p>
                          <ul className="mt-3 grid grid-cols-1 gap-1.5">
                            {t.perks.map((p) => (
                              <li key={p} className="flex items-start gap-2">
                                <Icon name="check" className="mt-1 h-4 w-4 text-ember" strokeWidth={3} /> {p}
                              </li>
                            ))}
                          </ul>
                          {t.id === 'day' && n > 0 && (
                            <div role="radiogroup" aria-label="Which day" className="mt-4 flex gap-2">
                              {DAYS.map((d) => (
                                <button key={d.id} type="button" role="radio" aria-checked={o.day === d.id} onClick={() => dispatch({ type: 'order/day', day: d.id })} className="chip flex-1 justify-center">
                                  {d.short}
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                            <Stepper value={n} onChange={(x) => dispatch({ type: 'order/qty', id: t.id, n: x })} max={n + room(o, t.id)} label={t.name} testid="qty" />
                            <p className="nums title text-xl" aria-hidden>
                              {n > 0 ? gbp(n * t.price) : ''}
                            </p>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </ul>

              <Reveal className="mt-8">
                <h3 className="title text-2xl">Extras</h3>
                <ul className="mt-3 grid grid-cols-1 gap-3">
                  {ADDONS.map((a) => (
                    <li key={a.id} className="block-flat flex flex-wrap items-center justify-between gap-3 bg-card px-4 py-3" data-testid="addon" data-addon={a.id}>
                      <p>
                        <span className="title block text-lg">{a.name}</span>
                        <span className="text-sm text-ink-soft">
                          {gbp(a.price)} {a.per}
                        </span>
                      </p>
                      <Stepper value={o.addons[a.id]} onChange={(x) => dispatch({ type: 'order/addon', id: a.id, n: x })} max={a.max} label={a.name} />
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            {/* the sum */}
            <div className="lg:col-span-4">
              <div className="block-print sticky top-[6rem] overflow-hidden bg-cobalt text-paper" data-testid="summary" data-total={q.total} data-people={q.people}>
                <div className="p-5">
                  <h3 className="display text-4xl">Your order</h3>
                  {q.lines.length === 0 ? (
                    <p className="mt-3 text-paper">Nothing yet. Add a ticket to see the sum.</p>
                  ) : (
                    <ul className="mt-4 grid grid-cols-1 gap-2">
                      <AnimatePresence initial={false}>
                        {q.lines.map((l) => (
                          <motion.li key={l.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.25, ease: OUT }} className="flex items-baseline justify-between gap-3">
                            <span>
                              <span className="nums font-bold">{l.qty} ×</span> {l.label}
                            </span>
                            <span className="nums font-bold">{gbp(l.total)}</span>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                  <dl className="mt-4 grid grid-cols-1 gap-1.5 border-t-2 border-paper/40 pt-3">
                    {q.discount > 0 && (
                      <div className="flex justify-between text-sun" data-testid="discount">
                        <dt>
                          Code {o.promo} ({Math.round(q.rate * 100)}% off tickets)
                        </dt>
                        <dd className="nums font-bold">−{gbp(q.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-paper">
                      <dt>Booking fee ({Math.round(FEE_RATE * 100)}%)</dt>
                      <dd className="nums font-bold" data-testid="fee">
                        {gbp(q.fee)}
                      </dd>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <dt className="title text-xl">Total</dt>
                      <dd className="display text-5xl" data-testid="total" aria-live="polite">
                        {gbp(q.total)}
                      </dd>
                    </div>
                  </dl>
                  <p className="label mt-2 text-paper" data-testid="people">
                    {q.people === 0 ? `Up to ${MAX_PEOPLE} people per order` : `Admits ${q.people} of ${MAX_PEOPLE}${full ? ' · order full' : ''}`}
                  </p>
                </div>
                <form onSubmit={apply} className="border-t-2 border-ink bg-night-2 p-5" noValidate>
                  <label htmlFor={`${uid}-code`} className="label block">
                    Demo code
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input id={`${uid}-code`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="DEMO10" autoComplete="off" className="field min-w-0 uppercase text-ink" aria-invalid={codeError ? true : undefined} aria-describedby={codeError ? `${uid}-code-error` : undefined} data-testid="code" />
                    <button type="submit" className="btn btn-sm btn-sun !min-h-12 flex-none !shadow-none">
                      Apply
                    </button>
                  </div>
                  {codeError && (
                    <p id={`${uid}-code-error`} role="alert" className="mt-1.5 text-sm font-semibold text-sun">
                      {codeError}
                    </p>
                  )}
                </form>
                <div className="on-dark border-t-2 border-ink p-5">
                  <button
                    type="button"
                    aria-disabled={q.tickets === 0}
                    onClick={() => {
                      if (q.tickets === 0) toast('Add at least one ticket to continue', 'info');
                      else setPaying(true);
                    }}
                    className="btn btn-tomato btn-lg w-full"
                    data-testid="checkout-open"
                  >
                    Continue <Icon name="arrowRight" className="go h-5 w-5" />
                  </button>
                  <p className="mt-3 text-center text-sm text-paper">No payment is taken. This is a concept.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Dialog open={paying && !state.booking} onClose={() => setPaying(false)} title="Checkout">
        <Checkout onDone={() => setPaying(false)} />
      </Dialog>
    </section>
  );
}
