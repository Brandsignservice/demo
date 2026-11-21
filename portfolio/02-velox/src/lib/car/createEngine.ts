import * as THREE from 'three';

/** A jewel-like 6.5 litre V12 for the engineering photography. +X is the front of the engine. */
export function createEngine() {
  const group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(g, m);
    parent.add(mesh);
    return mesh;
  };

  const crackle = new THREE.MeshPhysicalMaterial({ color: 0xb50c06, roughness: 0.55, metalness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xaeb2b8, metalness: 1, roughness: 0.32 });
  const bright = new THREE.MeshPhysicalMaterial({ color: 0xd9dce0, metalness: 1, roughness: 0.12 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.6, metalness: 0.4 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: 0x9a8a78, metalness: 1, roughness: 0.2, iridescence: 0.25, iridescenceIOR: 1.5, iridescenceThicknessRange: [260, 380] });
  const weave = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const twill = (x + y) % 4 < 2;
        const g = ctx.createLinearGradient(x * 8, y * 8, x * 8 + (twill ? 8 : 0), y * 8 + (twill ? 0 : 8));
        g.addColorStop(0, twill ? '#3a3b3f' : '#202124');
        g.addColorStop(1, twill ? '#151517' : '#0a0a0c');
        ctx.fillStyle = g;
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const carbon = new THREE.MeshPhysicalMaterial({ map: weave, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 });

  const LEN = 0.86;
  const PITCH = LEN / 6;
  const V = THREE.MathUtils.degToRad(32.5); // half of a 65° vee

  // crankcase
  const block = add(new THREE.BoxGeometry(LEN + 0.08, 0.26, 0.34), alu);
  block.position.y = 0.13;
  const sump = add(new THREE.BoxGeometry(LEN, 0.07, 0.26), dark);
  sump.position.y = -0.02;

  for (const side of [1, -1]) {
    const bank = new THREE.Group();
    bank.rotation.x = side * V;
    bank.position.y = 0.22;
    group.add(bank);

    // cylinder bank + head
    const jug = add(new THREE.BoxGeometry(LEN, 0.2, 0.17), alu, bank);
    jug.position.y = 0.11;
    const head = add(new THREE.BoxGeometry(LEN + 0.02, 0.08, 0.2), bright, bank);
    head.position.y = 0.25;

    // crackle-red cam cover with raised ribs
    const cover = new THREE.Shape();
    const w = 0.105;
    cover.moveTo(-w, 0);
    cover.lineTo(-w, 0.03);
    cover.quadraticCurveTo(-w, 0.075, -w + 0.04, 0.078);
    cover.lineTo(w - 0.04, 0.078);
    cover.quadraticCurveTo(w, 0.075, w, 0.03);
    cover.lineTo(w, 0);
    cover.closePath();
    const cg = new THREE.ExtrudeGeometry(cover, { depth: LEN + 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 10 });
    cg.rotateY(Math.PI / 2);
    const cam = add(cg, crackle, bank);
    cam.position.set(-(LEN + 0.03) / 2, 0.29, 0);
    for (let i = 0; i < 6; i++) {
      const x = -LEN / 2 + PITCH * (i + 0.5);
      // coil pack + bolts
      const coil = new THREE.CylinderGeometry(0.022, 0.022, 0.03, 20);
      add(coil, dark, bank).position.set(x, 0.378, 0);
      for (const dz of [-0.085, 0.085]) {
        const bolt = new THREE.CylinderGeometry(0.008, 0.008, 0.012, 6);
        add(bolt, bright, bank).position.set(x + PITCH / 2 - 0.01, 0.36, dz);
      }
      // exhaust header: each primary sweeps out and back into a collector
      const out = side; // local +Z is outboard after the bank rotation for side=1
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 0.2, out * 0.09),
        new THREE.Vector3(x - 0.01, 0.17, out * 0.17),
        new THREE.Vector3(x - 0.07 - i * 0.012, 0.06, out * 0.22),
        new THREE.Vector3(-LEN / 2 - 0.04 + (i % 3) * 0.012, -0.04 + (i % 3) * 0.022, out * (0.2 + (i < 3 ? 0.03 : -0.02))),
        new THREE.Vector3(-LEN / 2 - 0.2, -0.05, out * 0.2),
      ]);
      add(new THREE.TubeGeometry(path, 40, 0.021, 14), titanium, bank);
    }
    const collector = new THREE.CylinderGeometry(0.05, 0.04, 0.26, 24);
    collector.rotateZ(Math.PI / 2);
    add(collector, titanium, bank).position.set(-LEN / 2 - 0.3, -0.05, side * 0.2);
  }

  // carbon plenum in the vee with twelve velocity stacks
  {
    const shape = new THREE.Shape();
    shape.moveTo(-0.12, 0);
    shape.quadraticCurveTo(-0.15, 0.08, -0.07, 0.12);
    shape.lineTo(0.07, 0.12);
    shape.quadraticCurveTo(0.15, 0.08, 0.12, 0);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: LEN - 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 14 });
    g.rotateY(Math.PI / 2);
    const plenum = add(g, carbon);
    plenum.position.set(-(LEN - 0.04) / 2, 0.52, 0);
    for (let i = 0; i < 6; i++) {
      for (const side of [1, -1]) {
        const x = -LEN / 2 + PITCH * (i + 0.5);
        const runner = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, 0.56, side * 0.1),
          new THREE.Vector3(x, 0.54, side * 0.16),
          new THREE.Vector3(x, 0.47, side * 0.19),
        ]);
        add(new THREE.TubeGeometry(runner, 16, 0.026, 14), bright);
      }
    }
    // badge plate
    const plate = add(new THREE.BoxGeometry(0.3, 0.004, 0.09), bright);
    plate.position.set(0, 0.6435, 0);
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 154;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0a0a0b';
    ctx.fillRect(0, 0, 512, 154);
    ctx.fillStyle = '#e8eaec';
    ctx.font = 'italic 800 104px "Barlow Condensed", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VELOX V12', 256, 82);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const label = add(new THREE.PlaneGeometry(0.28, 0.084), new THREE.MeshBasicMaterial({ map: t }));
    label.rotation.x = -Math.PI / 2;
    label.rotation.z = Math.PI;
    label.position.set(0, 0.6462, 0);
  }

  // front drive: pulleys + belt cover
  for (const [y, r] of [
    [0.1, 0.085],
    [0.3, 0.05],
  ] as Array<[number, number]>) {
    const p = new THREE.CylinderGeometry(r, r, 0.035, 40);
    p.rotateZ(Math.PI / 2);
    add(p, bright).position.set(LEN / 2 + 0.07, y, 0);
    const hub = new THREE.CylinderGeometry(r * 0.4, r * 0.4, 0.045, 6);
    hub.rotateZ(Math.PI / 2);
    add(hub, dark).position.set(LEN / 2 + 0.075, y, 0);
  }
  // twin turbochargers low on each side
  for (const side of [1, -1]) {
    const turbo = new THREE.Group();
    const housing = new THREE.TorusGeometry(0.075, 0.042, 16, 40);
    add(housing, alu, turbo);
    const comp = new THREE.CylinderGeometry(0.05, 0.065, 0.07, 32);
    comp.rotateX(Math.PI / 2);
    add(comp, bright, turbo).position.z = 0.04;
    const inlet = new THREE.CylinderGeometry(0.045, 0.045, 0.02, 32, 1, true);
    inlet.rotateX(Math.PI / 2);
    const im = dark.clone();
    im.side = THREE.DoubleSide;
    add(inlet, im, turbo).position.z = 0.085;
    turbo.position.set(-LEN / 2 - 0.47, 0.1, side * 0.34);
    turbo.rotation.y = side * 0.5;
    group.add(turbo);
  }
  return group;
}
