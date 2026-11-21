import * as THREE from 'three';
import { buildBody } from './body';
import { createPaintMaterial } from './paint';
import { PAINTS, type HotspotId, type PaintId } from './paints';

export { PAINTS, type HotspotId, type PaintId };
import { FLOOR, WHEEL, XF, XR, flankTop, flankZ, halfWidth, shoulderHeight, topHeight } from './shape';


export interface Car {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  hotspots: Record<HotspotId, { position: THREE.Vector3; normal: THREE.Vector3 }>;
  setPaint: (id: PaintId) => void;
  blendPaint: (from: PaintId, to: PaintId, t: number) => void;
  setLamps: (v: number) => void;
  /** spin the wheels by an angle (radians) */
  roll: (angle: number) => void;
  dispose: () => void;
}

function carbonTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b0b0c';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const twill = (x + y) % 4 < 2;
      const g = ctx.createLinearGradient(x * 8, y * 8, x * 8 + (twill ? 8 : 0), y * 8 + (twill ? 0 : 8));
      g.addColorStop(0, twill ? '#2c2d30' : '#1a1b1d');
      g.addColorStop(1, twill ? '#111113' : '#08080a');
      ctx.fillStyle = g;
      ctx.fillRect(x * 8, y * 8, 8, 8);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createCar(initial: PaintId = 'argento'): Car {
  const group = new THREE.Group();
  const bin: Array<{ dispose: () => void }> = [];
  const keep = <T extends { dispose: () => void }>(x: T) => {
    bin.push(x);
    return x;
  };
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) => {
    keep(geometry);
    const m = new THREE.Mesh(geometry, material);
    parent.add(m);
    return m;
  };

  /* ---------------- materials ---------------- */
  const paint = createPaintMaterial(PAINTS[initial].color);
  keep(paint.material);
  const weave = keep(carbonTexture());
  weave.repeat.set(36, 36);
  const carbon = keep(
    new THREE.MeshPhysicalMaterial({ map: weave, color: 0x9a9a9a, metalness: 0.4, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1 }),
  );
  const matte = keep(new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.9, metalness: 0 }));
  const rubber = keep(new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.82, metalness: 0 }));
  const rimMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x34373d, metalness: 1, roughness: 0.28, envMapIntensity: 1.3 }));
  const rimBright = keep(new THREE.MeshPhysicalMaterial({ color: 0xb8bcc2, metalness: 1, roughness: 0.16, envMapIntensity: 1.4 }));
  const spokeMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x9a9ea5, metalness: 1, roughness: 0.3, envMapIntensity: 1.2 }));
  const discMat = keep(new THREE.MeshStandardMaterial({ color: 0x55565a, metalness: 0.7, roughness: 0.42 }));
  const red = keep(new THREE.MeshPhysicalMaterial({ color: 0xd90d05, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }));
  const titanium = keep(new THREE.MeshPhysicalMaterial({ color: 0x8d8478, metalness: 1, roughness: 0.25, envMapIntensity: 1.3 }));

  /* ---------------- body shell ---------------- */
  add(buildBody(), paint.material);

  // inner tub + wheel wells, so nothing shows through the arches
  const tub = add(new THREE.BoxGeometry(3.5, 0.5, 1.1), matte);
  tub.position.set(0, FLOOR + 0.25, 0);
  const floor = add(new THREE.PlaneGeometry(4.3, 1.5), matte);
  floor.rotation.x = Math.PI / 2;
  floor.position.set(0, FLOOR - 0.01, 0);

  /* ---------------- wheels ---------------- */
  const wheels: THREE.Object3D[] = [];
  const buildWheel = (r: number, width: number) => {
    const wheel = new THREE.Group();
    const hw = width / 2;
    const lathe = (pts: Array<[number, number]>, seg = 72) => {
      const g = new THREE.LatheGeometry(pts.map(([rho, a]) => new THREE.Vector2(rho, a)), seg);
      g.rotateX(Math.PI / 2);
      return g;
    };
    // tyre
    add(
      lathe([
        [r * 0.69, -hw + 0.03],
        [r * 0.73, -hw + 0.008],
        [r * 0.86, -hw],
        [r * 0.955, -hw + 0.016],
        [r * 0.992, -hw + 0.05],
        [r, -hw + 0.075],
        [r, -0.05],
        [r - 0.007, -0.043],
        [r - 0.007, -0.03],
        [r, -0.023],
        [r, 0.023],
        [r - 0.007, 0.03],
        [r - 0.007, 0.043],
        [r, 0.05],
        [r, hw - 0.075],
        [r * 0.992, hw - 0.05],
        [r * 0.955, hw - 0.016],
        [r * 0.86, hw],
        [r * 0.73, hw - 0.008],
        [r * 0.69, hw - 0.03],
      ]),
      rubber,
      wheel,
    );
    // rim barrel + lip
    add(
      lathe([
        [r * 0.69, -hw + 0.03],
        [r * 0.66, -hw + 0.02],
        [r * 0.64, 0],
        [r * 0.655, hw - 0.07],
        [r * 0.7, hw - 0.028],
        [r * 0.725, hw - 0.012],
        [r * 0.715, hw - 0.004],
        [r * 0.69, hw - 0.012],
      ]),
      rimMat,
      wheel,
    );
    add(new THREE.TorusGeometry(r * 0.712, 0.006, 8, 72), rimBright, wheel).position.z = hw - 0.006;

    // ten slender spokes in five pairs, dished toward the hub
    const spokeShape = new THREE.Shape();
    const r0 = r * 0.1;
    const r1 = r * 0.69;
    spokeShape.moveTo(r0, -r * 0.06);
    spokeShape.lineTo(r1, -r * 0.034);
    spokeShape.lineTo(r1, r * 0.034);
    spokeShape.lineTo(r0, r * 0.06);
    spokeShape.closePath();
    const spokeGeo = keep(
      new THREE.ExtrudeGeometry(spokeShape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 }),
    );
    for (let i = 0; i < 5; i++) {
      for (const off of [-0.2, 0.2]) {
        const holder = new THREE.Group();
        holder.rotation.z = (i / 5) * Math.PI * 2 + off;
        const spoke = new THREE.Mesh(spokeGeo, spokeMat);
        spoke.rotation.y = 0.07; // dish
        spoke.position.z = hw - 0.075;
        holder.add(spoke);
        wheel.add(holder);
      }
    }
    // hub + centre-lock
    const hub = new THREE.CylinderGeometry(r * 0.17, r * 0.2, 0.06, 32);
    hub.rotateX(Math.PI / 2);
    add(hub, spokeMat, wheel).position.z = hw - 0.085;
    const nut = new THREE.CylinderGeometry(r * 0.085, r * 0.095, 0.035, 6);
    nut.rotateX(Math.PI / 2);
    add(nut, red, wheel).position.z = hw - 0.048;
    return wheel;
  };

  const buildBrake = (r: number) => {
    const brake = new THREE.Group();
    const disc = new THREE.CylinderGeometry(r * 0.57, r * 0.57, 0.034, 56);
    disc.rotateX(Math.PI / 2);
    add(disc, discMat, brake);
    const bell = new THREE.CylinderGeometry(r * 0.27, r * 0.27, 0.05, 32);
    bell.rotateX(Math.PI / 2);
    add(bell, rimMat, brake).position.z = 0.01;
    const shape = new THREE.Shape();
    const a0 = -0.4;
    const a1 = 0.4;
    shape.absarc(0, 0, r * 0.635, a0, a1, false);
    shape.absarc(0, 0, r * 0.47, a1, a0, true);
    shape.closePath();
    const cal = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 20 });
    cal.translate(0, 0, -0.035);
    add(cal, red, brake);
    return brake;
  };

  for (const axle of [WHEEL.front, WHEEL.rear]) {
    for (const side of [1, -1]) {
      const corner = new THREE.Group();
      corner.position.set(axle.x, axle.r, side * WHEEL.track);
      if (side < 0) corner.rotation.y = Math.PI;
      const wheel = buildWheel(axle.r, axle.width);
      corner.add(wheel);
      wheels.push(wheel);
      const brake = buildBrake(axle.r);
      brake.position.z = axle.width / 2 - 0.2;
      // calipers sit toward the middle of the car
      brake.rotation.z = (axle === WHEEL.front ? Math.PI : 0) + (side < 0 ? Math.PI : 0) + (side > 0 ? 0.7 : -0.7) * (axle === WHEEL.front ? -1 : 1);
      corner.add(brake);
      group.add(corner);

      // wheel well
      const well = new THREE.CylinderGeometry(axle.r + WHEEL.archGap + 0.03, axle.r + WHEEL.archGap + 0.03, 0.5, 40, 1, true);
      well.rotateX(Math.PI / 2);
      const wellMat = matte.clone();
      keep(wellMat);
      wellMat.side = THREE.BackSide;
      const wellMesh = add(well, wellMat);
      wellMesh.position.set(axle.x, axle.r, side * (WHEEL.track - 0.1));
      const cap = add(new THREE.CircleGeometry(axle.r + WHEEL.archGap + 0.03, 40), matte);
      cap.position.set(axle.x, axle.r, side * (WHEEL.track - 0.35));
      cap.rotation.y = side > 0 ? 0 : Math.PI;
    }
  }

  /* ---------------- aero ---------------- */
  // front splitter follows the nose in plan
  {
    const shape = new THREE.Shape();
    const pts: Array<[number, number]> = [];
    const x0 = 1.5;
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const x = x0 + ((XF + 0.07 - x0) * i) / N;
      const xs = Math.min(XF - 1e-3, x - 0.07 * (i / N));
      pts.push([x, halfWidth(xs) + 0.035 * (1 - i / N)]);
    }
    shape.moveTo(pts[0][0], -pts[0][1]);
    // shape plane: X = car x, Y = car z
    for (let i = 1; i <= N; i++) shape.lineTo(pts[i][0], -pts[i][1]);
    for (let i = N; i >= 0; i--) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: false, curveSegments: 4 });
    g.rotateX(Math.PI / 2); // extrude axis → -Y, shape Y → Z
    add(g, carbon).position.y = 0.098;
  }
  // side blades
  for (const side of [1, -1]) {
    const g = new THREE.BoxGeometry(1.9, 0.02, 0.14);
    const blade = add(g, carbon);
    blade.position.set(0.02, 0.1, side * (flankZ(0, FLOOR + 0.02) + 0.01));
  }
  // rear diffuser
  {
    const base = add(new THREE.BoxGeometry(0.56, 0.02, 1.36), carbon);
    base.position.set(XR + 0.4, 0.14, 0);
    base.rotation.z = -0.2;
    for (let i = -2; i <= 2; i++) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(0.5, 0);
      shape.lineTo(0.5, 0.04);
      shape.lineTo(0, 0.15);
      shape.closePath();
      const fin = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
      const m = add(fin, carbon);
      m.position.set(XR + 0.14, 0.09, i * 0.24 - 0.006);
    }
  }
  // rear wing: aerofoil on swan-neck pylons
  {
    const foil = new THREE.Shape();
    foil.moveTo(0.19, 0.0);
    foil.bezierCurveTo(0.14, 0.035, -0.05, 0.04, -0.2, 0.012);
    foil.bezierCurveTo(-0.08, 0.004, 0.1, -0.012, 0.19, 0.0);
    const g = new THREE.ExtrudeGeometry(foil, { depth: 1.72, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -0.86);
    const wing = add(g, carbon);
    wing.position.set(XR + 0.36, 1.0, 0);
    wing.rotation.z = -0.1;
    for (const side of [1, -1]) {
      const plate = add(new THREE.BoxGeometry(0.42, 0.11, 0.012), carbon);
      plate.position.set(XR + 0.36, 0.985, side * 0.866);
      plate.rotation.z = -0.1;
      const neck = new THREE.Shape();
      neck.moveTo(0, 0);
      neck.bezierCurveTo(-0.02, 0.12, -0.16, 0.2, -0.3, 0.215);
      neck.lineTo(-0.3, 0.19);
      neck.bezierCurveTo(-0.17, 0.17, -0.06, 0.1, 0.07, 0);
      neck.closePath();
      const ng = new THREE.ExtrudeGeometry(neck, { depth: 0.018, bevelEnabled: false, curveSegments: 16 });
      const pylon = add(ng, carbon);
      pylon.position.set(XR + 0.72, topHeight(XR + 0.72, 0.36) - 0.01, side * 0.36 - 0.009);
    }
  }
  // exhausts
  for (const side of [1, -1]) {
    const outer = new THREE.CylinderGeometry(0.075, 0.07, 0.16, 32, 1, true);
    outer.rotateZ(Math.PI / 2);
    const tip = add(outer, titanium);
    (tip.material as THREE.Material).side = THREE.DoubleSide;
    tip.position.set(XR + 0.02, 0.46, side * 0.115);
    const inner = new THREE.CircleGeometry(0.068, 24);
    inner.rotateY(-Math.PI / 2);
    add(inner, matte).position.set(XR + 0.06, 0.46, side * 0.115);
  }
  // mirrors
  for (const side of [1, -1]) {
    const pod = add(new THREE.SphereGeometry(0.06, 24, 16), carbon);
    pod.scale.set(1.6, 0.6, 0.95);
    pod.position.set(0.7, 0.9, side * 0.93);
    const stalk = add(new THREE.BoxGeometry(0.045, 0.014, 0.2), carbon);
    stalk.position.set(0.72, 0.875, side * 0.83);
    stalk.rotation.x = side * 0.3;
  }

  /* ---------------- hotspots ---------------- */
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const hotspots: Car['hotspots'] = {
    splitter: { position: v(XF - 0.1, 0.16, 0.42), normal: v(1, 0.2, 0.2).normalize() },
    lamps: { position: v(1.92, 0.6, 0.62), normal: v(0.6, 0.7, 0.4).normalize() },
    brakes: { position: v(WHEEL.front.x, WHEEL.front.r, WHEEL.track + 0.16), normal: v(0, 0, 1) },
    intake: { position: v(-0.82, 0.5, flankZ(-0.8, 0.5) + 0.06), normal: v(0.3, 0, 1).normalize() },
    engine: { position: v(-1.15, topHeight(-1.15, 0) + 0.02, 0), normal: v(0, 1, 0) },
    wing: { position: v(XR + 0.36, 1.05, 0.5), normal: v(-0.2, 1, 0).normalize() },
  };
  void flankTop;
  void shoulderHeight;

  /* ---------------- api ---------------- */
  const a = new THREE.Color();
  const b = new THREE.Color();
  const blendPaint = (from: PaintId, to: PaintId, t: number) => {
    const p = PAINTS[from];
    const q = PAINTS[to];
    paint.material.color.copy(a.setHex(p.color)).lerp(b.setHex(q.color), t);
    paint.material.roughness = THREE.MathUtils.lerp(p.roughness, q.roughness, t);
    paint.material.metalness = THREE.MathUtils.lerp(p.metalness, q.metalness, t);
  };
  blendPaint(initial, initial, 1);

  return {
    group,
    wheels,
    hotspots,
    setPaint: (id) => blendPaint(id, id, 1),
    blendPaint,
    setLamps: (value) => {
      paint.uniforms.uLamps.value = value;
    },
    roll: (angle) => {
      wheels.forEach((w, i) => {
        w.rotation.z = (i % 2 === 0 ? -1 : 1) * angle;
      });
    },
    dispose: () => bin.forEach((d) => d.dispose()),
  };
}
