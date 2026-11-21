import { fins, glazing, ground, palette, pendant, setSky, tree } from '../kit.mjs';
import * as mt from '../materials.mjs';

/** THE URBAN RETREAT — a narrow house of charred timber and glass between brick neighbours, lit from within at dusk. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'dusk', [0.6, 0.12, 0.5], { glowAmt: 0.9 });
  S.cam = { pos: [3.2, 1.5, 27], target: [0, 6.2, 0], fov: 36 };
  S.exposure = 1.25;
  S.grade = { warmth: 0.02, contrast: 1.12, saturation: 1.05, vignette: 0.24 };
  const wet = S.mat(mt.polished([0.12, 0.12, 0.13], 0.07, 0.06));
  S.box([-200, -2, -200], [200, 0, 200], wet);
  S.box([-40, 0, 2.2], [40, 0.14, 4.4], M.pavingGrey); // pavement

  // neighbours
  S.box([-16, 0, -14], [-3.6, 10.2, 2], M.brick);
  S.box([3.6, 0, -14], [15, 12.4, 2], M.brick);
  for (let f = 0; f < 3; f++) {
    for (const x of [-13.6, -9.6, 6.2, 10.2]) {
      S.box([x, 1.2 + f * 3.1, 1.98], [x + 1.4, 3.3 + f * 3.1, 2.03], x < 0 && f === 1 ? M.warmSoft : M.black);
    }
  }

  // the house: 7.2 m wide, three storeys, set back 0.6 m
  const X0 = -3.6;
  const X1 = 3.6;
  S.box([X0, 0, -13], [X0 + 0.3, 10.9, 1.4], M.charred);
  S.box([X1 - 0.3, 0, -13], [X1, 10.9, 1.4], M.charred);
  S.box([X0, 10.5, -13], [X1, 10.9, 1.4], M.charred);
  S.box([X0, 0, -13.2], [X1, 10.9, -13], M.plasterWarm);
  for (const y of [3.4, 6.95]) S.box([X0, y, -13], [X1, y + 0.35, 1.4], M.charred); // floor plates
  // interiors
  S.box([X0 + 0.3, 0, -13], [X1 - 0.3, 0.05, 1.2], M.oakFloor);
  S.box([X0 + 0.3, 3.75, -13], [X1 - 0.3, 3.8, 1.2], M.oakFloor);
  S.box([X0 + 0.3, 7.3, -13], [X1 - 0.3, 7.35, 1.2], M.oakFloor);
  S.box([X0 + 0.3, 0, -6], [X1 - 0.3, 10.5, -5.8], M.plasterWarm);
  for (const [y, z] of [[3.34, -4.9], [6.9, -4.9], [10.44, -4.9]]) S.box([-3.0, y, z - 0.5], [3.0, y + 0.04, z], M.warmBright);
  for (const y of [3.34, 6.9, 10.44]) S.box([-3.0, y, -1.0], [3.0, y + 0.03, -0.7], M.warm);
  // ground floor: kitchen island + pendants; first: sofa wall; second: bed
  S.box([-1.6, 0.05, -3.4], [1.9, 0.95, -2.5], M.marble);
  pendant(S, M, -0.6, 3.4, -2.95, { drop: 1.1, r: 0.11 });
  pendant(S, M, 0.9, 3.4, -2.95, { drop: 1.1, r: 0.11 });
  S.box([-2.9, 0.05, -5.75], [2.9, 2.6, -5.3], M.walnutV);
  S.box([-2.4, 3.8, -4.6], [1.0, 4.5, -3.6], M.boucle);
  S.box([-2.4, 4.5, -4.6], [1.0, 5.0, -4.3], M.boucle);
  S.box([1.8, 3.8, -5.75], [2.9, 6.4, -5.4], M.oakV);
  S.box([-2.2, 7.35, -4.8], [0.6, 7.85, -2.8], M.linen);
  S.box([-2.2, 7.35, -5.0], [0.6, 8.4, -4.8], M.oliveVelvet);

  // facade: full glazing, with a veil of charred fins on the upper floors
  glazing(S, M, { a0: X0 + 0.3, a1: X1 - 0.3, y0: 0.05, y1: 3.4, at: 1.0, bays: 3, frame: 0.05, mat: 'glassClear' });
  glazing(S, M, { a0: X0 + 0.3, a1: X1 - 0.3, y0: 3.8, y1: 6.95, at: 1.0, bays: 3, frame: 0.05, mat: 'glassClear' });
  glazing(S, M, { a0: X0 + 0.3, a1: X1 - 0.3, y0: 7.35, y1: 10.5, at: 1.0, bays: 3, frame: 0.05, mat: 'glassClear' });
  fins(S, M.charred, { a0: X0 + 0.3, a1: 0.2, y0: 3.75, y1: 10.5, at: 1.3, pitch: 0.2, width: 0.05, depth: 0.18 });
  fins(S, M.charred, { a0: 1.4, a1: X1 - 0.35, y0: 7.3, y1: 10.5, at: 1.3, pitch: 0.2, width: 0.05, depth: 0.18 });
  // entrance: oak door in a brass-lined recess
  S.box([1.9, 0.05, 0.95], [3.2, 2.7, 1.08], M.oakV);
  S.box([1.84, 0.05, 0.9], [1.9, 2.76, 1.2], M.brass);

  // street: one tree, a bench
  tree(S, M, -6.4, 3.4, 8, 9, 0.14, 'olive');
  S.box([-7.1, 0.14, 2.7], [-5.7, 0.2, 4.1], M.steel);
  S.box([5.0, 0.14, 3.0], [7.4, 0.56, 3.5], M.concreteSmooth);
}
