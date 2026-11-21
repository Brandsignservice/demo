// The shot list. Each entry names an original in art/raw and says how the site uses it.
//   kind    one of KINDS below (aspect ratio and output widths)
//   focus   [x, y] point kept in frame when the original is cropped to that ratio
//   trim    false to keep the edges, or { l, t, r, b } fractions to override the automatic border trim
//   mobile  an extra portrait crop (name-m) for small screens
//   crop    { x, y, w } explicit crop as fractions of the trimmed frame (height follows the ratio)
//   zoom    a detail crop (name-zoom), as fractions of the trimmed frame
//   src     use a different original than the shot's own name

export const KINDS = {
  hero: { ar: 16 / 9, widths: [1920, 1280, 800] },
  heroM: { ar: 9 / 16, widths: [1080, 720] },
  wide: { ar: 16 / 9, widths: [1920, 1280, 800] },
  product: { ar: 3 / 4, widths: [1200, 600] },
  tall: { ar: 3 / 4, widths: [1200, 720] },
  land: { ar: 4 / 3, widths: [1600, 900] },
  square: { ar: 1, widths: [1200, 640] },
};

const WORN = { x: 0.26, y: 0.12, w: 0.48, h: 0.48 };
const STILL = { x: 0.2, y: 0.22, w: 0.6, h: 0.6 };
const worn = (extra = {}) => ({ kind: 'product', zoom: WORN, ...extra });
const still = (extra = {}) => ({ kind: 'product', zoom: STILL, ...extra });

export const SHOTS = {
  // campaign — the three hero frames, landscape and portrait
  'hero-1': { kind: 'hero', focus: [0.6, 0.5] },
  'hero-2': { kind: 'hero', focus: [0.7, 0.5], trim: { l: 0.004, r: 0.004, t: 0.02, b: 0.017 } },
  'hero-3': { kind: 'hero', focus: [0.62, 0.5], trim: { l: 0, t: 0.013, r: 0.002, b: 0 } },
  'hero-1-m': { kind: 'heroM', trim: false },
  'hero-2-m': { kind: 'heroM' },
  'hero-3-m': { kind: 'heroM' },

  // campaign gallery
  'campaign-salon': { kind: 'wide', mobile: { focus: [0.5, 0.5] } },
  'campaign-portrait': { kind: 'wide', focus: [0.55, 0.5], mobile: { focus: [0.66, 0.5] } },
  'campaign-duo': { kind: 'wide', trim: { l: 0.016, r: 0.032, t: 0.035, b: 0.031 }, mobile: { focus: [0.5, 0.6] } },
  'campaign-stairs': { kind: 'wide', mobile: { focus: [0.8, 0.5] } },
  'campaign-motion': { kind: 'wide', trim: false, mobile: { focus: [0.7, 0.5] } },

  // the collection, by category
  'cat-coats': { kind: 'tall', src: 'coat-elan-bordeaux-2' },
  'cat-tailoring': { kind: 'tall', trim: false },
  'cat-dresses': { kind: 'tall', focus: [0.6, 0.5] },
  'cat-bags': { kind: 'land' },
  'cat-accessories': { kind: 'square' },
  'cat-shoes': { kind: 'tall' },

  // women and men
  'women-salon': { kind: 'tall' },
  'women-detail': { kind: 'tall' },
  'women-burgundy': { kind: 'tall' },
  'men-colonnade': { kind: 'tall' },
  'men-seated': { kind: 'tall', ar: 4 / 5, trim: { b: 0.2 }, focus: [0.45, 0.5] },
  'men-burgundy': { kind: 'tall' },

  // the maison and the atelier
  'maison-archive': { kind: 'land' },
  'maison-facade': { kind: 'tall' },
  'maison-sketches': { kind: 'land' },
  'maison-salon': { kind: 'wide' },
  'craft-hand': { kind: 'land' },
  'craft-cloth': { kind: 'tall' },
  'craft-cut': { kind: 'land' },
  'craft-leather': { kind: 'land' },
  'craft-form': { kind: 'tall' },
  'news-portrait': { kind: 'tall' },

  // ready-to-wear, photographed on the ivory wall and burgundy carpet
  'coat-elan-bordeaux': worn(),
  'coat-elan-bordeaux-2': worn(),
  'coat-elan-noir': worn(),
  'coat-elan-ivoire': worn(),
  'robe-minuit-noir': worn(),
  'robe-minuit-bordeaux': worn(),
  'robe-aurore-ivoire': worn(),
  'robe-aurore-champagne': worn(),
  'tailleur-rivegauche-ivoire': worn(),
  'tailleur-rivegauche-noir': worn(),
  'knit-seine-ivoire': worn(),
  'knit-seine-bordeaux': worn(),
  'overcoat-montaigne-noir': worn(),
  'overcoat-montaigne-bordeaux': worn(),
  'suit-sainthonore-noir': worn(),
  'suit-sainthonore-bordeaux': worn(),
  'blouson-vendome-bordeaux': worn(),
  'blouson-vendome-noir': worn(),
  'knit-marais-bordeaux': worn(),
  'knit-marais-ivoire': worn(),
  'knit-marais-noir': worn(),

  // leather goods, shoes and accessories, photographed on the plinth
  'bag-arche-bordeaux': still(),
  'bag-arche-noir': still(),
  'bag-arche-ivoire': still(),
  'clutch-lune-champagne': still(),
  'clutch-lune-noir': still(),
  'tote-seine-noir': still(),
  'tote-seine-bordeaux': still(),
  'pump-ligne-bordeaux': still({ zoom: { x: 0.08, y: 0.2, w: 0.62, h: 0.62 } }),
  'pump-ligne-noir': still({ crop: { x: 0.1, y: 0.16, w: 0.8 }, zoom: { x: 0.22, y: 0.3, w: 0.5, h: 0.5 } }),
  'pump-ligne-ivoire': still({ crop: { x: 0.1, y: 0.2, w: 0.8 }, zoom: { x: 0.24, y: 0.36, w: 0.52, h: 0.52 } }),
  'boot-cavaliere-noir': still(),
  'boot-cavaliere-bordeaux': still({ crop: { x: 0.1, y: 0.1, w: 0.8 } }),
  'loafer-palais-noir': still({ crop: { x: 0.1, y: 0.14, w: 0.8 }, zoom: { x: 0.2, y: 0.3, w: 0.56, h: 0.56 } }),
  'loafer-palais-bordeaux': still({ crop: { x: 0.04, y: 0.1, w: 0.8 }, zoom: { x: 0.12, y: 0.24, w: 0.56, h: 0.56 } }),
  'scarf-elan-bordeaux': still(),
  'scarf-elan-ivoire': still(),
  'belt-arche-noir': still(),
  'belt-arche-bordeaux': still(),
  'sunglasses-opera-noir': still({ crop: { x: 0.1, y: 0.06, w: 0.8 }, zoom: { x: 0.24, y: 0.2, w: 0.52, h: 0.52 } }),
  'sunglasses-opera-ambre': still({ crop: { x: 0.1, y: 0.04, w: 0.8 }, zoom: { x: 0.2, y: 0.14, w: 0.6, h: 0.6 } }),
  'gloves-opera-bordeaux': still(),
  'gloves-opera-noir': still(),
};
