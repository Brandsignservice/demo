// Every image the site uses: which original in art/raw it comes from and how it is cropped.
// All photographs come from Unsplash (see art/sources.json). The site prints them in two inks with CSS.
export const KINDS = {
  wide: { ar: 16 / 9, widths: [1800, 1200, 720], quality: 74 },
  frame: { ar: 4 / 3, widths: [1200, 800, 480], quality: 76 },
  tall: { ar: 4 / 5, widths: [960, 640, 420], quality: 76 },
};

export const SHOTS = {
  friends: { kind: 'wide', focus: [0.5, 0.62] },
  crowd: { kind: 'frame', focus: [0.5, 0.5] },
  guitar: { kind: 'frame', focus: [0.5, 0.45] },
  spot: { kind: 'tall', focus: [0.62, 0.5] },
  dancer: { kind: 'tall', focus: [0.6, 0.5] },
  shore: { kind: 'tall', focus: [0.45, 0.5] },
  tents: { kind: 'frame', focus: [0.5, 0.62] },
  fire: { kind: 'tall', focus: [0.55, 0.55] },
  lights: { kind: 'frame', focus: [0.5, 0.5] },
  tipi: { kind: 'frame', focus: [0.5, 0.6] },
};
