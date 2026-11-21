import * as THREE from 'three';
import { drawBezelScale, drawCaseBack, drawDial, drawSensor } from './face';
import { FINISHES, type Finish, type FinishId } from './finishes';

/**
 * NEXORA Series One — a fully procedural watch model.
 * Units: 1.0 = case radius (22 mm). The dial faces +Z, 12 o'clock is +Y,
 * the crown sits at +X.
 */

export type AnchorId = 'display' | 'crown' | 'sensor' | 'lug' | 'band' | 'bezel';

export interface WatchAnchor {
  position: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface Watch {
  group: THREE.Group;
  anchors: Record<AnchorId, WatchAnchor>;
  setFinish: (id: FinishId) => void;
  blendFinish: (from: FinishId, to: FinishId, t: number) => void;
  setTime: (date: Date) => void;
  setSeconds: (seconds: number) => void;
  setScreenPower: (v: number) => void;
  dispose: () => void;
}

const ORANGE = 0xff4f12;

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function lathe(points: Array<[number, number]>, segments = 128) {
  const g = new THREE.LatheGeometry(
    points.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  );
  g.rotateX(Math.PI / 2); // lathe axis (Y) -> watch axis (Z)
  return g;
}

/** Mirror a geometry across the XZ plane (y -> -y) while keeping faces outward. */
function mirrorY(source: THREE.BufferGeometry) {
  const g = source.clone();
  g.scale(1, -1, 1);
  const index = g.getIndex();
  if (index) {
    const a = index.array;
    for (let i = 0; i < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
    index.needsUpdate = true;
  } else {
    const pos = g.getAttribute('position');
    const tmp = new THREE.Vector3();
    const tmp2 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      tmp.fromBufferAttribute(pos, i + 1);
      tmp2.fromBufferAttribute(pos, i + 2);
      pos.setXYZ(i + 1, tmp2.x, tmp2.y, tmp2.z);
      pos.setXYZ(i + 2, tmp.x, tmp.y, tmp.z);
    }
    const uv = g.getAttribute('uv');
    if (uv) {
      for (let i = 0; i < uv.count; i += 3) {
        const ux = uv.getX(i + 1);
        const uy = uv.getY(i + 1);
        uv.setXY(i + 1, uv.getX(i + 2), uv.getY(i + 2));
        uv.setXY(i + 2, ux, uy);
      }
    }
  }
  g.computeVertexNormals();
  return g;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function canvasTexture(w: number, h: number, draw: (c: HTMLCanvasElement) => void, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas);
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ------------------------------------------------------------------ */
/* strap                                                               */
/* ------------------------------------------------------------------ */

interface StrapOptions {
  length: number;
  /** total sweep of the curl, radians */
  turn: number;
  widthStart: number;
  widthEnd: number;
  thickStart: number;
  thickEnd: number;
  ribFrom: number;
  ribTo: number;
  roundTip: boolean;
}

interface Frame {
  s: number;
  y: number;
  z: number;
  ty: number;
  tz: number;
  ny: number;
  nz: number;
  thick: number;
  width: number;
}

function buildStrap(o: StrapOptions) {
  const ds = 0.0065;
  const count = Math.ceil(o.length / ds);
  const frames: Frame[] = [];
  let y = 0.9;
  let z = -0.075;
  const heading = (s: number) =>
    0.42 + o.turn * Math.pow(s / o.length, 1.25);

  for (let i = 0; i <= count; i++) {
    const s = (i / count) * o.length;
    const th = heading(s);
    const ty = Math.cos(th);
    const tz = -Math.sin(th);
    if (i > 0) {
      const step = o.length / count;
      y += ty * step;
      z += tz * step;
    }
    const k = s / o.length;
    let width = THREE.MathUtils.lerp(o.widthStart, o.widthEnd, smoothstep(0.05, 0.8, k));
    const thick = THREE.MathUtils.lerp(o.thickStart, o.thickEnd, smoothstep(0.02, 0.5, k));
    if (o.roundTip) {
      const rt = o.widthEnd * 0.5;
      const d = s - (o.length - rt);
      if (d > 0) width = Math.max(thick + 0.012, o.widthEnd * Math.sqrt(Math.max(0, 1 - (d / rt) ** 2)));
    }
    frames.push({ s, y, z, ty, tz, ny: Math.sin(th), nz: Math.cos(th), thick, width });
  }

  const TOP = 13;
  const BOTTOM = 7;
  const SIDE = 5;
  const M = TOP + BOTTOM + SIDE * 2;
  const positions: number[] = [];
  const indices: number[] = [];
  const period = 0.074;

  for (const f of frames) {
    const hw = f.width / 2;
    const r = f.thick / 2;
    const flat = Math.max(0.001, hw - r);
    const ribFade = smoothstep(o.ribFrom, o.ribFrom + 0.18, f.s) * (1 - smoothstep(o.ribTo - 0.18, o.ribTo, f.s));
    const wave = Math.pow(0.5 + 0.5 * Math.cos((f.s / period) * Math.PI * 2), 2.2);
    const rib = 0.0125 * ribFade * wave;
    const push = (x: number, n: number) => positions.push(x, f.y + f.ny * n, f.z + f.nz * n);

    for (let i = 0; i < TOP; i++) {
      const x = THREE.MathUtils.lerp(flat, -flat, i / (TOP - 1));
      const window = 1 - smoothstep(flat - 0.14, flat - 0.03, Math.abs(x));
      push(x, r + rib * window);
    }
    for (let i = 1; i <= SIDE; i++) {
      const a = Math.PI / 2 + (i / (SIDE + 1)) * Math.PI;
      push(-flat + Math.cos(a) * r, Math.sin(a) * r);
    }
    for (let i = 0; i < BOTTOM; i++) {
      push(THREE.MathUtils.lerp(-flat, flat, i / (BOTTOM - 1)), -r);
    }
    for (let i = 1; i <= SIDE; i++) {
      const a = -Math.PI / 2 + (i / (SIDE + 1)) * Math.PI;
      push(flat + Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  for (let i = 0; i < frames.length - 1; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j;
      const b = i * M + ((j + 1) % M);
      const c = (i + 1) * M + j;
      const d = (i + 1) * M + ((j + 1) % M);
      indices.push(a, b, c, b, d, c);
    }
  }
  // end cap
  const last = frames[frames.length - 1];
  const centre = positions.length / 3;
  positions.push(0, last.y, last.z);
  const base = (frames.length - 1) * M;
  for (let j = 0; j < M; j++) indices.push(base + j, base + ((j + 1) % M), centre);

  // Make sure faces point outward regardless of the ring ordering.
  {
    const p = (i: number) => new THREE.Vector3(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    const A = p(indices[0]);
    const B = p(indices[1]);
    const C = p(indices[2]);
    const n = B.clone().sub(A).cross(C.clone().sub(A));
    const outward = A.clone().add(B).add(C).multiplyScalar(1 / 3).sub(new THREE.Vector3(0, frames[0].y, frames[0].z));
    if (n.dot(outward) < 0) {
      for (let i = 0; i < indices.length; i += 3) {
        const t = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = t;
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return { geometry, frames };
}

function frameAt(frames: Frame[], s: number) {
  const i = Math.min(frames.length - 1, Math.max(0, Math.round((s / frames[frames.length - 1].s) * (frames.length - 1))));
  return frames[i];
}

/* ------------------------------------------------------------------ */
/* watch                                                               */
/* ------------------------------------------------------------------ */

export function createWatch(initial: FinishId = 'ember', options: { dialSize?: number } = {}): Watch {
  const group = new THREE.Group();
  let caseBackMat: THREE.MeshPhysicalMaterial | null = null;
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  /* materials */
  const caseMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xa9a7a2, metalness: 1, roughness: 0.36, envMapIntensity: 1.15 }),
  );
  const bezelMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xc4c2be, metalness: 1, roughness: 0.16, envMapIntensity: 1.3 }),
  );
  const buckleMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xb4b2ad, metalness: 1, roughness: 0.28, envMapIntensity: 1.2 }),
  );
  const strapMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf24a0c,
      metalness: 0,
      roughness: 0.62,
      sheen: 0.5,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xff9a5c),
      envMapIntensity: 0.5,
    }),
  );
  const accentMat = track(
    new THREE.MeshPhysicalMaterial({ color: ORANGE, metalness: 1, roughness: 0.3, envMapIntensity: 1.3 }),
  );
  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x050506, metalness: 0.2, roughness: 0.6 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0x6f7176, metalness: 1, roughness: 0.3 }));

  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) => {
    track(geometry);
    const m = new THREE.Mesh(geometry, material);
    parent.add(m);
    return m;
  };

  /* case body */
  mesh(
    lathe([
      [0.0, -0.3],
      [0.86, -0.3],
      [0.9, -0.295],
      [0.955, -0.262],
      [1.0, -0.19],
      [1.03, -0.09],
      [1.04, 0.0],
      [1.036, 0.08],
      [1.012, 0.142],
      [0.995, 0.158],
      [0.985, 0.165],
      [0.9, 0.168],
      [0.0, 0.168],
    ]),
    caseMat,
  );

  /* polished bezel */
  mesh(
    lathe([
      [0.992, 0.156],
      [1.004, 0.176],
      [1.004, 0.2],
      [0.992, 0.226],
      [0.972, 0.24],
      [0.957, 0.2445],
    ]),
    bezelMat,
  );
  mesh(
    lathe([
      [0.846, 0.2675],
      [0.838, 0.27],
      [0.83, 0.266],
      [0.827, 0.25],
      [0.827, 0.2],
    ]),
    bezelMat,
  );

  /* ceramic insert with minute scale */
  const scaleTex = track(canvasTexture(4096, 128, drawBezelScale));
  scaleTex.wrapS = THREE.RepeatWrapping;
  const insertMat = track(
    new THREE.MeshPhysicalMaterial({
      map: scaleTex,
      metalness: 0,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.1,
    }),
  );
  mesh(
    lathe(
      [
        [0.957, 0.2445],
        [0.846, 0.2675],
      ],
      160,
    ),
    insertMat,
  );

  /* display */
  const dialSize = options.dialSize ?? 1024;
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = dialCanvas.height = dialSize;
  const dialTex = track(new THREE.CanvasTexture(dialCanvas));
  dialTex.colorSpace = THREE.SRGBColorSpace;
  dialTex.anisotropy = 8;
  const screenMat = track(new THREE.MeshBasicMaterial({ map: dialTex, toneMapped: false }));
  const screen = mesh(new THREE.CircleGeometry(0.828, 96), screenMat);
  screen.position.z = 0.236;

  /* sweeping seconds marker */
  const secondsPivot = new THREE.Object3D();
  secondsPivot.position.z = 0.2372;
  group.add(secondsPivot);
  const secondsMat = track(new THREE.MeshBasicMaterial({ color: 0xff5a1f, toneMapped: false }));
  const dot = mesh(new THREE.CircleGeometry(0.014, 20), secondsMat, secondsPivot);
  dot.position.y = 0.776;
  const tail = mesh(new THREE.PlaneGeometry(0.006, 0.05), secondsMat, secondsPivot);
  tail.position.y = 0.74;

  /* sapphire crystal — additive so only reflections are drawn over the display */
  const glassPts: Array<[number, number]> = [];
  for (let i = 0; i <= 12; i++) {
    const r = 0.833 * (1 - i / 12);
    glassPts.push([r, 0.262 + 0.032 * (1 - (r / 0.833) ** 2)]);
  }
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x000000,
      metalness: 0,
      roughness: 0.02,
      ior: 1.77,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      envMapIntensity: 1.05,
    }),
  );
  const glass = mesh(lathe(glassPts, 96), glassMat);
  glass.renderOrder = 2;

  /* crown */
  const crown = new THREE.Group();
  crown.position.set(1.03, 0, -0.01);
  group.add(crown);
  {
    const N = 44;
    const shape = new THREE.Shape();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const d = (Math.PI * 2) / N;
      const pts: Array<[number, number]> = [
        [0.121, a],
        [0.134, a + d * 0.22],
        [0.134, a + d * 0.5],
        [0.121, a + d * 0.72],
      ];
      for (const [r, ang] of pts) {
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0 && r === 0.121 && ang === a) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
    }
    shape.closePath();
    const gear = new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.007,
      bevelThickness: 0.007,
      bevelSegments: 2,
      curveSegments: 1,
    });
    gear.rotateY(Math.PI / 2);
    const g = mesh(gear, bezelMat, crown);
    g.position.x = 0.052;

    const stem = new THREE.CylinderGeometry(0.104, 0.104, 0.07, 48);
    stem.rotateZ(-Math.PI / 2);
    mesh(stem, accentMat, crown).position.x = 0.02;

    const cap = new THREE.CylinderGeometry(0.086, 0.122, 0.026, 48);
    cap.rotateZ(-Math.PI / 2);
    mesh(cap, bezelMat, crown).position.x = 0.172;

    const jewel = new THREE.CircleGeometry(0.04, 32);
    jewel.rotateY(Math.PI / 2);
    mesh(jewel, accentMat, crown).position.x = 0.1856;
  }

  /* action pusher at 4 o'clock */
  {
    const a = -0.62;
    const pusher = mesh(new THREE.CapsuleGeometry(0.046, 0.2, 8, 20), bezelMat);
    pusher.scale.set(0.8, 1, 1.15);
    pusher.position.set(Math.cos(a) * 1.022, Math.sin(a) * 1.022, -0.015);
    pusher.rotation.z = a;
  }

  /* lugs */
  {
    const shape = new THREE.Shape();
    shape.moveTo(0.72, 0.15);
    shape.lineTo(0.93, 0.15);
    shape.quadraticCurveTo(1.12, 0.125, 1.2, -0.07);
    shape.quadraticCurveTo(1.24, -0.2, 1.17, -0.238);
    shape.lineTo(0.72, -0.272);
    shape.closePath();
    const lug = new THREE.ExtrudeGeometry(shape, {
      depth: 0.17,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 3,
      curveSegments: 24,
    });
    lug.applyMatrix4(
      new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)),
    );
    const lower = mirrorY(lug);
    track(lower);
    for (const x of [0.542, -0.712]) {
      mesh(lug, caseMat).position.x = x;
      const m = new THREE.Mesh(lower, caseMat);
      m.position.x = x;
      group.add(m);
    }
  }

  /* strap */
  const upper = buildStrap({
    length: 2.75,
    turn: 2.1,
    widthStart: 1.0,
    widthEnd: 0.84,
    thickStart: 0.125,
    thickEnd: 0.084,
    ribFrom: 0.5,
    ribTo: 2.35,
    roundTip: false,
  });
  mesh(upper.geometry, strapMat);
  const lowerStrap = buildStrap({
    length: 2.95,
    turn: 1.2,
    widthStart: 1.0,
    widthEnd: 0.8,
    thickStart: 0.125,
    thickEnd: 0.08,
    ribFrom: 0.5,
    ribTo: 1.3,
    roundTip: true,
  });
  const lowerGeo = mirrorY(lowerStrap.geometry);
  lowerStrap.geometry.dispose();
  mesh(lowerGeo, strapMat);
  const lowerFrames = lowerStrap.frames.map((f) => ({ ...f, y: -f.y, ty: -f.ty, ny: -f.ny }));

  /* spring bars, buried in the band where it meets the lugs */
  {
    const bar = new THREE.CylinderGeometry(0.02, 0.02, 1.1, 12);
    bar.rotateZ(Math.PI / 2);
    const f = frameAt(upper.frames, 0.27);
    for (const sy of [1, -1]) mesh(bar, steelMat).position.set(0, sy * f.y, f.z);
  }

  /* adjustment holes */
  {
    const hole = track(new THREE.CircleGeometry(0.034, 20));
    for (let i = 0; i < 7; i++) {
      const f = frameAt(lowerFrames, 1.5 + i * 0.165);
      const h = new THREE.Mesh(hole, darkMat);
      const n = new THREE.Vector3(0, f.ny, f.nz);
      h.position.set(0, f.y, f.z).addScaledVector(n, f.thick / 2 + 0.0015);
      h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      group.add(h);
    }
  }

  /* buckle */
  {
    const f = upper.frames[upper.frames.length - 1];
    const w = f.width + 0.2;
    const h = 0.5;
    const rr = (s: THREE.Shape | THREE.Path, ww: number, hh: number, r: number) => {
      const x = -ww / 2;
      const y = -hh / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + ww - r, y);
      s.quadraticCurveTo(x + ww, y, x + ww, y + r);
      s.lineTo(x + ww, y + hh - r);
      s.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
      s.lineTo(x + r, y + hh);
      s.quadraticCurveTo(x, y + hh, x, y + hh - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
    };
    const shape = new THREE.Shape();
    rr(shape, w, h, 0.11);
    const inner = new THREE.Path();
    rr(inner, w - 0.17, h - 0.2, 0.05);
    shape.holes.push(inner);
    const frame = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      bevelSegments: 3,
      curveSegments: 10,
    });
    frame.translate(0, 0, -0.035);
    const tangent = new THREE.Vector3(0, f.ty, f.tz);
    const normal = new THREE.Vector3(0, f.ny, f.nz);
    const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), tangent, normal);
    const buckle = mesh(frame, buckleMat);
    buckle.quaternion.setFromRotationMatrix(basis);
    buckle.position.set(0, f.y, f.z).addScaledVector(tangent, h / 2 - 0.06);

    const tongue = mesh(new THREE.BoxGeometry(0.05, h - 0.06, 0.03), buckleMat);
    tongue.quaternion.copy(buckle.quaternion);
    tongue.position.copy(buckle.position).addScaledVector(normal, 0.045);
  }

  /* case-back */
  {
    const backTex = track(canvasTexture(1024, 1024, drawCaseBack));
    const backMat = track(
      new THREE.MeshPhysicalMaterial({ map: backTex, color: 0xa9a7a2, metalness: 1, roughness: 0.3 }),
    );
    const ring = new THREE.RingGeometry(0.585, 0.855, 128, 1);
    // planar UVs spanning the full ring so the canvas maps 1:1
    const pos = ring.getAttribute('position');
    const uv = ring.getAttribute('uv');
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / 1.694 + 0.5, pos.getY(i) / 1.694 + 0.5);
    }
    ring.rotateY(Math.PI);
    const back = mesh(ring, backMat);
    back.position.z = -0.3012;
    caseBackMat = backMat;

    const sensorTex = track(canvasTexture(512, 512, drawSensor));
    const sensorMat = track(new THREE.MeshBasicMaterial({ map: sensorTex, toneMapped: false }));
    const sensorDisc = new THREE.CircleGeometry(0.565, 64);
    sensorDisc.rotateY(Math.PI);
    mesh(sensorDisc, sensorMat).position.z = -0.304;

    const dome = lathe(
      [
        [0.0, -0.372],
        [0.2, -0.368],
        [0.38, -0.352],
        [0.5, -0.328],
        [0.565, -0.3],
      ],
      72,
    );
    const domeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x000000,
        roughness: 0.03,
        metalness: 0,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        envMapIntensity: 1.6,
      }),
    );
    mesh(dome, domeMat).renderOrder = 2;

    const trim = new THREE.TorusGeometry(0.575, 0.014, 12, 96);
    mesh(trim, bezelMat).position.z = -0.302;
  }

  /* anchors used for on-page callouts */
  const bandFrame = frameAt(upper.frames, 1.25);
  const anchors: Record<AnchorId, WatchAnchor> = {
    display: { position: new THREE.Vector3(0.36, 0.42, 0.29), normal: new THREE.Vector3(0, 0, 1) },
    bezel: { position: new THREE.Vector3(0.64, 0.64, 0.26), normal: new THREE.Vector3(0, 0, 1) },
    crown: { position: new THREE.Vector3(1.21, 0, -0.01), normal: new THREE.Vector3(1, 0, 0) },
    sensor: { position: new THREE.Vector3(0, 0, -0.37), normal: new THREE.Vector3(0, 0, -1) },
    lug: { position: new THREE.Vector3(0.62, 1.2, 0.08), normal: new THREE.Vector3(0, 0.5, 0.86) },
    band: {
      position: new THREE.Vector3(0.2, bandFrame.y, bandFrame.z).addScaledVector(
        new THREE.Vector3(0, bandFrame.ny, bandFrame.nz),
        0.06,
      ),
      normal: new THREE.Vector3(0, bandFrame.ny, bandFrame.nz),
    },
  };

  /* finishes */
  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const mixColor = (target: THREE.Color, a: number, b: number, t: number) => {
    cA.setHex(a);
    cB.setHex(b);
    target.copy(cA).lerp(cB, t);
  };
  const blendFinish = (fromId: FinishId, toId: FinishId, t: number) => {
    const a: Finish = FINISHES[fromId];
    const b: Finish = FINISHES[toId];
    mixColor(caseMat.color, a.caseColor, b.caseColor, t);
    caseMat.roughness = THREE.MathUtils.lerp(a.caseRoughness, b.caseRoughness, t);
    mixColor(bezelMat.color, a.bezelColor, b.bezelColor, t);
    bezelMat.roughness = THREE.MathUtils.lerp(a.bezelRoughness, b.bezelRoughness, t);
    mixColor(strapMat.color, a.strapColor, b.strapColor, t);
    mixColor(strapMat.sheenColor, a.strapSheen, b.strapSheen, t);
    mixColor(buckleMat.color, a.buckleColor, b.buckleColor, t);
    if (caseBackMat) mixColor(caseBackMat.color, a.caseColor, b.caseColor, t);
  };

  const setTime = (date: Date) => {
    drawDial(dialCanvas, date);
    dialTex.needsUpdate = true;
  };

  blendFinish(initial, initial, 1);
  setTime(new Date());

  return {
    group,
    anchors,
    setFinish: (id) => blendFinish(id, id, 1),
    blendFinish,
    setTime,
    setSeconds: (seconds) => {
      secondsPivot.rotation.z = -(seconds / 60) * Math.PI * 2;
    },
    setScreenPower: (v) => {
      screenMat.color.setScalar(v);
      secondsMat.color.setHex(0xff5a1f).multiplyScalar(v);
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
