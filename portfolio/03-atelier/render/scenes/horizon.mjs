import { glazing, lounge, palette, pendant, setSky, shrub, sofa } from '../kit.mjs';

/**
 * THE HORIZON HOUSE — a glass pavilion on a rock shelf: court to the north,
 * pool and open sea to the south (+Z). Shared by the project card and the
 * featured-project series.
 */
export function house(S, M, { lit = true } = {}) {
  // the sea, to the horizon
  S.box([-900, -40, -900], [900, -1.1, 900], M.sea);
  // rock shelf
  S.box([-40, -8, -60], [14.2, 0, 13.4], M.concreteDark);
  // terrace + pool running out toward the water
  S.box([-14, 0, -4.2], [12, 0.25, 4.2], M.travertine);
  S.box([-6.4, 0, 4.2], [10.4, 0.25, 4.6], M.travertine);
  S.box([-6.4, 0, 4.6], [-6, 0.25, 13], M.travertine);
  S.box([10, 0, 4.6], [10.4, 0.25, 13], M.travertine);
  S.box([-6, 0, 4.6], [10, 0.04, 13], M.poolTile);
  S.box([-6, 0.04, 4.6], [10, 0.235, 13.02], M.water);
  S.box([-6.4, 0, 13], [10.4, 0.2, 13.2], M.poolTile);

  // living pavilion: glass to the sea and to the court, solid ends
  S.box([-12, 0.25, -14], [10, 0.3, -4.2], M.travertineFloor);
  S.box([-12.3, 0.25, -14], [-12, 3.5, -4.2], M.plasterWhite);
  S.box([10, 0.25, -14], [10.3, 3.5, -4.2], M.travertine);
  glazing(S, M, { a0: -12, a1: 10, y0: 0.3, y1: 3.5, at: -4.3, bays: 8, frame: 0.045, mat: 'glassClear' });
  glazing(S, M, { a0: -12, a1: 10, y0: 0.3, y1: 3.5, at: -13.9, bays: 8, frame: 0.045, mat: 'glassClear' });
  S.box([-13.6, 3.5, -15.2], [12.6, 3.95, 0.8], M.plasterWhite);
  S.cyl([-13.1, 0.25, 0.3], 0.08, 3.25, M.steel);
  S.cyl([12.1, 0.25, 0.3], 0.08, 3.25, M.steel);
  if (lit) {
    S.box([-11.5, 3.44, -9.4], [9.5, 3.48, -8.8], M.warmBright);
    pendant(S, M, -2.4, 3.5, -8.4, { drop: 1.1, r: 0.15 });
    pendant(S, M, -1.2, 3.5, -8.4, { drop: 1.4, r: 0.11 });
  }
  sofa(S, M, -2, -9.6, { w: 3.6, yaw: 0, base: 0.3 });
  S.box([-3.2, 0.3, -7.9], [-0.8, 0.58, -7.1], M.travertine);
  lounge(S, M, 1.6, -7.8, { yaw: -0.7, base: 0.3 });
  lounge(S, M, -5.4, -7.6, { yaw: 0.7, base: 0.3, mat: 'oliveVelvet' });
  S.box([5.0, 0.3, -11.6], [8.8, 1.2, -10.6], M.marble); // island
  S.box([-11.9, 0.3, -12.5], [-11.5, 2.9, -6], M.oakV); // joinery wall

  // bedroom bar above, pushed back toward the court
  S.box([-9, 3.95, -15.2], [12.6, 7.0, -7.8], M.travertine);
  S.box([-7.6, 4.6, -7.84], [11.2, 6.4, -7.8], lit ? M.warmSoft : M.black);
  glazing(S, M, { a0: -7.6, a1: 11.2, y0: 4.6, y1: 6.4, at: -7.76, bays: 6, frame: 0.04 });

  // terrace
  S.box([4.8, 0.25, 1.4], [6.7, 0.5, 2.1], M.linen);
  S.box([7.4, 0.25, 1.4], [9.3, 0.5, 2.1], M.linen);
  shrub(S, M, -12.8, 2.8, 0.8, 0.25, 'olive');
  shrub(S, M, -11.6, 3.4, 0.55, 0.25, 'olive');
  // entry court to the north
  S.box([-14, 0, -24], [12, 0.25, -14], M.limestone);
  S.box([-14.4, 0, -24], [-14, 2.6, -14], M.plasterWhite);
  S.box([12, 0, -24], [12.4, 2.6, -14], M.plasterWhite);
}

/** Project card: from the entry court, straight through the house to the sea at sunset. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'golden', [0.16, 0.13, 0.98], { glowAmt: 2.2, glowPow: 5, sunColor: [6, 3.6, 1.7] });
  S.cam = { pos: [-1.5, 1.55, -23.4], target: [-1, 2.6, 0], fov: 52 };
  S.exposure = 0.34;
  S.grade = { warmth: 0.04, contrast: 1.14, saturation: 1.06, vignette: 0.22 };
  house(S, M, { lit: true });
  // a single olive in the court
  S.box([-9, 0.25, -21], [-6.6, 0.75, -18.6], M.concreteSmooth);
  shrub(S, M, -7.8, -19.8, 1.5, 1.6, 'olive');
  S.cyl([-7.8, 0.7, -19.8], 0.1, 1.4, M.bark);
}
