// Every image the site uses: which original it comes from and how it is cropped.
// `src` is the file name in art/raw without its extension. Unsplash originals keep their photo id,
// so the credits list can be generated from art/sources.json.
// focus = [x, y] centre of the crop as fractions of the original.

export const KINDS = {
  hero: { ar: 16 / 9, widths: [2560, 1920, 1280] },
  band: { ar: 16 / 9, widths: [2400, 1600, 1000] },
  card: { ar: 3 / 4, widths: [1080, 760, 520] },
  wide: { ar: 3 / 2, widths: [1500, 1000, 640] },
  tall: { ar: 4 / 5, widths: [1300, 900, 600] },
  square: { ar: 1, widths: [760, 480] },
};

const PHONE = { ar: 3 / 5, widths: [1080, 720] };

export const SHOTS = {
  // Hero
  'hero-1': { kind: 'hero', src: 'I6BBH67-_gE', focus: [0.5, 0.6], mobile: { ...PHONE, focus: [0.42, 0.6] } },
  'hero-2': { kind: 'hero', src: 'Zt5iNdPbZQ4', focus: [0.5, 0.5], mobile: { ...PHONE, focus: [0.4, 0.5] } },
  'hero-3': { kind: 'hero', src: 'l6qAfA84094', focus: [0.5, 0.45], mobile: { ...PHONE, focus: [0.4, 0.5] } },

  // Introduction
  'intro-arch': { kind: 'card', src: 'dFBK4wQU7d0', focus: [0.5, 0.55] },
  'intro-round': { kind: 'square', src: 'KS70QiSOecM', focus: [0.62, 0.5] },

  // Destinations: gallery card and a wide frame for the detail view
  'dest-maldives': { kind: 'card', src: 'uw49OR2chh8', focus: [0.5, 0.5] },
  'dest-maldives-wide': { kind: 'wide', src: 'ssj9fcKnkFQ' },
  'dest-alps': { kind: 'card', src: 'jl2T_E4tUyo', focus: [0.5, 0.5] },
  'dest-alps-wide': { kind: 'wide', src: 'E9CrQou9K0Y', focus: [0.5, 0.55] },
  'dest-santorini': { kind: 'card', src: 'o_zqmWBigjs', focus: [0.55, 0.62] },
  'dest-santorini-wide': { kind: 'wide', src: 'E5frqu8378A' },
  'dest-kyoto': { kind: 'card', src: 'HJ_DFU16zhw', focus: [0.5, 0.62] },
  'dest-kyoto-wide': { kind: 'wide', src: 'Bxzrd0p6yOM', focus: [0.5, 0.6] },
  'dest-bali': { kind: 'card', src: 'PdQz_pivZ44', focus: [0.5, 0.32] },
  'dest-bali-wide': { kind: 'wide', src: 'mXV0l6D-Qgg' },
  'dest-amalfi': { kind: 'card', src: 'c6K0dII6qrA', focus: [0.4, 0.5] },
  'dest-amalfi-wide': { kind: 'wide', src: '43xyqHpv-wo', focus: [0.5, 0.55] },

  // Signature experiences: a main frame and a small inset
  'exp-island': { kind: 'tall', src: 'noYo9PZNUyg', focus: [0.5, 0.5] },
  'exp-island-in': { kind: 'square', src: 'cyPqQXNJsG8', focus: [0.5, 0.52] },
  'exp-safari': { kind: 'tall', src: '29SqSdfvN_A', focus: [0.47, 0.5] },
  'exp-safari-in': { kind: 'square', src: 'G1EgqSRcq1s', focus: [0.3, 0.5] },
  'exp-mountain': { kind: 'tall', src: 'lbRU2Num9hk', focus: [0.5, 0.55] },
  'exp-mountain-in': { kind: 'square', src: 'H-wqkwnokYo', focus: [0.22, 0.6] },
  'exp-ocean': { kind: 'tall', src: '5uG-ugtizAo', focus: [0.5, 0.62] },
  'exp-ocean-in': { kind: 'square', src: 'LVnJlyfa7Zk', focus: [0.55, 0.55] },

  // Featured properties: three frames each
  'prop-maldives-1': { kind: 'wide', src: 'fsNMGdyQTUY', focus: [0.5, 0.55], modulate: { saturation: 0.78 } },
  'prop-maldives-2': { kind: 'wide', src: 'hf-maldives-suite' },
  'prop-maldives-3': { kind: 'wide', src: '519_90ncAds', focus: [0.5, 0.5] },
  'prop-alpine-1': { kind: 'wide', src: '02v3EO59IQg', focus: [0.5, 0.6] },
  'prop-alpine-2': { kind: 'wide', src: 'hf-alpine-lounge' },
  'prop-alpine-3': { kind: 'wide', src: 'lKsth265h6c', focus: [0.5, 0.8] },
  'prop-casa-1': { kind: 'wide', src: 'hf-casa-terrace' },
  'prop-casa-2': { kind: 'wide', src: 'p7ysydPUB_I', focus: [0.5, 0.55] },
  'prop-casa-3': { kind: 'wide', src: 'NK_tm8DIzvs', focus: [0.6, 0.6] },
  'prop-kyoto-1': { kind: 'wide', src: 'hf-kyoto-room', modulate: { brightness: 1.14 } },
  'prop-kyoto-2': { kind: 'wide', src: 'Q-wPqMx3X1I' },
  'prop-kyoto-3': { kind: 'wide', src: 'PpwK032gSao', focus: [0.55, 0.5] },

  // The Aurelia difference
  'diff-1': { kind: 'card', src: 'BPsqF6C_Ou8', focus: [0.5, 0.72] },
  'diff-2': { kind: 'square', src: 'h1_ILkb9tLo', focus: [0.42, 0.5] },
  'diff-3': { kind: 'card', src: 'W50G-QtjZgQ', focus: [0.6, 0.38] },

  // Travel stories
  'story-safari': { kind: 'wide', src: 'jsWtcOaN2Pw', focus: [0.6, 0.5] },
  'story-kyoto': { kind: 'wide', src: 'buF62ewDLcQ' },
  'story-kyoto-tall': { kind: 'tall', src: 'buF62ewDLcQ', focus: [0.45, 0.5] },
  'story-santorini': { kind: 'wide', src: 'w3Bee3kA898', focus: [0.55, 0.55] },
  'story-santorini-tall': { kind: 'tall', src: 'jru-FXC9Rvw', focus: [0.5, 0.45] },

  // Testimonials, newsletter, closing call
  'voices': { kind: 'card', src: 'QcLA1fwH6yY', focus: [0.55, 0.5] },
  'letter': { kind: 'band', src: '1rC6XZ16l-A', mobile: { ar: 4 / 5, widths: [1000, 640], focus: [0.5, 0.5] } },
  'closing': { kind: 'band', src: 'PAnGAiaSPh0', focus: [0.5, 0.5], mobile: { ar: 3 / 4, widths: [1000, 640], focus: [0.3, 0.5] } },
};
