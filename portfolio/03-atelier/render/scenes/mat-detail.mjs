import { palette, setSky } from '../kit.mjs';

/** MATERIAL — detail: a brass-lined niche, a marble shelf, the junction of three finishes. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'morning', [0.7, 0.5, 0.5], { sunColor: [6.2, 5.3, 4.2], sunSize: 0.02 });
  S.cam = { pos: [1.5, 1.35, 3.7], target: [-0.2, 1.3, 0], fov: 40 };
  S.exposure = 0.56;
  S.grade = { warmth: 0.035, contrast: 1.12, saturation: 1.02, vignette: 0.22 };
  S.box([-6, -0.3, -2], [6, 0, 8], M.travertineFloor);
  S.box([-6, 3.4, -2], [6, 3.7, 8], M.ceiling);
  // wall: oak panelling left, plaster right, with a recessed brass niche between
  S.box([-6, 0, -0.6], [-1.2, 3.4, 0], M.oakV);
  S.box([0.9, 0, -0.6], [6, 3.4, 0], M.plasterWarm);
  S.box([-1.2, 0, -0.6], [0.9, 0.85, 0], M.plasterWarm);
  S.box([-1.2, 2.25, -0.6], [0.9, 3.4, 0], M.plasterWarm);
  S.box([-1.2, 0.85, -0.6], [0.9, 2.25, -0.52], M.brass);
  S.box([-1.2, 0.85, -0.52], [-1.17, 2.25, 0], M.brass);
  S.box([0.87, 0.85, -0.52], [0.9, 2.25, 0], M.brass);
  S.box([-1.2, 2.2, -0.52], [0.9, 2.25, -0.06], M.warmBright);
  S.box([-1.3, 0.8, -0.56], [1.0, 0.86, 0.14], M.marble);
  // objects in the niche
  S.cyl([-0.55, 0.86, -0.28], 0.1, 0.36, M.ceramic);
  S.ell([-0.55, 1.3, -0.28], [0.13, 0.1, 0.13], M.ceramic);
  S.box([0.05, 0.86, -0.42], [0.5, 0.92, -0.12], M.paper);
  S.box([0.08, 0.92, -0.4], [0.47, 0.97, -0.14], M.charcoal);
  S.ell([0.28, 1.03, -0.27], [0.08, 0.06, 0.08], M.brass);
  // daylight from a window out of frame, right
  S.box([5.98, 0.4, 0.8], [6.02, 3.0, 5], M.daylight);
  S.box([2.6, 0, -0.02], [2.64, 3.4, 0.02], M.brass);
}
