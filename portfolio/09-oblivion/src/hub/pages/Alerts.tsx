// Notifications: invites to answer, reminders and reports. Open one to go where it points.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crest } from '../../components/esports/Crest';
import { Icon, type IconName } from '../../components/ui/Icon';
import { ConceptNote, SNAP, Segmented } from '../../components/ui/kit';
import { team } from '../../data/teams';
import { timeAgo } from '../../lib/format';
import { hubPath, useRouter } from '../../lib/router';
import { unreadCount, useDemo, type Notice } from '../../store/demo';
import { useToast } from '../../store/toast';

const ICON: Record<Notice['kind'], IconName> = { tournament: 'trophy', match: 'swords', achievement: 'medal', team: 'users', system: 'info' };
const TINT: Record<Notice['kind'], string> = { tournament: 'text-gold', match: 'text-rage-hi', achievement: 'text-acid', team: 'text-volt-hi', system: 'text-mist' };

export function Alerts() {
  const { state, dispatch } = useDemo();
  const { navigate } = useRouter();
  const toast = useToast();
  const [show, setShow] = useState<'all' | 'unread'>('all');
  const unread = unreadCount(state);
  const list = state.notices.filter((n) => show === 'all' || !n.read);

  return (
    <div className="grid grid-cols-1 gap-4" data-testid="alerts">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
        <button
          type="button"
          disabled={unread === 0}
          onClick={() => {
            dispatch({ type: 'notice/readAll' });
            toast('All notifications marked as read');
          }}
          className="btn btn-line btn-sm"
          data-testid="read-all"
        >
          Mark all read
        </button>
      </div>

      {list.length === 0 ? (
        <div className="bg-panel px-6 py-14 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
          <Icon name="check" className="mx-auto h-8 w-8 text-acid" strokeWidth={2.2} />
          <p className="title mt-3 text-2xl">{show === 'unread' ? 'You are all caught up.' : 'No notifications.'}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mist">{show === 'unread' ? 'Nothing new is waiting.' : 'Invites, reminders and match reports will appear here.'}</p>
          {show === 'unread' && state.notices.length > 0 && (
            <button type="button" onClick={() => setShow('all')} className="btn btn-ghost btn-sm mt-4">
              Show all notifications
            </button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2" data-testid="notices">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((n) => (
              <motion.li key={n.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease: SNAP }} className={`relative bg-panel p-4 pr-14 shadow-[inset_0_0_0_1px_var(--color-line)] ${n.read ? '' : 'shadow-[inset_0_0_0_1px_var(--color-line-2),inset_3px_0_0_var(--color-acid)]'}`} data-testid="notice" data-notice={n.id} data-read={n.read} data-kind={n.kind}>
                <div className="flex items-start gap-3.5">
                  {n.invite ? <Crest id={n.invite.teamId} className="h-11 w-11" /> : <span className={`grid h-11 w-11 flex-none place-items-center bg-white/6 ${TINT[n.kind]}`}><Icon name={ICON[n.kind]} /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      {!n.read && <span className="h-2 w-2 flex-none bg-acid" aria-label="Unread" />}
                      <button
                        type="button"
                        onClick={() => {
                          dispatch({ type: 'notice/read', id: n.id });
                          if (n.to && n.to !== 'notifications') navigate(hubPath(n.to));
                        }}
                        className="title text-left text-lg hover:text-acid"
                        data-testid="notice-open"
                      >
                        {n.title}
                      </button>
                    </p>
                    <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-mist">{n.body}</p>
                    <p className="label mt-1.5 text-dim">{timeAgo(n.at)}</p>
                    {n.invite && (
                      <div className="mt-3 flex flex-wrap items-center gap-4 pl-1">
                        {n.invite.state === 'open' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                dispatch({ type: 'invite', id: n.id, accept: true });
                                toast(`You joined ${team(n.invite!.teamId).name} on trial`);
                              }}
                              className="btn btn-acid btn-sm"
                              data-testid="invite-accept"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                dispatch({ type: 'invite', id: n.id, accept: false });
                                toast('Invite declined', 'info');
                              }}
                              className="btn btn-line btn-sm"
                              data-testid="invite-decline"
                            >
                              Decline
                            </button>
                          </>
                        ) : (
                          <span className={`tag ${n.invite.state === 'accepted' ? 'tag-acid' : 'tag-plain'}`}>{n.invite.state === 'accepted' ? 'Accepted' : 'Declined'}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <button type="button" onClick={() => dispatch({ type: 'notice/dismiss', id: n.id })} aria-label={`Dismiss: ${n.title}`} className="absolute right-2 top-2 grid h-10 w-10 place-items-center text-mist transition-colors hover:bg-white/8 hover:text-bone">
                  <Icon name="x" className="h-4 w-4" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <ConceptNote>Simulated notifications. Nothing is ever sent to a phone, an inbox or anyone else.</ConceptNote>
    </div>
  );
}
