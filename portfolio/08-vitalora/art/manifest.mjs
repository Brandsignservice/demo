// Every image the site uses: which original in art/raw it comes from and how it is cropped.
// crop = { x, y, w } as fractions of the original; the height follows the kind's aspect ratio.
// Portraits (dr-*) and the hero figure are AI-generated; the people shown do not exist.
// The other photographs come from Unsplash (see art/sources.json).

export const KINDS = {
  face: { ar: 1, widths: [640, 400, 160] },
  tall: { ar: 4 / 5, widths: [1100, 760, 520] },
  figure: { ar: 3 / 4, widths: [960, 700, 460], quality: 80 },
  wide: { ar: 4 / 3, widths: [1400, 900, 600] },
  pillar: { ar: 4 / 5, widths: [1000, 700, 480] },
};

const portrait = (src, face, tall) => ({
  [`${src}-face`]: { kind: 'face', src, crop: face },
  [`${src}-tall`]: { kind: 'tall', src, crop: tall },
});

export const SHOTS = {
  figure: { kind: 'figure', src: 'figure-a', knockout: true },

  ...portrait('dr-marlowe', { x: 0.1, y: 0.05, w: 0.8 }, { x: 0.04, y: 0.02, w: 0.92 }),
  ...portrait('dr-asante', { x: 0.12, y: 0.1, w: 0.74 }, { x: 0.03, y: 0.06, w: 0.94 }),
  ...portrait('dr-raman', { x: 0.12, y: 0.18, w: 0.72 }, { x: 0.05, y: 0.1, w: 0.9 }),
  ...portrait('dr-ferreira', { x: 0.14, y: 0.04, w: 0.86 }, { x: 0.12, y: 0, w: 0.88 }),
  ...portrait('dr-sato', { x: 0.08, y: 0.1, w: 0.78 }, { x: 0.05, y: 0, w: 0.85 }),
  ...portrait('dr-okonkwo', { x: 0.1, y: 0.02, w: 0.7 }, { x: 0.02, y: 0, w: 0.9 }),
  ...portrait('dr-solberg', { x: 0.04, y: 0, w: 0.72 }, { x: 0, y: 0, w: 0.94 }),
  ...portrait('dr-alvarez', { x: 0.14, y: 0.04, w: 0.72 }, { x: 0.03, y: 0.02, w: 0.94 }),

  'calm-leaves': { kind: 'wide', src: 'leaves', focus: [0.5, 0.45] },
  'calm-lily': { kind: 'pillar', src: 'lily', focus: [0.5, 0.42] },
  'calm-interior': { kind: 'pillar', src: 'interior', focus: [0.45, 0.55] },
  'calm-ice': { kind: 'pillar', src: 'ice', focus: [0.5, 0.45] },
};
