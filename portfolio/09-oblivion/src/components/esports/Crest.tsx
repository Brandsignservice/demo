// Team identities and player avatars, all drawn in SVG. Each of the eight teams has its own mark.
import { useId, type ReactNode } from 'react';
import { hash01 } from '../../lib/format';
import { team } from '../../data/teams';

const MARKS: Record<string, (c: string) => ReactNode> = {
  // an eclipse with a blade through it
  voidborn: (c) => (
    <>
      <circle cx="32" cy="30" r="13" fill="none" stroke={c} strokeWidth="5" />
      <path d="M32 9v46" stroke="#07060b" strokeWidth="9" />
      <path d="M32 11v40l-3.5 4h7z" fill={c} />
    </>
  ),
  // a hexagon cut by a fang
  crimson: (c) => (
    <>
      <path d="M32 12 48 21v20L32 50 16 41V21z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="miter" />
      <path d="M24 24h16l-8 18z" fill={c} />
    </>
  ),
  // a three-spiked crown that drips
  acid: (c) => (
    <>
      <path d="M15 40V19l9 9 8-13 8 13 9-9v21z" fill={c} />
      <path d="M22 44v6M32 44v10M42 44v6" stroke={c} strokeWidth="5" strokeLinecap="square" />
    </>
  ),
  // a visor reading a signal
  ghost: (c) => (
    <>
      <path d="M17 50V28a15 15 0 0 1 30 0v22l-5-4-5 4-5-4-5 4-5-4z" fill={c} />
      <path d="M24 29h16" stroke="#07060b" strokeWidth="5" strokeLinecap="square" />
    </>
  ),
  lotus: (c) => (
    <>
      <path d="M32 12c7 9 7 21 0 34-7-13-7-25 0-34z" fill={c} />
      <path d="M14 26c9 1 15 8 16 20-10-2-16-9-16-20zM50 26c-9 1-15 8-16 20 10-2 16-9 16-20z" fill={c} opacity="0.75" />
    </>
  ),
  orchard: (c) => (
    <>
      <circle cx="32" cy="27" r="13" fill={c} />
      <circle cx="38" cy="22" r="10" fill="#07060b" />
      <path d="M32 38v14M26 46l6 4 6-4" stroke={c} strokeWidth="4.5" fill="none" strokeLinecap="square" />
    </>
  ),
  comet: (c) => (
    <>
      <circle cx="42" cy="22" r="8" fill={c} />
      <path d="M36 28 14 50M31 21 12 36M43 33 28 52" stroke={c} strokeWidth="4.5" strokeLinecap="square" opacity="0.8" />
    </>
  ),
  saints: (c) => (
    <>
      <ellipse cx="32" cy="16" rx="12" ry="4" fill="none" stroke={c} strokeWidth="4" />
      <path d="M20 52 28 26h8l8 26h-7l-5-15-5 15z" fill={c} />
    </>
  ),
};

/** A team crest: the mark on a dark shield with the team colour on its edge. */
export function Crest({ id, className = 'h-12 w-12', plain = false }: { id: string; className?: string; plain?: boolean }) {
  const t = team(id);
  return (
    <svg viewBox="0 0 64 64" className={`flex-none ${className}`} role="img" aria-label={`${t.name} crest`}>
      {!plain && (
        <>
          <path d="M10 4h44l6 6v32L32 62 4 42V10z" fill="#12101b" />
          <path d="M10 4h44l6 6v32L32 62 4 42V10z" fill="none" stroke={t.color} strokeOpacity="0.65" strokeWidth="2" />
        </>
      )}
      <g transform={plain ? undefined : 'translate(32 32) scale(0.82) translate(-32 -33)'}>{MARKS[id]?.(t.color)}</g>
    </svg>
  );
}

export const AVATAR_TINTS = ['#8b47ff', '#ff2e4d', '#b4ff39', '#e9e6f5', '#3de0c8', '#ffc94d'];

/**
 * A generated player avatar: a helmet silhouette whose visor, crest and markings are picked from the
 * handle, so every player looks different and nobody real is depicted.
 */
export function Avatar({ handle, color, className = 'h-12 w-12', label }: { handle: string; color: string; className?: string; label?: string }) {
  const h = (salt: string) => hash01(`${handle}:${salt}`);
  const visor = Math.floor(h('visor') * 4);
  const crest = Math.floor(h('crest') * 4);
  const stripe = Math.floor(h('stripe') * 3);
  // the same player can appear several times on a page, so the gradient needs an id of its own each time
  const id = `av-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // an empty label means the avatar sits next to the name it would repeat
  const naming = label === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label ?? `${handle} avatar` };
  return (
    <svg viewBox="0 0 64 64" className={`flex-none ${className}`} {...naming}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.5" />
          <stop offset="1" stopColor="#07060b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="#12101b" />
      <rect width="64" height="64" fill={`url(#${id})`} />
      {stripe === 0 && <path d="M0 50 64 22v8L0 58z" fill={color} opacity="0.22" />}
      {stripe === 1 && <path d="M44 0h8L24 64h-8z" fill={color} opacity="0.2" />}
      {stripe === 2 && <path d="M0 14h64v5H0zM0 23h64v2H0z" fill={color} opacity="0.2" />}
      {/* shoulders and helmet */}
      <path d="M6 64c1-10 9-15 17-16h18c8 1 16 6 17 16z" fill="#07060b" />
      <path d="M17 31c0-11 6-19 15-19s15 8 15 19v8c0 6-6 12-15 12s-15-6-15-12z" fill="#1d1a2b" stroke="#07060b" strokeWidth="2" />
      {crest === 0 && <path d="M29 8h6l2 12h-10z" fill={color} />}
      {crest === 1 && <path d="M17 26 11 14l9 5zM47 26l6-12-9 5z" fill={color} />}
      {crest === 2 && <path d="M22 13h20v4H22z" fill={color} />}
      {crest === 3 && <path d="M32 6l4 8h-8z" fill={color} />}
      {visor === 0 && <path d="M20 29h24v7l-4 3H24l-4-3z" fill={color} />}
      {visor === 1 && <path d="M20 31h24v4H20z" fill={color} />}
      {visor === 2 && <path d="M20 28l10 4v6l-10-3zM44 28l-10 4v6l10-3z" fill={color} />}
      {visor === 3 && <path d="M32 26l11 7-11 7-11-7z" fill={color} />}
      <path d="M26 44h12v3H26z" fill="#07060b" />
    </svg>
  );
}
