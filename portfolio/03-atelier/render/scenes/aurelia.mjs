import { cypress, glazing, ground, olive, palette, pool, setSky, shrub, wall } from '../kit.mjs';

/** VILLA AURELIA — clay-washed walls, a timber pergola striping the terrace, pool and cypress under a hard southern sun. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'noon', [0.42, 0.72, 0.46]);
  S.cam = { pos: [-9.5, 1.5, 15.5], target: [0.5, 2.3, -1], fov: 40 };
  S.exposure = 0.3;
  S.grade = { warmth: 0.03, contrast: 1.14, saturation: 1.08, vignette: 0.16 };

  const POOL = [-13, 5.2, -1.5, 9.8];
  ground(S, M.terracotta, POOL);
  pool(S, M, POOL, { level: -0.05 });
  S.box([-13.4, 0, 4.8], [-1.1, 0.06, 10.2], M.limestone); // coping (pool cut sits inside)
  S.box([-13, -0.2, 5.2], [-1.5, 0.07, 9.8], M.water);

  // main house: two clay-plaster blocks
  S.box([-9, 0, -11], [3.5, 6.6, -3.2], M.plasterClay);
  wall(S, M.plasterClay, { at: -2.8, t: 0.4, a0: -9, a1: 3.5, y0: 0, y1: 6.6, openings: [[-7.4, 0, -5.4, 2.7], [-4.2, 0, -2.2, 2.7], [-1.0, 0, 1.0, 2.7], [-7.0, 3.9, -5.8, 5.6], [-3.8, 3.9, -2.6, 5.6], [-0.6, 3.9, 0.6, 5.6]] });
  for (const x of [-7.4, -4.2, -1.0]) {
    S.box([x, 0, -3.25], [x + 2, 2.7, -3.21], M.charcoal);
    glazing(S, M, { a0: x, a1: x + 2, y0: 0, y1: 2.7, at: -3.05, bays: 2, frame: 0.04 });
  }
  for (const x of [-7.0, -3.8, -0.6]) {
    S.box([x, 3.9, -3.25], [x + 1.2, 5.6, -3.21], M.charcoal);
    S.box([x - 0.05, 3.9, -2.86], [x + 0.55, 5.6, -2.82], M.oliveVelvet); // one shutter leaf, folded open
  }
  // lower wing with a roof terrace
  S.box([3.5, 0, -11], [12, 3.5, -1.2], M.plasterWarm);
  S.box([3.5, 3.5, -11], [12, 4.3, -10.6], M.plasterWarm);
  S.box([11.6, 3.5, -11], [12, 4.3, -1.2], M.plasterWarm);
  wall(S, M.plasterWarm, { at: -0.8, t: 0.4, a0: 3.5, a1: 12, y0: 0, y1: 3.5, openings: [[5.0, 0, 10.5, 2.9]] });
  S.box([5.0, 0, -1.25], [10.5, 2.9, -1.21], M.charcoal);
  glazing(S, M, { a0: 5.0, a1: 10.5, y0: 0, y1: 2.9, at: -1.0, bays: 3, frame: 0.04 });

  // pergola: oak posts and closely spaced rafters
  for (const x of [-9, -3, 3.2]) for (const z of [-2.6, 3.4]) S.box([x - 0.09, 0, z - 0.09], [x + 0.09, 3.0, z + 0.09], M.oak);
  S.box([-9.2, 3.0, -2.72], [3.4, 3.2, -2.5], M.oak);
  S.box([-9.2, 3.0, 3.3], [3.4, 3.2, 3.52], M.oak);
  for (let i = 0; i < 32; i++) S.box([-9.1 + i * 0.4, 3.2, -3.0], [-9.02 + i * 0.4, 3.36, 3.9], M.oak);

  // dining table under the pergola, stone bench by the pool
  S.box([-6.8, 0.72, -0.4], [-3.4, 0.8, 0.8], M.travertine);
  S.box([-6.5, 0, -0.1], [-6.3, 0.72, 0.5], M.travertine);
  S.box([-3.9, 0, -0.1], [-3.7, 0.72, 0.5], M.travertine);
  for (let i = 0; i < 4; i++) {
    S.box([-6.5 + i * 0.85, 0, -1.25], [-6.0 + i * 0.85, 0.45, -0.8], M.oak);
    S.box([-6.5 + i * 0.85, 0, 1.2], [-6.0 + i * 0.85, 0.45, 1.65], M.oak);
  }
  S.box([0.4, 0, 6.0], [3.0, 0.42, 6.7], M.travertine);
  // terracotta pots
  for (const [x, z, r] of [[4.4, 0.4, 0.42], [11.0, 0.5, 0.5], [-10.2, 3.9, 0.38]]) {
    S.cyl([x, 0, z], r, r * 1.5, M.terracotta);
    shrub(S, M, x, z, r * 1.5, r * 1.3, 'olive');
  }

  cypress(S, M, 14.5, -4, 11);
  cypress(S, M, 16.4, -6.5, 9.5);
  cypress(S, M, 18.5, -3.5, 10.5);
  cypress(S, M, -13.5, -9, 12);
  olive(S, M, -15.5, 1.5, 5.5, 7);
  olive(S, M, 8.5, 6.5, 4.6, 11);
  S.box([-40, 0, -22], [40, 2.2, -21.4], M.plasterWarm);
  for (let i = 0; i < 12; i++) shrub(S, M, -33 + i * 6, -20.6, 2.2, 0.8, 'foliage');
}
