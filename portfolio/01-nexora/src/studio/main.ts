/**
 * Dev-only render studio. `npm run render:stills` drives this page with
 * Playwright to bake the editorial stills in /public/images from the very
 * same procedural watch used on the site.
 */
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import * as THREE from 'three';
import { createWatch } from '../lib/watch/createWatch';
import { createStudioEnvironment } from '../lib/watch/environment';
import type { FinishId } from '../lib/watch/finishes';
import { SHOTS } from './shots';

const q = new URLSearchParams(location.search);
const shotName = q.get('shot') ?? 'debug';
const W = Number(q.get('w') ?? 1200);
const H = Number(q.get('h') ?? 1200);

async function main() {
  await Promise.all([
    document.fonts.load('300 100px "Geist Variable"'),
    document.fonts.load('500 30px "Geist Mono Variable"'),
  ]);
  const canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 200);
  camera.position.set(0, 0, 12);

  const shot = SHOTS[shotName] ?? SHOTS.debug;
  const finish = (q.get('finish') as FinishId) ?? shot.finish ?? 'ember';
  const env = createStudioEnvironment(renderer, shot.env ?? 'ember');
  scene.environment = env.texture;

  const watch = createWatch(finish, { dialSize: 2048 });
  watch.setTime(new Date(2026, 10, 13, 10, 9, 0));
  watch.setSeconds(36);
  scene.add(watch.group);

  renderer.toneMappingExposure = 1;
  if (q.get('alpha') === '1') document.documentElement.style.background = document.body.style.background = 'transparent';
  shot.build({ scene, camera, watch, renderer, q, THREE, makeWatch: (f) => {
    const w = createWatch(f, { dialSize: 2048 });
    w.setTime(new Date(2026, 10, 13, 10, 9, 0));
    w.setSeconds(36);
    return w;
  } });
  renderer.render(scene, camera);
  (window as unknown as { __done: boolean }).__done = true;
}

main();
