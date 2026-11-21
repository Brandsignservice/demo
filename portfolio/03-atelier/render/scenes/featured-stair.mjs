import { palette, setSky } from '../kit.mjs';

/** FEATURED — the stair: oak treads cantilevered from a plaster wall, washed by a roof slot. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'noon', [0.1, 0.97, -0.2], { sunColor: [7, 6.3, 5.2], sunSize: 0.012 });
  S.cam = { pos: [2.2, 1.35, 7.2], target: [-1.9, 2.35, 0], fov: 44 };
  S.exposure = 0.62;
  S.grade = { warmth: 0.03, contrast: 1.12, saturation: 0.98, vignette: 0.22 };

  // stair hall: 5 × 9 m, 7 m high
  S.box([-3, -0.3, -4.5], [4.5, 0, 8], M.travertineFloor);
  S.box([-3.3, 0, -4.5], [-3, 7.2, 8], M.plasterWhite); // the wall the treads grow from
  S.box([-3, 0, -4.8], [4.5, 7.2, -4.5], M.plasterWhite);
  S.box([4.5, 0, -4.8], [4.8, 7.2, 8], M.plasterWhite);
  S.box([-3.3, 0, 8], [4.8, 7.2, 8.3], M.plasterWhite);
  // ceiling with a slot of sky against the stair wall
  S.box([-2.25, 7.0, -4.5], [4.5, 7.3, 8], M.ceiling);
  S.box([-3.3, 7.0, -4.8], [-2.25, 7.3, -3.6], M.ceiling);
  S.box([-3.3, 7.0, 3.4], [-2.25, 7.3, 8.3], M.ceiling);

  // 16 cantilevered oak treads climbing toward the back
  for (let i = 0; i < 16; i++) {
    S.box([-3, 0.19 + i * 0.19, 3.2 - i * 0.3], [-1.75, 0.25 + i * 0.19, 3.48 - i * 0.3], M.oak);
  }
  // landing + upper floor edge
  S.box([-3, 3.1, -4.5], [-1.75, 3.3, -1.6], M.oak);
  S.box([-1.75, 3.1, -4.5], [4.5, 3.3, -2.9], M.plasterWhite);
  // a slender bronze handrail
  for (let i = 0; i < 16; i += 3) S.cyl([-1.82, 0.25 + i * 0.19, 3.34 - i * 0.3], 0.008, 0.9, M.bronze);
  // console, vessel and a bench to anchor the foreground
  S.box([1.6, 0, -4.4], [4.2, 0.85, -3.9], M.walnut);
  S.cyl([2.3, 0.85, -4.15], 0.14, 0.42, M.ceramic);
  S.ell([3.4, 1.0, -4.15], [0.2, 0.15, 0.2], M.ceramic);
  S.box([0.6, 0, 1.2], [3.2, 0.42, 1.8], M.travertine);
  // side window (out of frame) for soft fill
  S.box([4.48, 0.6, 3.5], [4.52, 3.0, 6.8], M.daylight);
}
