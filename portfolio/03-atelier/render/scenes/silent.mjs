import { glazing, ground, palette, setSky, tree, wall } from '../kit.mjs';
import { gravel } from '../materials.mjs';

const gravelDark = gravel([0.5, 0.48, 0.44]);

/** THE SILENT RESIDENCE — two white volumes, one tree, a court of raked gravel. Soft, shadowless light. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'overcast', [-0.55, 0.62, 0.55], { sunColor: [2.6, 2.4, 2.1], sunSize: 0.09, zenith: [0.95, 1.0, 1.1], horizon: [1.1, 1.1, 1.12] });
  S.cam = { pos: [-3.5, 1.45, 24], target: [0.2, 4.3, 0], fov: 37 };
  S.exposure = 0.27;
  S.grade = { contrast: 1.2, saturation: 0.92, warmth: 0.015, vignette: 0.2 };

  ground(S, S.mat({ ...gravelDark }));
  // a low datum wall that runs past both volumes
  S.box([-30, 0, -0.4], [30, 0.9, 0], M.plasterWhite);

  // tall volume (left), blank except for a single slot
  S.box([-7.5, 0, -9], [-0.6, 7.4, -1.2], M.plasterWhite);
  S.box([-7.5, 0, -1.2], [-7.1, 7.4, -0.8], M.plasterWhite);
  wall(S, M.plasterWhite, { at: -0.8, t: 0.4, a0: -7.1, a1: -0.6, y0: 0, y1: 7.4, openings: [[-5.6, 4.6, -5.0, 6.6]] });
  S.box([-5.7, 4.5, -1.25], [-4.9, 6.7, -1.21], M.warm);

  // low volume (right), slid forward, with a deep recessed entrance
  S.box([0.6, 0, -8], [10.5, 3.6, -3.4], M.plasterWhite);
  S.box([0.6, 3.2, -3.4], [10.5, 3.6, 1.6], M.plasterWhite); // roof over the porch
  S.box([10.1, 0, -3.4], [10.5, 3.2, 1.6], M.plasterWhite);
  S.box([0.6, 0, -3.4], [1.0, 3.2, 1.6], M.plasterWhite);
  wall(S, M.plasterWhite, { at: 1.6, t: 0.4, a0: 1.0, a1: 10.1, y0: 0, y1: 3.2, openings: [[2.2, 0.0, 5.4, 2.7], [6.6, 0.9, 9.2, 2.2]] });
  // entrance court behind the wall: oak door, warm soffit light
  S.box([1.0, 0, -3.42], [10.1, 3.2, -3.38], M.plasterWarm);
  S.box([3.2, 0, -3.36], [4.4, 2.5, -3.28], M.oakV);
  S.box([2.4, 3.14, -2.6], [5.2, 3.18, -0.2], M.warmBright);
  S.box([1.0, 0.0, -3.4], [10.1, 0.04, 1.2], M.limestone);
  glazing(S, M, { a0: 6.6, a1: 9.2, y0: 0.9, y1: 2.2, at: 1.35, bays: 1, frame: 0.04 });
  S.box([6.8, 3.12, 0.2], [9.0, 3.16, 0.9], M.warm);

  // approach: three long limestone slabs across the gravel
  for (let i = 0; i < 4; i++) S.box([2.3, 0, 2.6 + i * 2.3], [5.3, 0.06, 4.4 + i * 2.3], M.limestone);
  // rill of still water along the datum wall
  S.box([-14, 0.0, 0.0], [-1.2, 0.05, 1.3], M.darkStone);

  tree(S, M, -6.2, 5.4, 7.5, 5, 0, 'olive');
  S.box([-7.3, 0, 4.3], [-5.1, 0.35, 6.5], M.plasterWhite);
}
