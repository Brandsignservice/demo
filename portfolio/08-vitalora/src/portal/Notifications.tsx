// The notification centre: a side panel with every update, newest first.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { Drawer, EASE, Segmented } from '../components/ui/kit';
import type { Notice } from '../data/patient';
import { timeAgo } from '../lib/format';
import { unreadCount, useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { usePortal } from './context';

export const NOTICE_ICON: Record<Notice['kind'], IconName> = { appointment: 'calendar', lab: 'flask', medication: 'pill', record: 'folder', goal: 'target', system: 'spark' };
const TINT: Record<Notice['kind'], string> = { appointment: 'bg-mint-soft text-deep', lab: 'bg-sky-soft text-[#134b6b]', medication: 'bg-amber-soft text-amber', record: 'bg-frost text-deep', goal: 'bg-mint text-deep', system: 'bg-frost text-deep' };

export function Notifications({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useDemo();
  const { go } = usePortal();
  const toast = useToast();
  const [show, setShow] = useState<'all' | 'unread'>('all');
  const unread = unreadCount(state);
  const list = state.notices.filter((n) => show === 'all' || !n.read);

  const openNotice = (n: Notice) => {
    dispatch({ type: 'notice/read', id: n.id });
    if (n.to) go(n.to);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Notifications"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.8125rem] text-slate">Simulated updates. Nothing is sent to a phone or inbox.</p>
          <button
            type="button"
            disabled={unread === 0}
            onClick={() => {
              dispatch({ type: 'notice/readAll' });
              toast('All notifications marked as read');
            }}
            className="btn btn-soft btn-sm flex-none"
          >
            Mark all read
          </button>
        </div>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <Segmented
          label="Show"
          size="sm"
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: `All · ${state.notices.length}` },
            { value: 'unread', label: `Unread · ${unread}` },
          ]}
        />
      </div>
      {list.length === 0 ? (
        <div className="mt-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mint-soft text-deep">
            <Icon name="check" className="h-6 w-6" strokeWidth={2.2} />
          </span>
          <p className="title mt-4 text-[1.2rem]">{show === 'unread' ? 'You are all caught up.' : 'No notifications.'}</p>
          <p className="mt-1 text-sm text-slate">{show === 'unread' ? 'Nothing new is waiting for you.' : 'Updates about visits, reports and reminders will appear here.'}</p>
          {show === 'unread' && state.notices.length > 0 && (
            <button type="button" onClick={() => setShow('all')} className="btn btn-ghost btn-sm mt-4">
              Show all notifications
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2" data-testid="notices">
          <AnimatePresence initial={false}>
            {list.map((n) => (
              <motion.li key={n.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease: EASE }} className={`group relative flex items-start gap-3 rounded-3xl p-3 pr-12 ${n.read ? 'bg-ice' : 'bg-mint-soft/70'}`} data-read={n.read}>
                <span className={`grid h-11 w-11 flex-none place-items-center rounded-2xl ${TINT[n.kind]}`}>
                  <Icon name={NOTICE_ICON[n.kind]} />
                </span>
                <button type="button" onClick={() => openNotice(n)} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-3xl">
                  <span className="flex items-center gap-2 text-[0.9375rem] font-semibold">
                    {!n.read && <span className="h-2 w-2 flex-none rounded-full bg-coral" aria-label="Unread" />}
                    <span className="truncate">{n.title}</span>
                  </span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-relaxed text-slate">{n.body}</span>
                  <span className="mt-1 block text-xs text-slate">{timeAgo(n.at)}</span>
                </button>
                <button type="button" onClick={() => dispatch({ type: 'notice/dismiss', id: n.id })} aria-label={`Dismiss: ${n.title}`} className="absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center rounded-full text-slate transition-colors hover:bg-white hover:text-ink">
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
