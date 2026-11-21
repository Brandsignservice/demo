/**
 * Edge-aware à-trous wavelet denoiser (SVGF-style, single frame).
 * Works on demodulated irradiance (colour ÷ albedo) so texture detail survives,
 * and is guided by the normal / depth / albedo buffers from the tracer.
 */
export function denoise({ color, albedo, normal, depth }, W, H, { passes = 5, sigmaL = 0.6, strength = 1 } = {}) {
  const N = W * H;
  let src = new Float32Array(N * 3);
  let dst = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < 3; c++) src[i * 3 + c] = color[i * 3 + c] / Math.max(albedo[i * 3 + c], 0.03);
  }
  const kernel = [1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16];
  for (let pass = 0; pass < passes; pass++) {
    const step = 1 << pass;
    const sl = sigmaL * Math.pow(0.7, pass) * strength + 0.02;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const nx = normal[i * 3], ny = normal[i * 3 + 1], nz = normal[i * 3 + 2];
        const d = depth[i];
        const lr = src[i * 3], lg = src[i * 3 + 1], lb = src[i * 3 + 2];
        const lum = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
        const ar = albedo[i * 3], ag = albedo[i * 3 + 1], ab = albedo[i * 3 + 2];
        let sr = 0, sg = 0, sb = 0, sw = 0;
        for (let ky = -2; ky <= 2; ky++) {
          const yy = y + ky * step;
          if (yy < 0 || yy >= H) continue;
          for (let kx = -2; kx <= 2; kx++) {
            const xx = x + kx * step;
            if (xx < 0 || xx >= W) continue;
            const j = yy * W + xx;
            let w = kernel[ky + 2] * kernel[kx + 2];
            const nd = nx * normal[j * 3] + ny * normal[j * 3 + 1] + nz * normal[j * 3 + 2];
            if (nx * nx + ny * ny + nz * nz > 0.2) w *= Math.pow(Math.max(0, nd), 32);
            const dz = Math.abs(depth[j] - d) / (0.02 * d + 0.02) / (1 + Math.abs(kx) + Math.abs(ky)) ;
            w *= Math.exp(-dz * 0.6);
            const da = Math.abs(albedo[j * 3] - ar) + Math.abs(albedo[j * 3 + 1] - ag) + Math.abs(albedo[j * 3 + 2] - ab);
            w *= Math.exp(-da * 6);
            const l2 = 0.2126 * src[j * 3] + 0.7152 * src[j * 3 + 1] + 0.0722 * src[j * 3 + 2];
            w *= Math.exp(-Math.abs(l2 - lum) / (sl * (0.25 + lum)));
            sr += src[j * 3] * w;
            sg += src[j * 3 + 1] * w;
            sb += src[j * 3 + 2] * w;
            sw += w;
          }
        }
        dst[i * 3] = sr / sw;
        dst[i * 3 + 1] = sg / sw;
        dst[i * 3 + 2] = sb / sw;
      }
    }
    const t = src;
    src = dst;
    dst = t;
  }
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < 3; c++) out[i * 3 + c] = src[i * 3 + c] * Math.max(albedo[i * 3 + c], 0.03);
  }
  return out;
}
