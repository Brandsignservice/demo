import type * as THREE_NS from 'three';
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js';
import type { Watch } from '../lib/watch/createWatch';
import type { FinishId } from '../lib/watch/finishes';

export interface ShotContext {
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  watch: Watch;
  renderer: THREE_NS.WebGLRenderer;
  q: URLSearchParams;
  THREE: typeof THREE_NS;
  makeWatch: (finish: FinishId) => Watch;
}

export interface Shot {
  finish?: FinishId;
  env?: 'ember' | 'chrome';
  build: (ctx: ShotContext) => void;
}

const noise = new ImprovedNoise();
const fbm = (x: number, y: number, z: number, octaves = 5) => {
  let v = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    v += a * noise.noise(x * f, y * f, z * f);
    f *= 2.07;
    a *= 0.5;
  }
  return v;
};

function lights({ scene, THREE }: ShotContext, key = 1.7, rim = 70) {
  const k = new THREE.DirectionalLight(0xfff0de, key);
  k.position.set(-4, 6, 9);
  scene.add(k);
  const r = new THREE.PointLight(0xff5a1f, rim, 40);
  r.position.set(6, 1.5, -3);
  scene.add(r);
  const f = new THREE.PointLight(0x9db8ff, 14, 40);
  f.position.set(-7, -2, 2);
  scene.add(f);
}

function gradient({ THREE }: ShotContext, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 1024, h = 1024) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowSprite(ctx: ShotContext, rgb: string) {
  return gradient(
    ctx,
    (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(0.3, `rgba(${rgb},0.5)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    },
    256,
    256,
  );
}

function rock(ctx: ShotContext, radius: number, seed: number, squash: [number, number, number] = [1, 0.75, 0.9]) {
  const { THREE } = ctx;
  const g = new THREE.IcosahedronGeometry(radius, 72);
  const p = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const big = fbm(n.x * 1.05 + seed, n.y * 1.05 + seed * 2, n.z * 1.05, 3);
    const ridged = 1 - Math.abs(fbm(n.x * 2.2 + seed * 3, n.y * 2.2, n.z * 2.2 + seed, 3)) * 2;
    // porous, volcanic pitting
    const pit = Math.max(0, fbm(n.x * 4.6 - seed, n.y * 4.6 + seed, n.z * 4.6, 2) - 0.1);
    const d = 1 + big * 0.5 + ridged * 0.06 - pit * 0.22;
    v.copy(n).multiplyScalar(radius * d);
    v.set(v.x * squash[0], v.y * squash[1], v.z * squash[2]);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x100f0f, roughness: 0.78, metalness: 0.25, envMapIntensity: 0.5 });
  return new THREE.Mesh(g, m);
}

function ground(ctx: ShotContext, y: number, seed = 0) {
  const { THREE } = ctx;
  const g = new THREE.PlaneGeometry(60, 60, 360, 360);
  g.rotateX(-Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const h = fbm(x * 0.3 + seed, 0, z * 0.3, 3) * 1.0;
    p.setY(i, h);
  }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.9, metalness: 0.1, envMapIntensity: 0.4 });
  const mesh = new THREE.Mesh(g, m);
  mesh.position.y = y;
  return mesh;
}

export const SHOTS: Record<string, Shot> = {
  debug: {
    build: (ctx) => {
      lights(ctx);
      const { watch, camera, q } = ctx;
      const rot = (q.get('rot') ?? '0.1,-0.5,0').split(',').map(Number);
      watch.group.rotation.set(rot[0], rot[1], rot[2], 'YXZ');
      camera.position.z = Number(q.get('dist') ?? 12);
    },
  },

  /* transparent product stills — WebGL fallback + reserve dialog */
  product: {
    build: (ctx) => {
      lights(ctx);
      const { watch, camera } = ctx;
      watch.group.rotation.set(0.1, -0.48, 0.04, 'YXZ');
      watch.group.position.set(-0.12, -0.12, 0);
      camera.position.z = 10.6;
    },
  },

  /* 01 — basalt coast */
  basalt: {
    finish: 'ember',
    build: (ctx) => {
      const { scene, camera, watch, THREE } = ctx;
      scene.background = gradient(ctx, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#020202');
        g.addColorStop(0.42, '#0b0605');
        g.addColorStop(0.6, '#5a1c06');
        g.addColorStop(0.68, '#b8400c');
        g.addColorStop(0.74, '#2a0d04');
        g.addColorStop(1, '#040303');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        const r = c.createRadialGradient(w * 0.72, h * 0.66, 0, w * 0.72, h * 0.66, w * 0.5);
        r.addColorStop(0, 'rgba(255,150,70,0.9)');
        r.addColorStop(0.25, 'rgba(255,90,31,0.35)');
        r.addColorStop(1, 'rgba(255,90,31,0)');
        c.fillStyle = r;
        c.fillRect(0, 0, w, h);
      });
      scene.fog = new THREE.Fog(0x120703, 14, 34);
      scene.environmentIntensity = 0.8;

      const key = new THREE.DirectionalLight(0xffe2c4, 1.5);
      key.position.set(-5, 7, 8);
      scene.add(key);
      const sun = new THREE.DirectionalLight(0xff6a22, 3.6);
      sun.position.set(7, 1.6, -9);
      scene.add(sun);
      const kick = new THREE.PointLight(0xff5a1f, 60, 30);
      kick.position.set(4.5, -0.6, 1.5);
      scene.add(kick);
      const cool = new THREE.PointLight(0x7d9bd6, 22, 30);
      cool.position.set(-6, 1, 5);
      scene.add(cool);

      scene.add(ground(ctx, -3.15, 4));
      const rocks: Array<[number, number, [number, number, number], [number, number, number]]> = [
        [2.5, 1, [-3.3, -1.7, -1.2], [1.1, 0.8, 0.95]],
        [2.9, 2, [3.6, -1.6, -2.6], [1.0, 0.85, 1.0]],
        [1.25, 3, [-1.9, -2.5, 1.9], [1.2, 0.6, 1.0]],
        [0.95, 4, [2.3, -2.7, 1.6], [1.25, 0.6, 0.9]],
        [4.2, 5, [-1.5, -1.0, -8.5], [1.3, 0.8, 1.0]],
        [3.4, 6, [7.5, -1.6, -7], [1.1, 0.8, 1.0]],
        [0.55, 7, [0.4, -2.95, 3.1], [1.2, 0.55, 1]],
      ];
      for (const [r, seed, pos, sq] of rocks) {
        const m = rock(ctx, r, seed * 7.31, sq);
        m.position.set(...pos);
        m.rotation.set(seed, seed * 2.1, seed * 0.7);
        scene.add(m);
      }

      // drifting embers / bokeh
      const tex = glowSprite(ctx, '255,130,60');
      let s = 11;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
      for (let i = 0; i < 46; i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.25 + rand() * 0.6, fog: false }),
        );
        const far = rand() < 0.6;
        sp.position.set((rand() - 0.5) * 16, -2.4 + rand() * 7.5, far ? -4 - rand() * 9 : 2.5 + rand() * 3);
        sp.scale.setScalar(far ? 0.12 + rand() * 0.5 : 0.05 + rand() * 0.16);
        scene.add(sp);
      }

      watch.group.rotation.set(-0.3, -0.52, 0.12, 'YXZ');
      watch.group.position.set(0.15, -0.7, 0.6);
      watch.group.scale.setScalar(0.95);
      camera.fov = 26;
      camera.position.set(0.2, 0.25, 14.2);
      camera.lookAt(0.1, -0.35, 0);
      camera.updateProjectionMatrix();
    },
  },

  /* 02 — liquid metal */
  chrome: {
    finish: 'lunar',
    env: 'chrome',
    build: (ctx) => {
      const { scene, camera, watch, THREE } = ctx;
      scene.background = new THREE.Color(0x020203);
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(-4, 6, 9);
      scene.add(key);
      const warm = new THREE.PointLight(0xff5a1f, 26, 30);
      warm.position.set(5, -2, 3);
      scene.add(warm);

      const chrome = new THREE.MeshPhysicalMaterial({ color: 0xcdd0d5, metalness: 1, roughness: 0.09, envMapIntensity: 1.25 });
      const swoosh = (R: number, r: number, arc: number, pos: [number, number, number], rot: [number, number, number], squash = 1) => {
        const g = new THREE.TorusGeometry(R, r, 96, 320, arc);
        const p = g.getAttribute('position');
        // taper the ends into blades
        const v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          const a = Math.atan2(v.y, v.x);
          const t = THREE.MathUtils.clamp((a < 0 ? a + Math.PI * 2 : a) / arc, 0, 1);
          const taper = Math.pow(Math.sin(t * Math.PI), 0.55);
          const cx = Math.cos(a) * R;
          const cy = Math.sin(a) * R;
          v.set(cx + (v.x - cx) * taper, cy + (v.y - cy) * taper, v.z * taper * squash);
          p.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, chrome);
        m.position.set(...pos);
        m.rotation.set(...rot);
        scene.add(m);
      };
      swoosh(5.6, 1.5, Math.PI * 1.25, [-3.4, -0.6, -3.5], [0.25, 0.5, 2.2], 0.55);
      swoosh(4.2, 1.15, Math.PI * 1.0, [5.2, -3.2, -2.2], [-0.5, -0.5, 0.2], 0.5);
      swoosh(8.5, 1.2, Math.PI * 0.8, [1.5, 5.2, -7], [0.9, 0.1, 3.6], 0.6);

      watch.group.rotation.set(0.16, -0.62, 0.1, 'YXZ');
      watch.group.position.set(0.3, -0.1, 1.2);
      watch.group.scale.setScalar(1.3);
      camera.fov = 28;
      camera.position.set(0, 0, 13);
      camera.lookAt(0.3, 0, 0);
      camera.updateProjectionMatrix();
    },
  },

  /* 03 — crown macro */
  crown: {
    finish: 'ember',
    build: (ctx) => {
      const { scene, camera, watch } = ctx;
      scene.background = gradient(ctx, (c, w, h) => {
        c.fillStyle = '#040404';
        c.fillRect(0, 0, w, h);
        const r = c.createRadialGradient(w * 0.2, h * 0.75, 0, w * 0.2, h * 0.75, w * 0.8);
        r.addColorStop(0, 'rgba(255,90,31,0.5)');
        r.addColorStop(0.5, 'rgba(120,36,8,0.2)');
        r.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = r;
        c.fillRect(0, 0, w, h);
      });
      lights(ctx, 2.2, 50);
      watch.group.rotation.set(0.32, -1.02, 0.18, 'YXZ');
      camera.fov = 15;
      camera.position.set(0.4, 0.5, 9.2);
      camera.lookAt(0.42, 0.0, 0.2);
      camera.updateProjectionMatrix();
    },
  },

  /* 04 — sensor macro */
  sensor: {
    finish: 'ember',
    build: (ctx) => {
      const { scene, camera, watch } = ctx;
      scene.background = gradient(ctx, (c, w, h) => {
        c.fillStyle = '#030303';
        c.fillRect(0, 0, w, h);
        const r = c.createRadialGradient(w * 0.8, h * 0.2, 0, w * 0.8, h * 0.2, w * 0.8);
        r.addColorStop(0, 'rgba(60,255,160,0.16)');
        r.addColorStop(0.6, 'rgba(255,90,31,0.08)');
        r.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = r;
        c.fillRect(0, 0, w, h);
      });
      lights(ctx, 2.0, 40);
      watch.group.rotation.set(-0.42, Math.PI + 0.5, -0.2, 'YXZ');
      camera.fov = 16;
      camera.position.set(0, 0, 9.5);
      camera.lookAt(-0.15, -0.05, 0);
      camera.updateProjectionMatrix();
    },
  },

  /* 05 — night shift: black mirror */
  mirror: {
    finish: 'obsidian',
    build: (ctx) => {
      const { scene, camera, watch, THREE, makeWatch } = ctx;
      scene.background = gradient(
        ctx,
        (c, w, h) => {
          c.fillStyle = '#020202';
          c.fillRect(0, 0, w, h);
          const horizon = h * 0.665;
          const g = c.createLinearGradient(0, horizon - h * 0.3, 0, horizon);
          g.addColorStop(0, 'rgba(255,90,31,0)');
          g.addColorStop(0.75, 'rgba(255,90,31,0.14)');
          g.addColorStop(1, 'rgba(255,140,70,0.75)');
          c.fillStyle = g;
          c.fillRect(0, horizon - h * 0.3, w, h * 0.3);
          const r = c.createRadialGradient(w * 0.63, horizon, 0, w * 0.63, horizon, w * 0.34);
          r.addColorStop(0, 'rgba(255,170,100,0.95)');
          r.addColorStop(0.2, 'rgba(255,90,31,0.5)');
          r.addColorStop(1, 'rgba(255,90,31,0)');
          c.fillStyle = r;
          c.fillRect(0, 0, w, horizon);
          c.fillStyle = '#020202';
          c.fillRect(0, horizon, w, h - horizon);
        },
        2048,
        1024,
      );
      const key = new THREE.DirectionalLight(0xfff0de, 2.1);
      key.position.set(-4, 6, 9);
      scene.add(key);
      const rim = new THREE.PointLight(0xff5a1f, 160, 40);
      rim.position.set(4, 0.5, -5);
      scene.add(rim);
      const rim2 = new THREE.PointLight(0xff5a1f, 60, 40);
      rim2.position.set(-5, 0, -4);
      scene.add(rim2);

      const floorY = -2.02;
      const place = (g: THREE_NS.Group) => {
        g.rotation.set(0.06, -0.55, 0.0, 'YXZ');
        g.position.set(1.5, 0, 0);
      };
      place(watch.group);

      // reflection: a mirrored twin seen through a dark, glossy floor
      const twin = makeWatch('obsidian');
      const holder = new THREE.Group();
      place(twin.group);
      holder.add(twin.group);
      holder.scale.y = -1;
      holder.position.y = floorY * 2;
      scene.add(holder);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 40),
        new THREE.MeshBasicMaterial({ color: 0x020202, transparent: true, opacity: 0.6, depthWrite: false }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, floorY, 0);
      floor.renderOrder = 1;
      scene.add(floor);
      // warm streak on the floor under the horizon
      const streak = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 16),
        new THREE.MeshBasicMaterial({
          map: glowSprite(ctx, '255,110,50'),
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      streak.rotation.x = -Math.PI / 2;
      streak.position.set(3, floorY + 0.01, -6);
      streak.renderOrder = 2;
      scene.add(streak);
      watch.group.traverse((o) => {
        o.renderOrder += 3;
      });

      camera.fov = 22;
      camera.position.set(0, 0.1, 15.5);
      camera.lookAt(0, -0.12, 0);
      camera.updateProjectionMatrix();
    },
  },
};
