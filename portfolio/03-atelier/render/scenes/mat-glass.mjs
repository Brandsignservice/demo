import { glazing, palette, pendant, setSky, tree } from '../kit.mjs';

/** MATERIAL — glass: slender steel-framed doors holding garden, sky and lamplight in one plane. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'dusk', [0.5, 0.2, 0.84], { glowAmt: 1.2, glowPow: 4, horizon: [1.3, 0.8, 0.55], zenith: [0.2, 0.3, 0.55] });
  S.cam = { pos: [-2.4, 1.5, 6.8], target: [0.3, 1.9, 0], fov: 42 };
  S.exposure = 0.9;
  S.grade = { warmth: 0.03, contrast: 1.12, saturation: 1.04, vignette: 0.24 };
  S.box([-20, -0.3, -12], [20, 0, 20], M.limestone);
  // garden pavilion wall: plaster piers and a five-bay glazed screen
  S.box([-9, 0, -0.3], [-3.2, 4.2, 0], M.plasterWarm);
  S.box([4.2, 0, -0.3], [9, 4.2, 0], M.plasterWarm);
  S.box([-9, 3.5, -0.3], [9, 4.2, 0], M.plasterWarm);
  glazing(S, M, { a0: -3.2, a1: 4.2, y0: 0, y1: 3.5, at: -0.15, bays: 5, frame: 0.04, transom: 2.5, mat: 'glassClear' });
  // room behind
  S.box([-3.4, 0, -6], [4.4, 0.03, -0.3], M.oakFloor);
  S.box([-3.4, 0, -6.2], [4.4, 3.5, -6], M.plasterWarm);
  S.box([-3.6, 0, -6.2], [-3.4, 3.5, -0.3], M.plasterWarm);
  S.box([4.4, 0, -6.2], [4.6, 3.5, -0.3], M.plasterWarm);
  S.box([-3.4, 3.5, -6.2], [4.4, 3.7, -0.3], M.ceiling);
  S.box([-3.0, 3.44, -5.8], [4.0, 3.48, -5.4], M.warmBright);
  S.box([-1.6, 0.03, -3.8], [1.8, 0.75, -2.8], M.oak);
  pendant(S, M, 0.1, 3.5, -3.3, { drop: 1.3, r: 0.16 });
  S.box([-3.3, 0.03, -5.95], [-1.2, 2.6, -5.5], M.walnutV);
  S.cyl([0.9, 0.75, -3.3], 0.09, 0.3, M.ceramic);
  // garden in front, mirrored in the panes
  tree(S, M, 5.5, 7, 6.5, 3, 0, 'olive');
  tree(S, M, -7, 10, 8, 9, 0, 'olive');
  S.box([-9, 0, 0], [9, 0.12, 1.2], M.travertine);
}
