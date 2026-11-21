import { glazing, palette, pendant, rng, setSky } from '../kit.mjs';

/** STUDIO — the atelier itself: a long oak table of massing models under north light. */
export default function (S) {
  const M = palette(S);
  setSky(S, 'morning', [-0.75, 0.5, 0.42], { sunColor: [5.6, 4.9, 4.0], sunSize: 0.03 });
  S.cam = { pos: [3.9, 1.5, 6.6], target: [-0.9, 1.25, -1.5], fov: 50 };
  S.exposure = 1.15;
  S.grade = { warmth: 0.03, contrast: 1.1, saturation: 0.98, vignette: 0.2 };

  S.box([-6, -0.3, -6], [6, 0, 9], M.oakFloor);
  S.box([-6, 4.2, -6], [6, 4.5, 9], M.ceiling);
  S.box([-6, 0, -6.3], [6, 4.2, -6], M.plasterWhite);
  S.box([6, 0, -6.3], [6.3, 4.2, 9], M.plasterWhite);
  S.box([-6.3, 0, 9], [6.3, 4.2, 9.3], M.plasterWhite);
  // window wall on the left: tall steel glazing, low sill
  S.box([-6.3, 0, -6.3], [-6, 0.5, 9], M.plasterWhite);
  S.box([-6.3, 3.8, -6.3], [-6, 4.2, 9], M.plasterWhite);
  glazing(S, M, { a0: -6, a1: 9, y0: 0.5, y1: 3.8, at: -6.15, axis: 'z', bays: 9, frame: 0.05, transom: 2.7, mat: 'glassClear' });

  // the long table
  S.box([-2.6, 0.72, -3.6], [-0.2, 0.78, 3.4], M.oak);
  for (const z of [-3.2, 3.0]) {
    S.box([-2.4, 0, z], [-2.3, 0.72, z + 0.1], M.steel);
    S.box([-0.5, 0, z], [-0.4, 0.72, z + 0.1], M.steel);
  }
  // massing models, drawings, material samples
  const r = rng(7);
  for (let i = 0; i < 9; i++) {
    const x = -2.3 + r() * 1.6;
    const z = -3.2 + i * 0.72 + r() * 0.2;
    const w = 0.12 + r() * 0.22;
    const h = 0.06 + r() * 0.26;
    S.rbox([x, 0.78 + h / 2, z], [w, h, 0.12 + r() * 0.2], r() * 0.8, i % 4 === 0 ? M.oak : M.white);
    if (i % 3 === 0) S.rbox([x + 0.25, 0.785, z + 0.1], [0.42, 0.006, 0.3], r() * 0.5, M.paper);
  }
  S.box([-1.3, 0.78, 2.3], [-0.6, 0.83, 2.8], M.travertine);
  S.box([-1.25, 0.83, 2.35], [-0.9, 0.86, 2.7], M.marbleGreen);
  // stools
  for (let i = 0; i < 4; i++) {
    S.cyl([0.35, 0, -2.4 + i * 1.6], 0.17, 0.46, M.oak);
  }
  // shelving on the back wall with samples and books
  S.box([-5.2, 0, -5.95], [5.2, 3.3, -5.9], M.oakV);
  for (let k = 0; k < 5; k++) S.box([-5.2, 0.5 + k * 0.62, -5.95], [5.2, 0.54 + k * 0.62, -5.55], M.oak);
  for (let k = 0; k < 4; k++) {
    let x = -5.0;
    while (x < 4.9) {
      const w = 0.05 + r() * 0.3;
      const h = 0.2 + r() * 0.34;
      const pick = r();
      S.box([x, 0.54 + k * 0.62, -5.9], [x + w, 0.54 + k * 0.62 + h, -5.62], pick < 0.3 ? M.white : pick < 0.5 ? M.paper : pick < 0.65 ? M.charcoal : pick < 0.8 ? M.oliveVelvet : M.travertine);
      x += w + (r() < 0.25 ? 0.3 : 0.02);
    }
  }
  pendant(S, M, -1.4, 4.2, -1.6, { drop: 1.9, r: 0.1, shade: 'brass', glow: 'warm' });
  pendant(S, M, -1.4, 4.2, 1.4, { drop: 1.9, r: 0.1, shade: 'brass', glow: 'warm' });
  // drawing boards leaning on the right wall
  S.rbox([5.6, 0.9, 1.5], [0.05, 1.8, 1.3], 0.0, M.white);
  S.rbox([5.55, 0.75, 3.2], [0.05, 1.5, 1.0], 0.0, M.paper);
}
