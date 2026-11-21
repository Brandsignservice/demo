import { palette, pendant, setSky, wall } from '../kit.mjs';

/** CONTACT — the threshold: an oak door ajar in a deep plaster reveal, lamp lit, evening. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'dusk', [0.4, 0.2, 0.9], { glowAmt: 0.9, horizon: [1.1, 0.7, 0.5], zenith: [0.2, 0.3, 0.55] });
  S.cam = { pos: [-1.6, 1.5, 9.5], target: [0.3, 2.3, 0], fov: 40 };
  S.exposure = 0.95;
  S.grade = { warmth: 0.03, contrast: 1.12, saturation: 1.02, vignette: 0.26 };
  S.box([-30, -0.3, -20], [30, 0, 30], M.limestone);
  // facade with a deep doorway
  wall(S, M.plasterWhite, { at: 0, t: 0.9, a0: -12, a1: 12, y0: 0, y1: 7, openings: [[-0.9, 0, 1.5, 3.1]] });
  S.box([-0.9, 0, -0.9], [1.5, 0.05, 0.6], M.travertine); // threshold
  // hall behind, warm
  S.box([-3, 0, -6], [4, 0.04, -0.9], M.oakFloor);
  S.box([-3, 0, -6.2], [4, 3.6, -6], M.plasterWarm);
  S.box([-3.2, 0, -6.2], [-3, 3.6, -0.9], M.plasterWarm);
  S.box([4, 0, -6.2], [4.2, 3.6, -0.9], M.plasterWarm);
  S.box([-3, 3.5, -6.2], [4, 3.7, -0.9], M.ceiling);
  S.box([-2.6, 3.44, -5.6], [3.6, 3.48, -5.2], M.warmBright);
  pendant(S, M, 0.3, 3.5, -3.2, { drop: 1.2, r: 0.17 });
  S.box([-0.6, 0.04, -5.9], [1.4, 0.8, -5.4], M.walnut);
  S.cyl([0.4, 0.8, -5.65], 0.12, 0.4, M.ceramic);
  // the door, pivoted open
  S.rbox([1.15, 1.55, -1.45], [0.06, 3.1, 1.3], 0.35, M.oakV);
  S.box([0.7, 1.0, -0.86], [0.74, 1.6, -0.82], M.brass);
  // a planted urn and a stone bench outside
  S.cyl([-2.6, 0, 0.9], 0.38, 0.7, M.terracotta);
  S.ell([-2.6, 1.25, 0.9], [0.6, 0.7, 0.6], M.olive);
  S.box([2.8, 0, 0.3], [5.6, 0.45, 0.95], M.travertine);
  // house number plate
  S.box([2.0, 1.5, 0], [2.25, 1.75, 0.02], M.brass);
}
