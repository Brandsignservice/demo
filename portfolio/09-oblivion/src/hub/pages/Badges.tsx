// Achievements: claim the ones you have completed, pin up to three to your profile, and see what is next.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../../components/ui/Icon';
import { ConceptNote, Dialog, Meter, SNAP, Segmented } from '../../components/ui/kit';
import { ACHIEVEMENTS, TIER_COLOR, isComplete, type Achievement } from '../../data/achievements';
import { XP_PER_LEVEL } from '../../data/me';
import { number } from '../../lib/format';
import { MAX_PINS, levelOf, useDemo, xpOf } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Tile } from '../parts';

type Show = 'all' | 'earned' | 'progress';
const stateOf = (a: Achievement, claimed: string[]) => (claimed.includes(a.id) ? 'claimed' : isComplete(a) ? 'ready' : 'locked');

export function Badges() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [show, setShow] = useState<Show>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const xp = xpOf(state);
  const lv = levelOf(xp);
  const ready = ACHIEVEMENTS.filter((a) => stateOf(a, state.claimed) === 'ready');
  const list = ACHIEVEMENTS.filter((a) => show === 'all' || (show === 'earned' ? isComplete(a) : !isComplete(a)));
  const current = ACHIEVEMENTS.find((a) => a.id === openId);

  const claim = (a: Achievement) => {
    const before = levelOf(xp).level;
    const after = levelOf(xp + a.xp).level;
    dispatch({ type: 'achievement/claim', id: a.id });
    toast(after > before ? `Level up! You reached level ${after}` : `${a.name} claimed · +${a.xp} XP`, after > before ? 'hot' : 'ok');
  };
  const pin = (a: Achievement) => {
    const pinned = state.pinned.includes(a.id);
    if (!pinned && state.pinned.length >= MAX_PINS) {
      toast(`Only ${MAX_PINS} badges fit in the showcase. Unpin one first.`, 'info');
      return;
    }
    dispatch({ type: 'achievement/pin', id: a.id });
    toast(pinned ? 'Removed from your showcase' : 'Pinned to your profile', pinned ? 'info' : 'ok');
  };

  return (
    <div className="grid grid-cols-1 gap-5" data-testid="badges">
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Tile k="Level" v={<span data-testid="b-level">{lv.level}</span>} sub={`${number(lv.toNext)} XP to the next`} accent="var(--color-acid)" />
        <Tile k="Experience" v={<span data-testid="b-xp">{number(xp)}</span>} sub={`${XP_PER_LEVEL.toLocaleString('en-US')} XP per level`} accent="var(--color-volt)" />
        <Tile k="Claimed" v={<span data-testid="b-claimed">{`${state.claimed.length}/${ACHIEVEMENTS.length}`}</span>} sub={ready.length ? `${ready.length} ready to claim` : 'Nothing waiting'} accent="var(--color-gold)" />
        <Tile k="Showcase" v={<span data-testid="b-pinned">{`${state.pinned.length}/${MAX_PINS}`}</span>} sub="Pinned to your profile" accent="var(--color-rage)" />
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full overflow-x-auto no-scrollbar">
        <Segmented
          label="Which badges"
          size="sm"
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: `All · ${ACHIEVEMENTS.length}` },
            { value: 'earned', label: `Earned · ${ACHIEVEMENTS.filter(isComplete).length}` },
            { value: 'progress', label: `In progress · ${ACHIEVEMENTS.filter((a) => !isComplete(a)).length}` },
          ]}
        />
        </div>
        {ready.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const total = ready.reduce((n, a) => n + a.xp, 0);
              ready.forEach((a) => dispatch({ type: 'achievement/claim', id: a.id }));
              toast(`${ready.length} badges claimed · +${number(total)} XP`, 'hot');
            }}
            className="btn btn-acid btn-sm"
            data-testid="claim-all"
          >
            Claim all · {ready.length}
          </button>
        )}
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((a) => {
            const st = stateOf(a, state.claimed);
            const pinned = state.pinned.includes(a.id);
            const color = TIER_COLOR[a.tier];
            return (
              <motion.li key={a.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, ease: SNAP }} className="cut relative isolate flex flex-col overflow-hidden bg-panel p-5 [--c:16px]" style={{ ['--edge' as string]: st === 'ready' ? 'var(--color-acid)' : st === 'claimed' ? `${color}88` : 'var(--color-line)' }} data-testid="badge" data-badge={a.id} data-state={st} data-pinned={pinned}>
                {st !== 'locked' && <span className="pointer-events-none absolute -right-8 -top-8 -z-10 h-36 w-36 opacity-35" style={{ background: `radial-gradient(closest-side, ${color}, transparent)` }} aria-hidden />}
                <div className="flex items-start gap-4">
                  <span className={`relative grid h-16 w-16 flex-none place-items-center ${st === 'locked' ? 'bg-white/6 text-dim' : 'text-void'}`} style={st === 'locked' ? undefined : { background: color, clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>
                    <Icon name={st === 'locked' ? 'lock' : a.icon} className="h-7 w-7" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="label flex items-center gap-2" style={{ color: st === 'locked' ? undefined : color }}>
                      <span className={st === 'locked' ? 'text-mist' : ''}>{a.tier}</span>
                      {pinned && <span className="tag tag-plain">Pinned</span>}
                    </p>
                    <h2 className="title truncate text-xl">
                      <button type="button" onClick={() => setOpenId(a.id)} className="max-w-full truncate text-left hover:text-acid">
                        {a.name}
                      </button>
                    </h2>
                    <p className="mt-1 text-sm leading-snug text-mist">{a.text}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="label flex justify-between text-mist">
                    <span>
                      {number(a.value)} / {number(a.target)} {a.unit}
                    </span>
                    <span className="text-bone">+{number(a.xp)} XP</span>
                  </p>
                  <div className="mt-1.5">
                    <Meter value={a.value / a.target} color={st === 'locked' ? 'var(--color-volt)' : color} label={`${a.name} progress`} />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 pl-1">
                  {st === 'ready' && (
                    <button type="button" onClick={() => claim(a)} className="btn btn-acid btn-sm" data-testid="claim">
                      Claim +{a.xp} XP
                    </button>
                  )}
                  {st === 'claimed' && (
                    <button type="button" onClick={() => pin(a)} aria-pressed={pinned} className={`btn btn-sm ${pinned ? 'btn-volt' : 'btn-line'}`} data-testid="pin">
                      <Icon name="pin" className="h-4 w-4" /> {pinned ? 'Pinned' : 'Pin to profile'}
                    </button>
                  )}
                  {st === 'locked' && <span className="label text-mist">{Math.round((a.value / a.target) * 100)}% complete</span>}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <ConceptNote>Badges and experience are part of the demonstration. Progress comes from the generated season.</ConceptNote>

      <Dialog open={!!current} onClose={() => setOpenId(null)} title={current?.name ?? 'Badge'} width="sm:max-w-md">
        {current && (
          <div data-testid="badge-detail">
            <span className="grid h-24 w-24 place-items-center text-void" style={{ background: TIER_COLOR[current.tier], clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>
              <Icon name={current.icon} className="h-10 w-10" />
            </span>
            <p className="label mt-4" style={{ color: TIER_COLOR[current.tier] }}>
              {current.tier} badge · +{number(current.xp)} XP
            </p>
            <p className="mt-2 text-lg text-mist">{current.text}</p>
            <p className="mt-4 text-sm text-mist">
              Progress: {number(current.value)} of {number(current.target)} {current.unit}. {stateOf(current, state.claimed) === 'claimed' ? 'Claimed.' : isComplete(current) ? 'Complete and ready to claim.' : 'Keep going.'}
            </p>
            <div className="mt-2">
              <Meter value={current.value / current.target} color={TIER_COLOR[current.tier]} label="Progress" className="h-2" />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
