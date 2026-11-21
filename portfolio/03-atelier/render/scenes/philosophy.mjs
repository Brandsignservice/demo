import { palette, setSky } from '../kit.mjs';

/** PHILOSOPHY — light study: a concrete room, a roof slot that washes one wall, a slit of sky, one bench. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'noon', [0.105, 0.985, 0.13], { sunColor: [9, 8.2, 7], sunSize: 0.008 });
  S.cam = { pos: [1.3, 1.5, 8.8], target: [-1.2, 2.5, 0], fov: 46 };
  S.exposure = 0.8;
  S.grade = { warmth: 0.025, contrast: 1.16, saturation: 0.9, vignette: 0.28 };

  const C = M.concrete;
  S.box([-5, -0.3, -4], [5, 0, 10], M.concreteSmooth);
  // end wall, split by a full-height slit of sky
  S.box([-5, 0, -4.4], [1.2, 6.4, -4], C);
  S.box([1.45, 0, -4.4], [5, 6.4, -4], C);
  S.box([-5.4, 0, -4.4], [-5, 6.4, 10], C); // the washed wall
  S.box([5, 0, -4.4], [5.4, 6.4, 10], C);
  // the room is open to a court behind the camera, which gives the soft fill
  // roof, held 0.55 m off the left wall to form the light slot
  S.box([-4.45, 6.2, -4.4], [5.4, 6.5, 10.4], C);
  // a stone bench and a single vessel
  S.box([-3.4, 0, -2.6], [0.2, 0.42, -1.9], M.travertine);
  S.cyl([-2.7, 0.42, -2.25], 0.16, 0.5, M.ceramic);
  // shallow plinth along the end wall
  S.box([-5, 0, -3.99], [5, 0.16, -3.1], M.concreteSmooth);
}
