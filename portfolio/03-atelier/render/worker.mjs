import { parentPort, workerData } from 'node:worker_threads';
import { Scene, compile } from './tracer.mjs';

const { sceneName, W, H, spp } = workerData;
const mod = await import(`./scenes/${sceneName}.mjs`);
const scene = new Scene();
mod.default(scene, { W, H });
const { renderRows } = compile(scene);

parentPort.on('message', ({ y0, y1 }) => {
  const out = renderRows(W, H, y0, y1, spp, y0 * 7919 + 13);
  parentPort.postMessage({ y0, y1, ...out }, [out.color.buffer, out.albedo.buffer, out.normal.buffer, out.depth.buffer]);
});
parentPort.postMessage({ ready: true });
