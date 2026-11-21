// Every image the site uses: which original in art/raw it comes from and how it is cropped.
// crop = { x, y, w } as fractions of the original; the height follows the kind's aspect ratio.
// hero, mech and racer are AI-generated; the other photographs come from Unsplash (see art/sources.json).

export const KINDS = {
  hero: { ar: 880 / 1168, widths: [1400, 1000, 640], quality: 84 },
  cover: { ar: 3 / 4, widths: [1200, 800, 480], quality: 80 },
  wide: { ar: 16 / 9, widths: [2000, 1400, 800], quality: 76 },
  frame: { ar: 4 / 3, widths: [1400, 900, 560], quality: 78 },
  tall: { ar: 4 / 5, widths: [1100, 760, 480], quality: 78 },
};

export const SHOTS = {
  hero: { kind: 'hero', src: 'hero-cut', alpha: true },

  // six game covers
  'cover-shadow': { kind: 'cover', src: 'corridor', focus: [0.5, 0.52] },
  'cover-neon': { kind: 'cover', src: 'neon-figure', crop: { x: 0.34, y: 0, w: 0.5 } },
  'cover-titan': { kind: 'cover', src: 'mech' },
  'cover-void': { kind: 'cover', src: 'racer' },
  'cover-eclipse': { kind: 'cover', src: 'ring', crop: { x: 0.36, y: 0, w: 0.5 } },
  'cover-frontier': { kind: 'cover', src: 'flare', focus: [0.5, 0.42] },

  // the same six, wide, for the detail view and banners
  'wide-shadow': { kind: 'wide', src: 'corridor', focus: [0.5, 0.6] },
  'wide-neon': { kind: 'wide', src: 'neon-figure', focus: [0.5, 0.45] },
  'wide-titan': { kind: 'wide', src: 'mech', focus: [0.5, 0.3] },
  'wide-void': { kind: 'wide', src: 'racer', focus: [0.5, 0.4] },
  'wide-eclipse': { kind: 'wide', src: 'ring', focus: [0.5, 0.42] },
  'wide-frontier': { kind: 'wide', src: 'flare', focus: [0.5, 0.36] },

  // environments and atmosphere
  'env-station': { kind: 'wide', src: 'station', focus: [0.5, 0.5] },
  'env-beams': { kind: 'wide', src: 'beams', focus: [0.5, 0.5] },
  'env-trails': { kind: 'wide', src: 'trails', focus: [0.5, 0.5] },
  'env-ring': { kind: 'wide', src: 'ring', focus: [0.5, 0.4] },
  'crowd': { kind: 'frame', src: 'crowd', focus: [0.5, 0.6] },
  'stage': { kind: 'frame', src: 'green-stage', focus: [0.55, 0.5] },
  'fog': { kind: 'tall', src: 'fog-figure', focus: [0.5, 0.62] },
  'moon': { kind: 'frame', src: 'red-moon', focus: [0.5, 0.5] },
};
