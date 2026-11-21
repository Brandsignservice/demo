import { palette, setSky } from '../kit.mjs';
import { house } from './horizon.mjs';

/** FEATURED — inside the living pavilion, late afternoon: travertine, linen and the whole horizon. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'morning', [-0.52, 0.3, 0.8], { glowAmt: 0.8, glowPow: 9, sunColor: [5.6, 4.6, 3.4] });
  S.cam = { pos: [2.4, 1.4, -13.4], target: [-4.2, 1.3, 0], fov: 56 };
  S.exposure = 0.6;
  S.grade = { warmth: 0.035, contrast: 1.1, saturation: 1.0, vignette: 0.2 };
  house(S, M, { lit: false });
  // a few objects on the table
  S.cyl([-2.5, 0.58, -7.5], 0.11, 0.24, M.ceramic);
  S.box([-1.9, 0.58, -7.7], [-1.3, 0.63, -7.3], M.paper);
  S.box([-1.85, 0.63, -7.66], [-1.35, 0.67, -7.34], M.oliveVelvet);
}
