import { fins, glazing, ground, palette, setSky, shrub, tree } from '../kit.mjs';

/** CASA VERDE — a cedar pavilion under a planted roof, stepping down through its own garden. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'morning', [0.5, 0.42, 0.62]);
  S.cam = { pos: [10.5, 1.6, 17], target: [-0.5, 2.2, -1], fov: 40 };
  S.exposure = 0.34;
  S.grade = { warmth: 0.02, contrast: 1.12, saturation: 0.82, vignette: 0.2 };
  ground(S, M.grassDry);

  // stone base and terrace
  S.box([-11, 0, -9], [8, 0.5, 2.6], M.limestone);
  S.box([-11, 0, 2.6], [8, 0.34, 3.1], M.limestone);
  S.box([-11, 0, 3.1], [8, 0.17, 3.6], M.limestone);

  // pavilion: glass core wrapped in cedar fins
  S.box([-10, 0.5, -8.4], [7, 0.55, -1], M.oakFloorX);
  S.box([-10, 0.5, -8.6], [7, 3.7, -8.4], M.cedar);
  S.box([-10.2, 0.5, -8.6], [-10, 3.7, -1], M.cedar);
  glazing(S, M, { a0: -10, a1: 7, y0: 0.55, y1: 3.7, at: -1.2, bays: 7, frame: 0.045 });
  fins(S, M.cedar, { a0: -10, a1: -4.2, y0: 0.5, y1: 3.7, at: -0.8, pitch: 0.22, width: 0.05, depth: 0.2 });
  fins(S, M.cedar, { a0: 2.6, a1: 7, y0: 0.5, y1: 3.7, at: -0.8, pitch: 0.22, width: 0.05, depth: 0.2 });
  S.box([-9.4, 3.62, -7.8], [6.4, 3.66, -7.2], M.warmBright);
  S.box([-3.2, 0.55, -5.4], [0.6, 1.0, -4.4], M.linen);
  S.box([-3.2, 1.0, -5.4], [0.6, 1.5, -5.15], M.linen);
  S.box([2.0, 0.55, -7.6], [5.4, 1.45, -6.8], M.oak);

  // planted roof: deep fascia, meadow on top, overhang to the south
  S.box([-11.2, 3.7, -9.4], [8.2, 4.15, 0.9], M.cedar);
  S.box([-11.0, 4.15, -9.2], [8.0, 4.3, 0.7], M.grassDry);
  let k = 3;
  const r = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) shrub(S, M, -10.6 + r() * 18.2, -8.8 + r() * 9.2, 0.22 + r() * 0.3, 4.2, i % 3 ? 'olive' : 'foliage');

  // upper study box in pale plaster
  S.box([-8.5, 4.15, -8.8], [-2.5, 6.9, -3.6], M.plasterWhite);
  S.box([-7.6, 4.9, -3.62], [-3.4, 6.3, -3.58], M.black);
  glazing(S, M, { a0: -7.6, a1: -3.4, y0: 4.9, y1: 6.3, at: -3.56, bays: 3, frame: 0.04 });

  // planters stepping into the lawn
  for (const [x0, x1, z, h] of [[-11, -5, 4.4, 0.6], [-3.5, 2.5, 5.4, 0.45], [4.2, 8, 4.6, 0.6]]) {
    S.box([x0, 0, z], [x1, h, z + 1.5], M.concreteSmooth);
    for (let i = 0; i < 9; i++) shrub(S, M, x0 + 0.5 + r() * (x1 - x0 - 1), z + 0.35 + r() * 0.8, 0.35 + r() * 0.35, h - 0.1, i % 2 ? 'olive' : 'foliage');
  }
  // stepping stones
  for (let i = 0; i < 6; i++) S.box([-0.2 + i * 0.15, 0, 7.2 + i * 1.4], [1.4 + i * 0.15, 0.05, 8.1 + i * 1.4], M.limestone);

  tree(S, M, -15, -6, 12, 4);
  tree(S, M, -18.5, 1.5, 9.5, 8);
  tree(S, M, 13.5, -7.5, 11, 13);
  tree(S, M, 17, -2, 8.5, 21);
  tree(S, M, 3, -15, 13, 17);
  tree(S, M, -6, -16, 12, 23);
  tree(S, M, 11.5, 6.5, 5, 31, 0, 'olive');
}
