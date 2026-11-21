// One store for the whole demonstration, shared by the website and the player hub and kept in localStorage,
// so a tournament entered on the website is waiting in the hub. Nothing leaves the browser.
import { createContext, use, useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { NOW, TODAY } from '../lib/clock';
import { diffDays } from '../lib/format';
import type { HubPage } from '../lib/router';
import { ACHIEVEMENTS, PRE_CLAIMED, achievement, isComplete } from '../data/achievements';
import type { GameId } from '../data/games';
import { BASE_XP, XP_PER_LEVEL } from '../data/me';
import type { Role } from '../data/players';
import { team } from '../data/teams';
import { canRegister, tournament } from '../data/tournaments';

export interface ProfileState {
  handle: string;
  game: GameId;
  role: Role;
  /** avatar colour, an index into AVATAR_TINTS */
  tint: number;
  /** true once the visitor has used the registration form */
  registered: boolean;
}
export interface Notice {
  id: string;
  kind: 'tournament' | 'match' | 'achievement' | 'team' | 'system';
  title: string;
  body: string;
  at: number;
  read: boolean;
  to?: HubPage;
  invite?: { teamId: string; state: 'open' | 'accepted' | 'declined' };
}
export interface DemoState {
  v: 1;
  seedDay: string;
  profile: ProfileState;
  /** tournaments entered */
  entries: string[];
  following: string[];
  votes: string[];
  rsvps: string[];
  claimed: string[];
  pinned: string[];
  /** a team the visitor is trialling with, after accepting an invite */
  teamId: string | null;
  notices: Notice[];
  seq: number;
}

const KEY = 'oblivion:demo:v1';
const STALE_AFTER_DAYS = 10;
const hoursAgo = (h: number) => NOW - h * 3_600_000;

export const initialState = (): DemoState => ({
  v: 1,
  seedDay: TODAY,
  profile: { handle: 'NIGHTJAR', game: 'shadow', role: 'Tactician', tint: 0, registered: false },
  entries: ['midnight-12'],
  following: ['voidborn'],
  votes: [],
  rsvps: [],
  claimed: [...PRE_CLAIMED],
  pinned: PRE_CLAIMED.slice(0, 2),
  teamId: null,
  notices: [
    { id: 'n-1', kind: 'team', title: 'Trial invite from Night Orchard', body: 'Night Orchard want you as a stand-in Tactician for their next scrim block.', at: hoursAgo(1), read: false, to: 'profile', invite: { teamId: 'orchard', state: 'open' } },
    { id: 'n-2', kind: 'tournament', title: 'Midnight Qualifier #12 closes soon', body: 'You are entered. Rosters lock 24 hours before the first match.', at: hoursAgo(6), read: false, to: 'tournaments' },
    { id: 'n-3', kind: 'achievement', title: 'Achievements ready to claim', body: 'You have completed badges waiting in the vault.', at: hoursAgo(19), read: false, to: 'achievements' },
    { id: 'n-4', kind: 'match', title: 'Match report filed', body: 'Your latest result has been added to match history.', at: hoursAgo(30), read: true, to: 'matches' },
    { id: 'n-5', kind: 'system', title: 'Welcome to the hub', body: 'Everything here is simulated concept data. Explore freely.', at: hoursAgo(120), read: true, to: 'profile' },
  ],
  seq: 0,
});

export type Action =
  | { type: 'join'; handle: string; game: GameId; role: Role }
  | { type: 'profile'; patch: Partial<Pick<ProfileState, 'handle' | 'game' | 'role' | 'tint'>> }
  | { type: 'tournament/enter'; id: string }
  | { type: 'tournament/leave'; id: string }
  | { type: 'team/follow'; id: string }
  | { type: 'thread/vote'; id: string }
  | { type: 'event/rsvp'; id: string }
  | { type: 'achievement/claim'; id: string }
  | { type: 'achievement/pin'; id: string }
  | { type: 'invite'; id: string; accept: boolean }
  | { type: 'notice/read'; id: string }
  | { type: 'notice/readAll' }
  | { type: 'notice/dismiss'; id: string }
  | { type: 'reset' };

export const MAX_PINS = 3;
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const note = (s: DemoState, n: Omit<Notice, 'id' | 'at' | 'read'>): Notice => ({ ...n, id: `n-sim-${s.seq + 1}`, at: NOW, read: false });

export function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'join': {
      const handle = a.handle.trim().toUpperCase();
      return { ...state, seq: state.seq + 1, profile: { ...state.profile, handle, game: a.game, role: a.role, registered: true }, notices: [note(state, { kind: 'system', to: 'profile', title: `Callsign ${handle} registered`, body: 'A demo registration: nothing was sent and no account exists.' }), ...state.notices] };
    }
    case 'profile':
      return { ...state, profile: { ...state.profile, ...a.patch, handle: (a.patch.handle ?? state.profile.handle).trim().toUpperCase() } };
    case 'tournament/enter': {
      const t = tournament(a.id);
      if (!t || state.entries.includes(a.id) || !canRegister(t, 0)) return state;
      return { ...state, seq: state.seq + 1, entries: [...state.entries, a.id], notices: [note(state, { kind: 'tournament', to: 'tournaments', title: `Entered: ${t.name}`, body: 'A simulated entry. No organiser was contacted.' }), ...state.notices] };
    }
    case 'tournament/leave': {
      const t = tournament(a.id);
      if (!t || !state.entries.includes(a.id)) return state;
      return { ...state, seq: state.seq + 1, entries: state.entries.filter((x) => x !== a.id), notices: [note(state, { kind: 'tournament', to: 'tournaments', title: `Withdrawn: ${t.name}`, body: 'Your simulated entry was removed.' }), ...state.notices] };
    }
    case 'team/follow':
      return { ...state, following: toggle(state.following, a.id) };
    case 'thread/vote':
      return { ...state, votes: toggle(state.votes, a.id) };
    case 'event/rsvp':
      return { ...state, rsvps: toggle(state.rsvps, a.id) };
    case 'achievement/claim': {
      const ach = achievement(a.id);
      if (!ach || !isComplete(ach) || state.claimed.includes(a.id)) return state;
      return { ...state, seq: state.seq + 1, claimed: [...state.claimed, a.id], notices: [note(state, { kind: 'achievement', to: 'achievements', title: `Claimed: ${ach.name}`, body: `+${ach.xp} XP added to your profile.` }), ...state.notices] };
    }
    case 'achievement/pin': {
      if (!state.claimed.includes(a.id)) return state;
      if (state.pinned.includes(a.id)) return { ...state, pinned: state.pinned.filter((x) => x !== a.id) };
      if (state.pinned.length >= MAX_PINS) return state;
      return { ...state, pinned: [...state.pinned, a.id] };
    }
    case 'invite': {
      const n = state.notices.find((x) => x.id === a.id);
      if (!n?.invite || n.invite.state !== 'open') return state;
      const t = team(n.invite.teamId);
      return {
        ...state,
        seq: state.seq + 1,
        teamId: a.accept ? t.id : state.teamId,
        notices: [note(state, { kind: 'team', to: 'profile', title: a.accept ? `You joined ${t.name} on trial` : `Invite from ${t.name} declined`, body: a.accept ? 'A simulated trial: your profile now shows the team.' : 'No hard feelings. It is a simulation.' }), ...state.notices.map((x) => (x.id === a.id ? { ...x, read: true, invite: { ...x.invite!, state: a.accept ? ('accepted' as const) : ('declined' as const) } } : x))],
      };
    }
    case 'notice/read':
      return { ...state, notices: state.notices.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'notice/readAll':
      return { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) };
    case 'notice/dismiss':
      return { ...state, notices: state.notices.filter((n) => n.id !== a.id) };
    case 'reset':
      return initialState();
  }
}

/* -------------------------------------------------------------------- selectors */
export const xpOf = (state: Pick<DemoState, 'claimed'>) => BASE_XP + state.claimed.filter((id) => !PRE_CLAIMED.includes(id)).reduce((n, id) => n + (achievement(id)?.xp ?? 0), 0);
export function levelOf(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { level, into, toNext: XP_PER_LEVEL - into, share: into / XP_PER_LEVEL };
}
export const unreadCount = (state: Pick<DemoState, 'notices'>) => state.notices.filter((n) => !n.read).length;
export const claimable = (state: Pick<DemoState, 'claimed'>) => ACHIEVEMENTS.filter((a) => isComplete(a) && !state.claimed.includes(a.id));
export const isEntered = (state: Pick<DemoState, 'entries'>, id: string) => state.entries.includes(id);

/* ------------------------------------------------------------------ persistence */
function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw) as DemoState;
    if (saved?.v !== 1 || !Array.isArray(saved.entries) || !Array.isArray(saved.notices) || !saved.profile) return initialState();
    if (Math.abs(diffDays(TODAY, saved.seedDay)) > STALE_AFTER_DAYS) return initialState();
    const base = initialState();
    return { ...base, ...saved, profile: { ...base.profile, ...saved.profile } };
  } catch {
    return initialState();
  }
}

interface DemoValue {
  state: DemoState;
  dispatch: (a: Action) => void;
}
const DemoContext = createContext<DemoValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, raw] = useReducer(reducer, undefined, load);
  const dispatch = useCallback((a: Action) => raw(a), []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private mode: the demo simply does not persist */
    }
  }, [state]);
  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <DemoContext value={value}>{children}</DemoContext>;
}

export function useDemo() {
  const ctx = use(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}
