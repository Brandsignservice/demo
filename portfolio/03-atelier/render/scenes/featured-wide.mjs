import { palette, setSky } from '../kit.mjs';
import { house } from './horizon.mjs';

/** FEATURED — the Horizon House in profile at blue hour: lit pavilion, pool, open sea. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'dusk', [0.1, 0.1, 0.98], { glowAmt: 1.3, glowPow: 4, horizon: [1.25, 0.66, 0.42], zenith: [0.14, 0.22, 0.46] });
  S.cam = { pos: [25, 1.5, 17], target: [-2, 2.3, -4.5], fov: 36 };
  S.exposure = 0.95;
  S.grade = { warmth: 0.02, contrast: 1.12, saturation: 1.08, vignette: 0.24 };
  house(S, M, { lit: true });
}
