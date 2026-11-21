import { palette, setSky } from '../kit.mjs';

/** MATERIAL — concrete: board-marked walls meeting at a corner, a stair cut between them. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'noon', [-0.52, 0.62, 0.58], { sunColor: [7, 6.4, 5.4], sunSize: 0.012 });
  S.cam = { pos: [-3.4, 1.4, 7.6], target: [0.6, 2.6, 0], fov: 42 };
  S.exposure = 0.3;
  S.grade = { warmth: 0.015, contrast: 1.18, saturation: 0.9, vignette: 0.22 };
  const C = M.concrete;
  S.box([-12, -0.3, -8], [12, 0, 12], M.concreteSmooth);
  S.box([-12, 0, -3], [1.2, 7, -2.4], C);
  S.box([2.9, 0, -8], [3.5, 7, 6], C);
  // stair rising in the gap between the two walls
  for (let i = 0; i < 14; i++) S.box([1.2, 0, 1.6 - i * 0.32], [2.9, 0.17 * (i + 1), 1.92 - i * 0.32], C);
  // a cantilevered canopy slab and its shadow
  S.box([-6.5, 3.2, -2.4], [1.2, 3.5, 0.4], C);
  // recessed bench niche
  S.box([-5.8, 0, -2.4], [-2.4, 0.45, -1.7], M.concreteSmooth);
  S.box([-1.2, 0.0, -2.4], [-1.0, 2.3, -2.3], M.bronze);
}
