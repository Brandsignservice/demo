import * as THREE from 'three';
import { FLOOR, WHEEL, XF, XR, canopy, flankTop, flankZ, halfWidth, mix, topHeight } from './shape';

/**
 * Skins the analytic body description into a single smooth shell:
 * left flank → over the top → right flank, station by station from tail to nose.
 * Wheel arches are cut by snapping nearby vertices onto the arch circle.
 *
 * Per-vertex `aData` feeds the paint shader:
 *   x = canopy height above the deck   y = flank coordinate (0 shoulder → 1 floor, −1 on top)
 *   z = lateral coordinate |t| on top  w = body half-width at this station
 */
export function buildBody() {
  const NX = 300;
  const NS = 28;
  const NT = 112;
  const M = NS + NT + NS + 1;

  const positions = new Float32Array((NX + 1) * M * 3);
  const data = new Float32Array((NX + 1) * M * 4);
  const state = new Uint8Array((NX + 1) * M); // 0 outside arch, 1 snapped to arch, 2 inside arch

  const arches = [
    { x: WHEEL.front.x, y: WHEEL.front.r, r: WHEEL.front.r + WHEEL.archGap },
    { x: WHEEL.rear.x, y: WHEEL.rear.r, r: WHEEL.rear.r + WHEEL.archGap },
  ];
  const BAND = 0.042;

  for (let i = 0; i <= NX; i++) {
    const u = i / NX;
    const x = mix(XR, XF, mix(u, 0.5 - 0.5 * Math.cos(Math.PI * u), 0.62));
    const w = halfWidth(x);
    const top = flankTop(x);

    for (let j = 0; j < M; j++) {
      const k = (i * M + j) * 3;
      const d = (i * M + j) * 4;
      let px = x;
      let py: number;
      let pz: number;

      if (j < NS || j > NS + NT) {
        // flank
        const sign = j < NS ? -1 : 1;
        const s = j < NS ? 1 - j / NS : (j - NS - NT) / NS;
        py = mix(top, FLOOR, s);
        let st = 0;
        for (const a of arches) {
          const dx = px - a.x;
          const dy = py - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < a.r - BAND) st = 2;
          else if (dist < a.r) {
            st = 1;
            px = a.x + (dx / dist) * a.r;
            py = a.y + (dy / dist) * a.r;
          }
        }
        state[i * M + j] = st;
        pz = sign * flankZ(px, py);
        const topHere = flankTop(px);
        data[d] = 0;
        data[d + 1] = Math.min(1, Math.max(0, (topHere - py) / (topHere - FLOOR)));
        data[d + 2] = 1;
        data[d + 3] = halfWidth(px);
      } else {
        // upper surface
        const q = (j - NS) / NT;
        const t = mix(q * 2 - 1, Math.sin(Math.PI * (q - 0.5)), 0.6);
        pz = t * w;
        py = topHeight(x, t);
        data[d] = canopy(x, pz);
        data[d + 1] = -1;
        data[d + 2] = Math.abs(t);
        data[d + 3] = w;
      }
      positions[k] = px;
      positions[k + 1] = py;
      positions[k + 2] = pz;
    }
  }

  const indices: number[] = [];
  const keep = (a: number, b: number, c: number) => {
    const sa = state[a];
    const sb = state[b];
    const sc = state[c];
    if (sa === 2 || sb === 2 || sc === 2) return false;
    return !(sa === 1 && sb === 1 && sc === 1);
  };
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < M - 1; j++) {
      const a = i * M + j;
      const b = a + 1;
      const c = a + M;
      const d = c + 1;
      if (keep(a, c, b)) indices.push(a, c, b);
      if (keep(b, c, d)) indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aData', new THREE.BufferAttribute(data, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // make sure the shell faces outward (roof normal must point up)
  const normal = geometry.getAttribute('normal');
  const roof = Math.round(NX * 0.5) * M + NS + Math.round(NT / 2);
  if (normal.getY(roof) < 0) {
    const idx = geometry.getIndex()!;
    const arr = idx.array;
    for (let i = 0; i < arr.length; i += 3) {
      const t = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = t;
    }
    idx.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return geometry;
}
