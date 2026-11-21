import { ground, palette, setSky, wallCols } from '../kit.mjs';

/** THE MONOLITH — one mass of board-marked concrete, carved rather than assembled. Hard low sun, long shadows. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'golden', [0.74, 0.34, 0.42], { sunColor: [6.2, 4.6, 3.0], sunSize: 0.015, zenith: [0.2, 0.38, 0.8], horizon: [1.3, 1.0, 0.78], glowAmt: 0.5 });
  S.cam = { pos: [-15, 1.4, 36], target: [0.6, 6.4, 0], fov: 38 };
  S.exposure = 0.31;
  S.grade = { warmth: 0.02, contrast: 1.18, saturation: 0.95, vignette: 0.2 };
  ground(S, M.sand);

  // the mass: built as shells so that the voids are real
  const C = M.concrete;
  S.box([-8, 0, -12], [8, 12.5, -3], C); // core
  S.box([-8, 0, -3], [-6.6, 12.5, 2], C);
  S.box([6.6, 0, -3], [8, 12.5, 2], C);
  S.box([-8, 11.3, -3], [8, 12.5, 2], C);
  // front screen wall with three stacked voids and a tall entry slot
  wallCols(S, C, {
    at: 2, t: 0.9, a0: -6.6, a1: 6.6, y0: 0, y1: 11.3,
    cols: [
      [-5.2, -3.4, [[0, 5.4]]],
      [-1.6, 1.4, [[2.2, 5.2], [6.6, 9.9]]],
      [1.4, 2.6, [[6.6, 9.9]]],
      [2.6, 5.2, [[2.2, 5.2], [6.6, 9.9]]],
    ],
  });
  // floors seen through the voids
  S.box([-6.6, 5.6, -3], [6.6, 6.2, 1.1], C);
  S.box([-6.6, 1.5, -3], [6.6, 2.0, 1.1], C);
  S.box([-1.6, 9.82, -2.6], [5.2, 9.86, 0.4], M.warm);
  S.box([-5.1, 5.3, -2.4], [-3.5, 5.34, 0.2], M.warm);

  // cantilevered balcony slab piercing the facade
  S.box([-1.9, 6.2, 2], [5.5, 6.55, 4.6], C);
  // monumental stair rising along the left flank
  for (let i = 0; i < 12; i++) S.box([-12.6, 0, 2.6 - i * 0.42], [-8, 0.18 * (i + 1), 3.02 - i * 0.42], C);
  S.box([-12.9, 0, -3], [-12.6, 3.2, 3.2], C);
  // a detached blade wall and a low bench
  S.box([10.6, 0, -4], [11.2, 7.5, 6.5], C);
  S.box([1.5, 0, 8.4], [5.5, 0.45, 9.1], M.concreteSmooth);
  // a single dark reflecting basin
  S.box([-5.5, 0, 6], [0, 0.04, 9.5], M.darkStone);
}
