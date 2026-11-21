import * as THREE from 'three';

/**
 * The VELOX cockpit, built for the interior photography: dash, digital
 * cluster, flat-bottomed wheel, quilted carbon buckets and the centre tunnel.
 * +X is forward, the driver sits at +Z.
 */

const RED = '#e1120a';

function tex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function quiltTextures() {
  const size = 512;
  const cell = 64;
  const colour = tex(size, size, (ctx) => {
    ctx.fillStyle = '#141313';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#9c0f08';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    for (let i = -size; i < size * 2; i += cell) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + size, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }
  });
  const bump = tex(
    size,
    size,
    (ctx) => {
      const img = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const a = (((x + y) % cell) + cell) % cell;
          const b = (((x - y) % cell) + cell) % cell;
          const da = Math.min(a, cell - a) / (cell / 2);
          const db = Math.min(b, cell - b) / (cell / 2);
          const v = Math.pow(Math.min(da, db), 0.45) * 255;
          const grain = (Math.random() - 0.5) * 16;
          const i = (y * size + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v + grain;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    false,
  );
  for (const t of [colour, bump]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return { colour, bump };
}

function suedeBump() {
  const t = tex(
    256,
    256,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        const v = 110 + Math.random() * 90;
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    false,
  );
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  return t;
}

function carbonWeave() {
  const t = tex(64, 64, (ctx) => {
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const twill = (x + y) % 4 < 2;
        const g = ctx.createLinearGradient(x * 8, y * 8, x * 8 + (twill ? 8 : 0), y * 8 + (twill ? 0 : 8));
        g.addColorStop(0, twill ? '#3a3b3f' : '#202124');
        g.addColorStop(1, twill ? '#151517' : '#0a0a0c');
        ctx.fillStyle = g;
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function clusterTexture() {
  return tex(1024, 384, (ctx, w, h) => {
    ctx.fillStyle = '#020203';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 1.02;
    const R = h * 0.92;
    // rev arc
    for (let i = 0; i <= 90; i++) {
      const a = Math.PI + (i / 90) * Math.PI;
      const major = i % 10 === 0;
      const hot = i > 76;
      ctx.strokeStyle = hot ? RED : major ? '#f2f2f2' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = major ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * (R - (major ? 34 : 18)), cy + Math.sin(a) * (R - (major ? 34 : 18)));
      ctx.stroke();
      if (major) {
        ctx.fillStyle = hot ? RED : 'rgba(255,255,255,0.8)';
        ctx.font = '600 26px "Barlow Condensed", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i / 10), cx + Math.cos(a) * (R - 62), cy + Math.sin(a) * (R - 62));
      }
    }
    // swept needle glow
    const needle = Math.PI + 0.72 * Math.PI;
    const sweep = ctx.createConicGradient(Math.PI, cx, cy);
    sweep.addColorStop(0, 'rgba(225,18,10,0)');
    sweep.addColorStop(0.3, 'rgba(225,18,10,0.05)');
    sweep.addColorStop(0.36, 'rgba(225,18,10,0.5)');
    sweep.addColorStop(0.3601, 'rgba(225,18,10,0)');
    ctx.fillStyle = sweep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R - 40, Math.PI, needle);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ff2a1c';
    ctx.lineWidth = 6;
    ctx.shadowColor = RED;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(needle) * 120, cy + Math.sin(needle) * 120);
    ctx.lineTo(cx + Math.cos(needle) * (R - 8), cy + Math.sin(needle) * (R - 8));
    ctx.stroke();
    ctx.shadowBlur = 0;
    // centre readout
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 150px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('312', cx, h * 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '500 24px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('KM / H', cx, h * 0.83);
    // side data
    ctx.textAlign = 'left';
    ctx.fillStyle = RED;
    ctx.font = 'italic 700 96px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('6', 90, h * 0.62);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 22px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('GEAR', 90, h * 0.8);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 600 54px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('CORSA', w - 90, h * 0.58);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 22px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('DRIVE MODE', w - 90, h * 0.8);
  });
}

function consoleTexture() {
  return tex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
    // circuit outline
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(90, 180);
    ctx.bezierCurveTo(60, 60, 200, 40, 250, 90);
    ctx.bezierCurveTo(300, 140, 350, 60, 420, 70);
    ctx.bezierCurveTo(470, 80, 440, 190, 360, 200);
    ctx.bezierCurveTo(260, 215, 150, 220, 90, 180);
    ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(250, 90, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '500 22px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('LAP 07', 540, 70);
    ctx.fillText('DELTA', 760, 70);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 700 92px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('1:42.608', 536, 170);
    ctx.fillStyle = RED;
    ctx.font = 'italic 700 60px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText('−0.384', 760, 140);
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = i < 14 ? 'rgba(255,255,255,0.8)' : RED;
      ctx.fillRect(540 + i * 22, 200, 14, 22);
    }
  });
}

function badgeTexture() {
  return tex(256, 256, (ctx, w) => {
    ctx.fillStyle = '#0a0a0b';
    ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = '#cfd3d8';
    ctx.lineWidth = 16;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(62, 78);
    ctx.lineTo(128, 190);
    ctx.lineTo(194, 78);
    ctx.stroke();
    ctx.strokeStyle = RED;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(98, 78);
    ctx.lineTo(128, 130);
    ctx.lineTo(158, 78);
    ctx.stroke();
  });
}

export function createCockpit() {
  const group = new THREE.Group();
  const DRIVER_Z = 0.37;

  const quilt = quiltTextures();
  const suede = suedeBump();
  const weave = carbonWeave();
  weave.repeat.set(55, 55);
  const weaveSeat = carbonWeave();
  weaveSeat.repeat.set(9, 9);

  const alcantara = new THREE.MeshPhysicalMaterial({ color: 0x0f0f10, roughness: 0.96, metalness: 0, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x3a3a3e), bumpMap: suede, bumpScale: 0.6 });
  const leather = new THREE.MeshPhysicalMaterial({ map: quilt.colour, bumpMap: quilt.bump, bumpScale: 3, roughness: 0.52, metalness: 0, sheen: 0.4, sheenColor: new THREE.Color(0x443838), side: THREE.DoubleSide });
  const carbon = new THREE.MeshPhysicalMaterial({ map: weave, metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xb9bdc3, metalness: 1, roughness: 0.22 });
  const redAnod = new THREE.MeshPhysicalMaterial({ color: 0xd90d05, metalness: 0.9, roughness: 0.28 });
  const redGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 0.02, 0.01), toneMapped: true });
  const black = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.8 });
  const gloss = new THREE.MeshPhysicalMaterial({ color: 0x020202, roughness: 0.08, metalness: 0, clearcoat: 1 });

  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(g, m);
    parent.add(mesh);
    return mesh;
  };

  /* ---------- dashboard: a swept cowl ---------- */
  {
    const profile: Array<[number, number]> = [
      [0.72, 0.9],
      [0.5, 0.955],
      [0.28, 0.965],
      [0.1, 0.945],
      [0.04, 0.915],
      [0.045, 0.885],
      [0.1, 0.86],
      [0.15, 0.78],
      [0.17, 0.66],
      [0.24, 0.5],
    ];
    const curve = new THREE.CatmullRomCurve3(profile.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
    const P = 48;
    const Z = 80;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= Z; j++) {
      const z = -0.95 + (1.9 * j) / Z;
      const bow = 0.16 * Math.pow(Math.abs(z) / 0.95, 2.2);
      // a hooded binnacle over the driver's cluster
      const hood = Math.exp(-(((z - DRIVER_Z) / 0.2) ** 2));
      for (let k = 0; k <= P; k++) {
        const p = curve.getPoint(k / P);
        const lip = Math.exp(-(((k / P - 0.42) / 0.16) ** 2));
        pos.push(p.x - bow - hood * lip * 0.1, p.y + hood * lip * 0.035, z);
        uv.push(j / Z, k / P);
      }
    }
    for (let j = 0; j < Z; j++)
      for (let k = 0; k < P; k++) {
        const a = j * (P + 1) + k;
        idx.push(a, a + 1, a + P + 1, a + 1, a + P + 2, a + P + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = alcantara.clone();
    m.side = THREE.DoubleSide;
    add(g, m);

    // red contrast stitch along the lip
    const stitch = new THREE.CatmullRomCurve3(
      Array.from({ length: 30 }, (_, i) => {
        const z = -0.93 + (1.86 * i) / 29;
        const bow = 0.16 * Math.pow(Math.abs(z) / 0.95, 2.2);
        const hood = Math.exp(-(((z - DRIVER_Z) / 0.2) ** 2));
        return new THREE.Vector3(0.062 - bow - hood * 0.085, 0.899 + hood * 0.02, z);
      }),
    );
    add(new THREE.TubeGeometry(stitch, 200, 0.0022, 6), new THREE.MeshStandardMaterial({ color: 0xc8120a, roughness: 0.6 }));
  }

  /* ---------- displays ---------- */
  const cluster = add(new THREE.PlaneGeometry(0.34, 0.1275), new THREE.MeshBasicMaterial({ map: clusterTexture(), toneMapped: false }));
  cluster.position.set(0.03, 0.845, DRIVER_Z);
  cluster.rotation.set(0, -Math.PI / 2, 0);
  cluster.rotateX(-0.22);
  const bezel = add(new THREE.BoxGeometry(0.36, 0.148, 0.012), gloss);
  bezel.position.copy(cluster.position).add(new THREE.Vector3(0.008, 0, 0));
  bezel.rotation.copy(cluster.rotation);

  const mid = add(new THREE.PlaneGeometry(0.44, 0.11), new THREE.MeshBasicMaterial({ map: consoleTexture(), toneMapped: false }));
  mid.position.set(0.085, 0.76, -0.12);
  mid.rotation.set(0, -Math.PI / 2, 0);
  mid.rotateX(-0.3);
  const midBezel = add(new THREE.BoxGeometry(0.46, 0.13, 0.012), gloss);
  midBezel.position.copy(mid.position).add(new THREE.Vector3(0.008, 0, 0));
  midBezel.rotation.copy(mid.rotation);

  // turbine vents
  for (const z of [-0.62, 0.78, -0.02]) {
    const vent = new THREE.Group();
    const ring = new THREE.TorusGeometry(0.045, 0.008, 12, 40);
    add(ring, alu, vent);
    for (let i = 0; i < 9; i++) {
      const blade = add(new THREE.BoxGeometry(0.004, 0.04, 0.012), black, vent);
      blade.position.set(Math.cos((i / 9) * Math.PI * 2) * 0.022, Math.sin((i / 9) * Math.PI * 2) * 0.022, 0);
      blade.rotation.z = (i / 9) * Math.PI * 2 + Math.PI / 2;
    }
    add(new THREE.CircleGeometry(0.045, 32), black, vent).position.z = -0.006;
    const bow = 0.16 * Math.pow(Math.abs(z) / 0.95, 2.2);
    vent.position.set(0.118 - bow, z === -0.02 ? 0.865 : 0.82, z);
    vent.rotation.y = -Math.PI / 2;
    group.add(vent);
  }

  /* ---------- steering wheel ---------- */
  const wheel = new THREE.Group();
  {
    const R = 0.172;
    const pts: THREE.Vector3[] = [];
    const N = 96;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), -1 / 2.5);
      const y = Math.max(s * R * k, -R * 0.8); // flat bottom
      pts.push(new THREE.Vector3(c * R * k * 1.04, y, 0));
    }
    const rimCurve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
    const rim = add(new THREE.TubeGeometry(rimCurve, 220, 0.0165, 16, true), alcantara, wheel);
    rim.scale.z = 1.25;
    // 12 o'clock marker
    const top = new THREE.CatmullRomCurve3(
      Array.from({ length: 9 }, (_, i) => rimCurve.getPoint(0.25 + (i - 4) * 0.004)),
    );
    add(new THREE.TubeGeometry(top, 12, 0.0172, 16), redAnod, wheel).scale.z = 1.25;

    const spoke = (w: number, h: number, x: number, y: number, rot = 0) => {
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2, -h / 2);
      shape.lineTo(w / 2, -h * 0.32);
      shape.lineTo(w / 2, h * 0.32);
      shape.lineTo(-w / 2, h / 2);
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
      g.translate(0, 0, -0.006);
      const m = add(g, carbon, wheel);
      m.position.set(x, y, 0);
      m.rotation.z = rot;
      return m;
    };
    spoke(0.125, 0.06, 0.112, 0.004);
    spoke(0.125, 0.06, -0.112, 0.004, Math.PI);
    spoke(0.1, 0.045, 0, -0.092, -Math.PI / 2);

    // hub
    const hub = new THREE.CylinderGeometry(0.058, 0.064, 0.03, 6);
    hub.rotateX(Math.PI / 2);
    hub.rotateZ(Math.PI / 6);
    add(hub, alcantara, wheel).position.z = 0.012;
    const badge = add(new THREE.CircleGeometry(0.026, 32), new THREE.MeshBasicMaterial({ map: badgeTexture() }), wheel);
    badge.position.z = 0.0285;
    add(new THREE.TorusGeometry(0.027, 0.0025, 8, 40), alu, wheel).position.z = 0.028;

    // drive-mode dial + start button + thumb switches
    const dial = new THREE.CylinderGeometry(0.017, 0.019, 0.018, 24);
    dial.rotateX(Math.PI / 2);
    add(dial, redAnod, wheel).position.set(0.082, -0.05, 0.016);
    add(new THREE.TorusGeometry(0.021, 0.002, 8, 32), alu, wheel).position.set(0.082, -0.05, 0.012);
    const start = new THREE.CylinderGeometry(0.015, 0.015, 0.012, 24);
    start.rotateX(Math.PI / 2);
    add(start, redGlow, wheel).position.set(-0.082, -0.05, 0.016);
    add(new THREE.TorusGeometry(0.019, 0.003, 8, 32), alu, wheel).position.set(-0.082, -0.05, 0.014);
    for (const sx of [1, -1])
      for (let i = 0; i < 2; i++) {
        const b = add(new THREE.BoxGeometry(0.022, 0.011, 0.008), alu, wheel);
        b.position.set(sx * (0.095 + i * 0.03), 0.012, 0.012);
      }
    // shift paddles
    for (const sx of [1, -1]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.07);
      shape.quadraticCurveTo(0.075, -0.06, 0.085, 0.02);
      shape.quadraticCurveTo(0.08, 0.085, 0.02, 0.09);
      shape.lineTo(0, 0.05);
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 });
      const p = add(g, carbon, wheel);
      p.scale.x = sx;
      p.position.set(sx * 0.075, 0.0, -0.05);
    }
    // column
    const col = new THREE.CylinderGeometry(0.04, 0.05, 0.3, 24);
    col.rotateX(Math.PI / 2);
    add(col, black, wheel).position.z = -0.17;
  }
  wheel.position.set(-0.2, 0.795, DRIVER_Z);
  wheel.rotation.set(0, -Math.PI / 2, 0); // face the driver (−X)
  wheel.rotateX(-0.36);
  group.add(wheel);

  /* ---------- seats ---------- */
  const buildSeat = () => {
    const seat = new THREE.Group();
    const side = new THREE.CatmullRomCurve3(
      [
        [-0.3, 0.36],
        [-0.42, 0.335],
        [-0.62, 0.315],
        [-0.76, 0.33],
        [-0.84, 0.42],
        [-0.9, 0.62],
        [-0.96, 0.84],
        [-0.985, 0.98],
        [-0.98, 1.08],
        [-0.965, 1.13],
      ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      'centripetal',
    );
    const K = 90;
    const J = 44;
    const build = (offset: number) => {
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      for (let k = 0; k <= K; k++) {
        const q = k / K;
        const p = side.getPoint(q);
        const tan = side.getTangent(q);
        const n = new THREE.Vector2(tan.y, -tan.x); // points toward the occupant
        const width = q > 0.86 ? THREE.MathUtils.lerp(0.5, 0.25, THREE.MathUtils.smoothstep(q, 0.86, 0.96)) : 0.5 + 0.04 * Math.sin(q * Math.PI);
        const wing = 0.11 * (0.35 + 0.65 * Math.sin(Math.min(1, q / 0.82) * Math.PI));
        for (let j = 0; j <= J; j++) {
          const a = (j / J) * 2 - 1;
          const lift = wing * Math.pow(Math.abs(a), 3.2) + offset;
          pos.push(p.x + n.x * lift, p.y + n.y * lift, (a * width) / 2);
          uv.push((j / J) * 1.15, q * 2.8);
        }
      }
      for (let k = 0; k < K; k++)
        for (let j = 0; j < J; j++) {
          const a = k * (J + 1) + j;
          idx.push(a, a + J + 1, a + 1, a + 1, a + J + 1, a + J + 2);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    add(build(0), leather, seat);
    const shellMat = carbon.clone();
    shellMat.map = weaveSeat;
    shellMat.side = THREE.DoubleSide;
    add(build(-0.03), shellMat, seat);
    // harness slots + headrest emblem
    for (const z of [-0.085, 0.085]) {
      const slot = add(new THREE.BoxGeometry(0.012, 0.085, 0.04), gloss, seat);
      slot.position.set(-0.955, 0.93, z);
      slot.rotation.z = 0.17;
    }
    const emblem = add(new THREE.CircleGeometry(0.028, 32), new THREE.MeshBasicMaterial({ map: badgeTexture() }), seat);
    emblem.position.set(-0.962, 1.075, 0);
    emblem.rotation.y = Math.PI / 2;
    emblem.rotateX(-0.1);
    return seat;
  };
  for (const z of [DRIVER_Z, -DRIVER_Z]) {
    const s = buildSeat();
    s.position.z = z;
    group.add(s);
  }

  /* ---------- centre tunnel ---------- */
  {
    const shape = new THREE.Shape();
    shape.moveTo(-0.11, 0);
    shape.lineTo(-0.09, 0.2);
    shape.quadraticCurveTo(-0.085, 0.23, -0.05, 0.235);
    shape.lineTo(0.05, 0.235);
    shape.quadraticCurveTo(0.085, 0.23, 0.09, 0.2);
    shape.lineTo(0.11, 0);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false, curveSegments: 10 });
    g.rotateY(Math.PI / 2); // extrude along +X, shape X → −Z
    const tunnel = add(g, carbon);
    tunnel.position.set(-1.15, 0.32, 0);
    // start button
    const ring = new THREE.TorusGeometry(0.03, 0.006, 12, 40);
    ring.rotateX(Math.PI / 2);
    add(ring, alu).position.set(-0.28, 0.562, 0);
    const btn = new THREE.CylinderGeometry(0.025, 0.025, 0.014, 32);
    add(btn, redGlow).position.set(-0.28, 0.562, 0);
    // toggle bank
    for (let i = 0; i < 5; i++) {
      const base = new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16);
      add(base, alu).position.set(-0.4 - i * 0.045, 0.558, 0);
      const lever = new THREE.CylinderGeometry(0.004, 0.0055, 0.032, 12);
      const l = add(lever, i === 2 ? redAnod : alu);
      l.position.set(-0.4 - i * 0.045, 0.575, 0);
      l.rotation.z = i % 2 ? 0.35 : -0.35;
    }
    // gear selector blade
    const blade = add(new THREE.BoxGeometry(0.09, 0.012, 0.05), alu);
    blade.position.set(-0.68, 0.565, 0);
  }

  /* ---------- sills + floor ---------- */
  for (const side of [1, -1]) {
    const sill = add(new THREE.BoxGeometry(2.2, 0.5, 0.1), alcantara);
    sill.position.set(-0.5, 0.45, side * 0.79);
  }
  const floor = add(new THREE.PlaneGeometry(3, 2), black);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-0.5, 0.29, 0);

  return { group, wheel };
}
