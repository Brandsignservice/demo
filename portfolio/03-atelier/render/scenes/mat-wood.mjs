import { fins, palette, setSky } from '../kit.mjs';

/** MATERIAL — wood: an oak screen combing the afternoon into lines across floor and wall. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'morning', [-0.72, 0.42, 0.55], { sunColor: [7.5, 6.2, 4.6], sunSize: 0.01 });
  S.cam = { pos: [2.6, 1.3, 5.2], target: [0.1, 1.3, 0], fov: 42 };
  S.exposure = 0.66;
  S.grade = { warmth: 0.035, contrast: 1.14, saturation: 1.04, vignette: 0.22 };
  S.box([-8, -0.3, -4], [8, 0, 8], M.oakFloor);
  S.box([-8, 0, -3.3], [8, 4, -3], M.plasterWarm);
  S.box([-8, 3.6, -3.3], [8, 3.9, 8], M.ceiling);
  // the screen, standing between sun and room
  fins(S, M.oakV, { a0: -2.2, a1: 6, y0: 0, y1: 3.6, at: -3.2, axis: 'z', pitch: 0.14, width: 0.045, depth: 0.16 });
  S.box([-3.3, 3.5, -3.2], [-3.1, 3.6, 6], M.oak);
  S.box([-3.3, 0, -3.2], [-3.1, 0.05, 6], M.oak);
  // open air beyond the screen
  // an oak bench with a linen cushion, and a vessel
  S.box([-1.6, 0.36, -2.4], [1.4, 0.44, -1.7], M.oak);
  S.box([-1.4, 0, -2.3], [-1.3, 0.36, -1.8], M.oak);
  S.box([1.1, 0, -2.3], [1.2, 0.36, -1.8], M.oak);
  S.box([-1.3, 0.44, -2.35], [0.2, 0.54, -1.75], M.linen);
  S.cyl([0.9, 0.44, -2.05], 0.1, 0.34, M.ceramic);
}
