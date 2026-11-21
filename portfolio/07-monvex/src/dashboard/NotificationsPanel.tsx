import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { Drawer, Segmented } from '../components/ui/kit';
import { DEMO_NOW } from '../data/seed';
import { relativeTime } from '../lib/format';
import { dashPath, useRouter } from '../lib/router';
import { useDemo, type Notice } from '../store/demo';
import { useDash } from './ui';

const KIND: Record<Notice['kind'], { icon: IconName; tone: string }> = {
  money: { icon: 'arrowDown', tone: 'bg-jade/15 text-jade-ink' },
  insight: { icon: 'spark', tone: 'bg-volt text-night' },
  security: { icon: 'shield', tone: 'bg-forest text-volt' },
  goal: { icon: 'target', tone: 'bg-mint text-pine' },
  card: { icon: 'card', tone: 'bg-ink/[0.07] text-ink' },
};

export function NotificationsPanel() {
  const { state, dispatch, unread } = useDemo();
  const { noticesOpen, setNoticesOpen } = useDash();
  const { navigate } = useRouter();
  const [view, setView] = useState<'all' | 'unread'>('all');
  const list = view === 'unread' ? state.notices.filter((n) => !n.read) : state.notices;

  const open = (n: Notice) => {
    dispatch({ type: 'notice/read', id: n.id });
    if (n.to) {
      setNoticesOpen(false);
      navigate(dashPath(n.to));
    }
  };

  return (
    <Drawer
      open={noticesOpen}
      onClose={() => setNoticesOpen(false)}
      title="Notifications"
      footer={
        <p className="flex items-center gap-2 text-[0.8125rem] text-fog">
          <span className="h-1.5 w-1.5 rounded-full bg-jade" /> Simulated alerts. Nothing is sent to a phone or inbox.
        </p>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <Segmented label="Filter notifications" size="sm" value={view} onChange={setView} options={[{ value: 'all', label: `All ${state.notices.length}` }, { value: 'unread', label: `Unread ${unread}` }]} />
        <button type="button" onClick={() => dispatch({ type: 'notice/readAll' })} disabled={unread === 0} className="inline-flex min-h-8 items-center text-[0.8125rem] font-semibold text-jade-ink underline-offset-4 hover:underline disabled:text-fog disabled:no-underline disabled:opacity-60">
          Mark all read
        </button>
      </div>

      {list.length === 0 ? (
        <div className="grid place-items-center gap-3 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-pine">
            <Icon name="check" className="h-6 w-6" />
          </span>
          <p className="title text-lg">{view === 'unread' ? 'You are all caught up' : 'No notifications'}</p>
          <p className="max-w-[16rem] text-sm text-fog">{view === 'unread' ? 'New activity from the simulation will appear here.' : 'Freeze a card or create a goal to see one arrive.'}</p>
        </div>
      ) : (
        <ul className="grid gap-2">
          <AnimatePresence initial={false}>
            {list.map((n) => (
              <motion.li key={n.id} layout initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} className={`group relative rounded-2xl border ${n.read ? 'border-line bg-white' : 'border-jade/30 bg-white'}`}>
                <button type="button" onClick={() => open(n)} className="flex w-full gap-3 rounded-2xl p-3.5 pr-11 text-left">
                  <span className={`grid h-10 w-10 flex-none place-items-center rounded-2xl ${KIND[n.kind].tone}`}>
                    <Icon name={KIND[n.kind].icon} className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="text-[0.9375rem] font-semibold leading-snug">{n.title}</span>
                      {!n.read && <span className="h-2 w-2 flex-none rounded-full bg-jade" aria-label="Unread" />}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem] leading-relaxed text-fog">{n.body}</span>
                    <span className="mt-1.5 block text-xs text-fog/80">{relativeTime(n.at, DEMO_NOW)}</span>
                  </span>
                </button>
                <button type="button" onClick={() => dispatch({ type: 'notice/dismiss', id: n.id })} aria-label={`Dismiss: ${n.title}`} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-fog transition-colors hover:bg-ink/[0.06] hover:text-ink">
                  <Icon name="x" className="h-4 w-4" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Drawer>
  );
}
