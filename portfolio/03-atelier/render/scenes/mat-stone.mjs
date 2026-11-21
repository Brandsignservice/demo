import { palette, setSky } from '../kit.mjs';

/** MATERIAL — stone: coursed travertine raked by low sun, a floating step, a bronze spout. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'golden', [-0.86, 0.3, 0.42], { sunColor: [7, 4.9, 3.0], sunSize: 0.012 });
  S.cam = { pos: [2.2, 1.1, 4.6], target: [-0.3, 1.2, 0], fov: 40 };
  S.exposure = 0.3;
  S.grade = { warmth: 0.03, contrast: 1.16, saturation: 1.02, vignette: 0.22 };
  S.box([-8, -0.3, -2], [8, 0, 8], M.limestone);
  S.box([-8, 0, -0.5], [8, 5, 0], M.travertine);
  // a projecting course and a floating bench that throw long shadows
  S.box([-8, 1.78, 0], [8, 1.84, 0.1], M.travertine);
  S.box([-2.6, 0.32, 0], [0.8, 0.46, 0.62], M.travertine);
  S.box([-2.0, 0, 0], [-1.7, 0.32, 0.4], M.travertine);
  S.box([-0.1, 0, 0], [0.2, 0.32, 0.4], M.travertine);
  // water trough with a bronze spout
  S.box([1.5, 0, 0], [3.4, 0.5, 0.9], M.travertine);
  S.box([1.62, 0.3, 0.1], [3.28, 0.46, 0.78], M.water);
  S.box([2.4, 0.95, 0], [2.5, 1.0, 0.32], M.bronze);
  // a fin wall off-frame to break the light
  S.box([-5.2, 0, 0], [-5.0, 5, 1.6], M.travertine);
  S.cyl([-0.4, 0.46, 0.3], 0.11, 0.3, M.ceramic);
}
