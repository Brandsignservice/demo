import { cypress, glazing, ground, lounge, olive, palette, pendant, pool, setSky, shrub, sofa, wall } from '../kit.mjs';

/**
 * HERO — the signature residence at golden hour.
 * A long travertine plinth, a board-formed concrete wing, a glass pavilion under
 * a floating roof and a stone volume cantilevered above; all doubled in a still pool.
 */
export default function (S) {
  const M = palette(S);
  setSky(S, 'golden', [-0.62, 0.3, 0.52], { zenith: [0.2, 0.36, 0.78], horizon: [2.1, 1.3, 0.72], glowAmt: 1.5, glowPow: 6 });
  S.cam = { pos: [-4.2, 1.25, 17.5], target: [1.2, 2.9, -3], fov: 37 };
  S.exposure = 0.3;
  S.grade = { warmth: 0.035, contrast: 1.14, saturation: 1.02, vignette: 0.22 };

  // site
  const POOL = [-11.5, 3.2, 6.5, 9.4];
  ground(S, M.limestone, POOL);
  pool(S, M, POOL, { level: -0.06, depth: 1.3 });
  S.box([-60, 0, -40], [60, 1.4, -39], M.plasterWarm); // garden wall far behind

  // plinth and broad steps down to the water
  S.box([-12, 0, -10], [12.5, 0.45, 1.6], M.travertine);
  S.box([-12, 0, 1.6], [12.5, 0.3, 2.1], M.travertine);
  S.box([-12, 0, 2.1], [12.5, 0.15, 2.6], M.travertine);

  // left wing: board-formed concrete, one deep slot window
  S.box([-12, 0.45, -9.5], [-5.2, 4.05, -2.6], M.concreteWarm);
  S.box([-12, 0.45, -2.6], [-11.6, 4.05, -1.2], M.concreteWarm);
  S.box([-5.6, 0.45, -2.6], [-5.2, 4.05, -1.2], M.concreteWarm);
  S.box([-12, 3.7, -2.6], [-5.2, 4.05, -1.2], M.concreteWarm);
  wall(S, M.concreteWarm, { at: -1.2, t: 0.35, a0: -12, a1: -5.2, y0: 0.45, y1: 4.05, openings: [[-10.4, 1.35, -7.0, 2.75]] });
  S.box([-11.6, 0.45, -2.62], [-5.6, 3.7, -2.58], M.plasterWarm); // room behind the slot window
  S.box([-10.6, 3.62, -2.4], [-6.8, 3.66, -1.8], M.warmBright);
  S.box([-10.4, 1.35, -1.42], [-7.0, 2.75, -1.4], M.glass);

  // living pavilion: floor, back wall, ceiling
  S.box([-5.2, 0.45, -9.5], [9.6, 0.5, -1.6], M.oakFloorX);
  S.box([-5.2, 0.45, -9.6], [9.6, 3.7, -9.4], M.plasterWarm);
  S.box([9.4, 0.45, -9.5], [9.6, 3.7, -1.6], M.travertine);
  glazing(S, M, { a0: -5.2, a1: 9.4, y0: 0.5, y1: 3.7, at: -1.9, bays: 6, frame: 0.045 });
  // warm cove light along the back wall + two pendants
  S.box([-4.8, 3.55, -9.3], [9.2, 3.62, -9.0], M.warmBright);
  pendant(S, M, 0.8, 3.7, -5.2, { drop: 1.0, r: 0.16 });
  pendant(S, M, 1.9, 3.7, -5.2, { drop: 1.25, r: 0.12 });
  // furniture read as silhouettes through the glass
  sofa(S, M, 1.2, -4.2, { w: 3.2, yaw: Math.PI, base: 0.5 });
  S.box([0.2, 0.5, -3.1], [2.2, 0.82, -2.5], M.walnut);
  lounge(S, M, -2.6, -3.6, { yaw: 2.3, base: 0.5 });
  S.box([5.2, 0.5, -8.4], [8.6, 1.42, -7.5], M.marble); // kitchen island
  S.box([-4.6, 0.5, -9.35], [-1.2, 3.0, -8.9], M.walnutV); // shelving wall
  S.box([-4.3, 1.5, -8.92], [-1.5, 1.56, -8.88], M.warm);
  S.box([-4.3, 2.2, -8.92], [-1.5, 2.26, -8.88], M.warm);

  // floating roof with a deep overhang, on two slender columns
  S.box([-6.4, 3.7, -10], [11.6, 4.02, 2.2], M.concreteSmooth);
  S.box([-6.3, 3.69, -1.8], [11.5, 3.7, 2.1], M.ceiling);
  S.cyl([-5.9, 0.45, 1.7], 0.07, 3.25, M.steel);
  S.cyl([11.0, 0.45, 1.7], 0.07, 3.25, M.steel);

  // upper volume: travertine box, cantilevered toward the pool
  S.box([2.2, 4.02, -9], [11.6, 7.1, -1.4], M.travertine);
  S.box([2.2, 4.02, -1.4], [11.6, 4.5, 0.9], M.travertine);
  S.box([2.2, 6.6, -1.4], [11.6, 7.1, 0.9], M.travertine);
  S.box([2.2, 4.5, -1.4], [2.6, 6.6, 0.9], M.travertine);
  S.box([11.2, 4.5, -1.4], [11.6, 6.6, 0.9], M.travertine);
  wall(S, M.travertine, { at: 0.9, t: 0.35, a0: 2.6, a1: 11.2, y0: 4.5, y1: 6.6, openings: [[3.4, 4.75, 10.4, 6.3]] });
  S.box([2.6, 4.5, -1.42], [11.2, 6.6, -1.38], M.plasterWarm); // bedroom back wall
  S.box([2.6, 4.5, -1.4], [11.2, 4.54, 0.55], M.oakFloorX);
  S.box([3.6, 6.52, -1.2], [10.2, 6.56, -0.2], M.warmBright);
  S.box([4.2, 4.54, -1.3], [6.4, 5.0, -0.2], M.linen); // bed
  glazing(S, M, { a0: 3.4, a1: 10.4, y0: 4.75, y1: 6.3, at: 0.68, bays: 4, frame: 0.04 });

  // terrace loungers
  S.box([5.4, 0.45, 0.2], [7.3, 0.72, 0.9], M.linen);
  S.box([7.9, 0.45, 0.2], [9.8, 0.72, 0.9], M.linen);

  // planting
  olive(S, M, -9.4, 2.2, 5.2, 3, 0.15);
  S.box([-10.3, 0, 1.3], [-8.5, 0.5, 3.1], M.concreteSmooth);
  cypress(S, M, 14.5, -6, 9.5);
  cypress(S, M, 16.2, -8.5, 8);
  cypress(S, M, -15.5, -9, 10.5);
  cypress(S, M, -17.6, -7, 8.5);
  for (let i = 0; i < 9; i++) shrub(S, M, -28 + i * 7, -37.5, 1.6 + (i % 3) * 0.5, 0, 'olive');
  shrub(S, M, 12.6, 2.4, 0.7, 0, 'olive');
  shrub(S, M, 13.6, 1.6, 0.5, 0, 'olive');
}
