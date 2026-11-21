/**
 * The catalogue of the concept storefront. Every piece, price and reference is fictional.
 * Image values are base paths: the <Picture> component appends the width and extension.
 */

export type CategoryId = 'coats' | 'tailoring' | 'dresses' | 'knitwear' | 'bags' | 'shoes' | 'accessories';
export type Wearer = 'women' | 'men' | 'all';

export interface Colour {
  id: string;
  name: string;
  /** swatch colour */
  hex: string;
  /** base path of the product photograph for this colourway */
  image: string;
}

export interface Product {
  id: string;
  ref: string;
  name: string;
  /** one-line description of what the piece is */
  kind: string;
  category: CategoryId;
  wearer: Wearer;
  price: number;
  colours: Colour[];
  sizes: string[];
  /** sizes shown but not available, for a realistic size run */
  soldOut?: string[];
  sizeSystem: string;
  description: string;
  details: string[];
  materials: string;
  /** campaign or lookbook image shown on the product page */
  look: string;
  lookCaption: string;
  /** second photograph of the first colourway, where one was shot */
  alternate?: string;
  signature?: boolean;
  isNew?: boolean;
}

export const CATEGORIES: Array<{ id: CategoryId; name: string; french: string }> = [
  { id: 'coats', name: 'Coats', french: 'Manteaux' },
  { id: 'tailoring', name: 'Tailoring', french: 'Tailleur' },
  { id: 'dresses', name: 'Dresses', french: 'Robes' },
  { id: 'knitwear', name: 'Knitwear', french: 'Maille' },
  { id: 'bags', name: 'Handbags', french: 'Sacs' },
  { id: 'shoes', name: 'Footwear', french: 'Souliers' },
  { id: 'accessories', name: 'Accessories', french: 'Accessoires' },
];

const BORDEAUX = '#5b1422';
const NOIR = '#151112';
const IVOIRE = '#efe5d3';
const CHAMPAGNE = '#c9aa76';
const AMBRE = '#7c4a22';

const c = (id: string, name: string, hex: string, image: string): Colour => ({ id, name, hex, image: `/images/${image}` });

const WOMEN_RTW = ['34', '36', '38', '40', '42', '44'];
const MEN_RTW = ['44', '46', '48', '50', '52', '54'];
const KNIT = ['XS', 'S', 'M', 'L', 'XL'];
const WOMEN_SHOES = ['35', '36', '37', '38', '39', '40', '41'];
const MEN_SHOES = ['40', '41', '42', '43', '44', '45', '46'];
export const ONE_SIZE = 'Unique';

export const PRODUCTS: Product[] = [
  {
    id: 'manteau-elan',
    ref: 'ME 64 0101',
    name: 'Le Manteau Élan',
    kind: 'Double-faced wool and cashmere wrap coat',
    category: 'coats',
    wearer: 'women',
    price: 3400,
    colours: [
      c('bordeaux', 'Bordeaux', BORDEAUX, 'coat-elan-bordeaux'),
      c('noir', 'Noir', NOIR, 'coat-elan-noir'),
      c('ivoire', 'Ivoire', IVOIRE, 'coat-elan-ivoire'),
    ],
    sizes: WOMEN_RTW,
    soldOut: ['34'],
    sizeSystem: 'French sizing',
    description:
      'The coat the house is named for. Two layers of wool and cashmere are split, turned and closed by hand so that it needs no lining, and falls from the shoulder in one unbroken line.',
    details: ['Wide notched lapels and a dropped shoulder', 'Self-tie belt held by hand-worked loops', 'Mid-calf length with deep side pockets', 'Unlined, with every seam closed by hand'],
    materials: '90% virgin wool, 10% cashmere. Woven in Biella, made in Paris.',
    look: '/images/hero-2',
    lookCaption: 'Look 01, photographed in the salon, rue de Varenne',
    alternate: '/images/coat-elan-bordeaux-2',
    signature: true,
    isNew: true,
  },
  {
    id: 'robe-minuit',
    ref: 'ME 64 0214',
    name: 'La Robe Minuit',
    kind: 'Column gown in silk crêpe',
    category: 'dresses',
    wearer: 'women',
    price: 2850,
    colours: [c('noir', 'Noir', NOIR, 'robe-minuit-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'robe-minuit-bordeaux')],
    sizes: WOMEN_RTW,
    sizeSystem: 'French sizing',
    description:
      'A long line of silk crêpe cut on the bias, with a plunging neckline held by a draped waist. It is made to move at walking pace and to be noticed a moment late.',
    details: ['Deep V neckline with a softly draped waist', 'Long sleeves with a covered-button cuff', 'Floor length with a small train', 'Fully lined in silk'],
    materials: '100% silk crêpe, silk habotai lining. Made in Paris.',
    look: '/images/campaign-salon',
    lookCaption: 'Look 14, before the show, salon doré',
    signature: true,
  },
  {
    id: 'robe-aurore',
    ref: 'ME 64 0219',
    name: 'La Robe Aurore',
    kind: 'Silk satin gown with a gathered skirt',
    category: 'dresses',
    wearer: 'women',
    price: 4200,
    colours: [c('ivoire', 'Ivoire', IVOIRE, 'robe-aurore-ivoire'), c('champagne', 'Champagne', CHAMPAGNE, 'robe-aurore-champagne')],
    sizes: WOMEN_RTW,
    soldOut: ['44'],
    sizeSystem: 'French sizing',
    description:
      'The opening look of the collection. A fitted bodice meets eleven metres of duchesse satin gathered into a pointed waist, with a train that follows a step behind.',
    details: ['Bateau neckline and long fitted sleeves', 'Pointed basque waist with hand-set gathers', 'Full skirt with a sweeping train', 'Concealed side fastening'],
    materials: '100% silk duchesse satin. Made to order in Paris, six weeks.',
    look: '/images/hero-1',
    lookCaption: 'Look 01, the opening of The Art of Being',
    isNew: true,
  },
  {
    id: 'tailleur-rive-gauche',
    ref: 'ME 64 0305',
    name: 'Le Tailleur Rive Gauche',
    kind: 'Tailored trouser suit in wool grain de poudre',
    category: 'tailoring',
    wearer: 'women',
    price: 2900,
    colours: [c('ivoire', 'Ivoire', IVOIRE, 'tailleur-rivegauche-ivoire'), c('noir', 'Noir', NOIR, 'tailleur-rivegauche-noir')],
    sizes: WOMEN_RTW,
    sizeSystem: 'French sizing',
    description:
      'A strong shoulder, a long lapel and a trouser that breaks once over the shoe. The jacket is canvassed by hand, so it keeps its line and gradually learns yours.',
    details: ['Single-breasted jacket with peak lapels', 'Full floating canvas, hand-padded collar', 'High-waisted wide-leg trouser with a pressed crease', 'Sold as a suit'],
    materials: '100% virgin wool grain de poudre, cupro lining. Made in Paris.',
    look: '/images/campaign-duo',
    lookCaption: 'Looks 08 and 22, the long sofa',
  },
  {
    id: 'col-roule-seine',
    ref: 'ME 64 0410',
    name: 'Le Col Roulé Seine',
    kind: 'Fine-gauge cashmere rollneck',
    category: 'knitwear',
    wearer: 'women',
    price: 690,
    colours: [c('ivoire', 'Ivoire', IVOIRE, 'knit-seine-ivoire'), c('bordeaux', 'Bordeaux', BORDEAUX, 'knit-seine-bordeaux')],
    sizes: KNIT,
    sizeSystem: 'International sizing',
    description: 'Knitted in one piece from two-ply cashmere so that there is no seam at the shoulder. The first layer of every look in the collection.',
    details: ['Fully fashioned, seamless shoulder', 'Folded rollneck', 'Ribbed cuff and hem', 'Slightly relaxed fit'],
    materials: '100% Mongolian cashmere, 2-ply. Knitted in the Scottish Borders.',
    look: '/images/women-salon',
    lookCaption: 'Look 05, by the north window',
  },
  {
    id: 'pardessus-montaigne',
    ref: 'ME 64 1102',
    name: 'Le Pardessus Montaigne',
    kind: 'Double-breasted overcoat in brushed wool',
    category: 'coats',
    wearer: 'men',
    price: 3600,
    colours: [c('noir', 'Noir', NOIR, 'overcoat-montaigne-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'overcoat-montaigne-bordeaux')],
    sizes: MEN_RTW,
    soldOut: ['54'],
    sizeSystem: 'French sizing',
    description: 'A long overcoat with a wide peak lapel that can be worn open or closed to the neck. Heavy enough for January, cut to be forgotten once it is on.',
    details: ['Six-button double-breasted front', 'Collar that stands when turned up', 'Half-belt and deep centre vent', 'Full canvas, horn buttons'],
    materials: '100% brushed virgin wool, 620 g. Bemberg lining. Made in Paris.',
    look: '/images/men-colonnade',
    lookCaption: 'Look 17, the colonnade, eight in the morning',
    signature: true,
  },
  {
    id: 'costume-saint-honore',
    ref: 'ME 64 1207',
    name: 'Le Costume Saint-Honoré',
    kind: 'Two-piece suit in Super 130s wool',
    category: 'tailoring',
    wearer: 'men',
    price: 3100,
    colours: [c('noir', 'Noir', NOIR, 'suit-sainthonore-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'suit-sainthonore-bordeaux')],
    sizes: MEN_RTW,
    sizeSystem: 'French sizing',
    description: 'The house suit: a natural shoulder, a two-button front and a trouser with a single pleat. Lighter than it looks, and built to be worn hard.',
    details: ['Single-breasted, two-button jacket', 'Natural shoulder, full floating canvas', 'Single-pleat trouser with side adjusters', 'Hand-finished buttonholes'],
    materials: '100% Super 130s virgin wool. Made in Paris.',
    look: '/images/hero-3',
    lookCaption: 'Look 31, the walnut room, after dark',
    signature: true,
    isNew: true,
  },
  {
    id: 'blouson-vendome',
    ref: 'ME 64 1118',
    name: 'Le Blouson Vendôme',
    kind: 'Suede blouson with a knitted hem',
    category: 'coats',
    wearer: 'men',
    price: 2700,
    colours: [c('bordeaux', 'Bordeaux', BORDEAUX, 'blouson-vendome-bordeaux'), c('noir', 'Noir', NOIR, 'blouson-vendome-noir')],
    sizes: MEN_RTW,
    sizeSystem: 'French sizing',
    description: 'The weekend answer to the overcoat. Goat suede, soft enough to fold, with a two-way zip and a collar that sits flat.',
    details: ['Two-way zip in brushed palladium', 'Knitted wool hem and cuffs', 'Two welt pockets, one inside pocket', 'Unlined body, lined sleeves'],
    materials: '100% goat suede, wool trims. Made in France.',
    look: '/images/men-seated',
    lookCaption: 'Look 26, the reading chair',
  },
  {
    id: 'maille-marais',
    ref: 'ME 64 1412',
    name: 'La Maille Marais',
    kind: 'Cashmere crewneck sweater',
    category: 'knitwear',
    wearer: 'men',
    price: 780,
    colours: [
      c('bordeaux', 'Bordeaux', BORDEAUX, 'knit-marais-bordeaux'),
      c('ivoire', 'Ivoire', IVOIRE, 'knit-marais-ivoire'),
      c('noir', 'Noir', NOIR, 'knit-marais-noir'),
    ],
    sizes: KNIT,
    sizeSystem: 'International sizing',
    description: 'A four-ply crewneck with enough weight to be worn alone. The one piece our tailors take home.',
    details: ['Four-ply cashmere, fully fashioned', 'Ribbed crew collar, cuff and hem', 'Regular fit', 'Hand-linked seams'],
    materials: '100% Mongolian cashmere, 4-ply. Knitted in the Scottish Borders.',
    look: '/images/men-seated',
    lookCaption: 'Look 26, the reading chair',
  },
  {
    id: 'sac-arche',
    ref: 'ME 64 2001',
    name: 'Le Sac Arche',
    kind: 'Top-handle bag in smooth calfskin',
    category: 'bags',
    wearer: 'women',
    price: 2650,
    colours: [c('bordeaux', 'Bordeaux', BORDEAUX, 'bag-arche-bordeaux'), c('noir', 'Noir', NOIR, 'bag-arche-noir'), c('ivoire', 'Ivoire', IVOIRE, 'bag-arche-ivoire')],
    sizes: [ONE_SIZE],
    sizeSystem: 'One size',
    description: 'Drawn from the doorway of the first atelier. A single arch in box calf, built over a wooden form and stitched by one artisan from first cut to last knot.',
    details: ['Single rolled handle', 'Brushed champagne-gold hardware', 'Suede-lined, one slip pocket', '24 × 18 × 9 cm'],
    materials: 'French box calfskin, goat suede lining. Made in the Maison’s leather atelier.',
    look: '/images/women-detail',
    lookCaption: 'Carried with look 05',
    signature: true,
    isNew: true,
  },
  {
    id: 'pochette-lune',
    ref: 'ME 64 2010',
    name: 'La Pochette Lune',
    kind: 'Crescent evening clutch in silk satin',
    category: 'bags',
    wearer: 'women',
    price: 1250,
    colours: [c('champagne', 'Champagne', CHAMPAGNE, 'clutch-lune-champagne'), c('noir', 'Noir', NOIR, 'clutch-lune-noir')],
    sizes: [ONE_SIZE],
    sizeSystem: 'One size',
    description: 'A crescent of duchesse satin on a polished frame. It holds a phone, a key and one good lipstick, which is all an evening should require.',
    details: ['Polished frame with a bead clasp', 'Silk satin over a rigid shell', 'Satin lining', '22 × 11 × 4 cm'],
    materials: '100% silk satin, brass frame. Made in Paris.',
    look: '/images/campaign-stairs',
    lookCaption: 'Carried with look 29',
  },
  {
    id: 'cabas-seine',
    ref: 'ME 64 2016',
    name: 'Le Cabas Seine',
    kind: 'Tote in grained calfskin',
    category: 'bags',
    wearer: 'all',
    price: 2100,
    colours: [c('noir', 'Noir', NOIR, 'tote-seine-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'tote-seine-bordeaux')],
    sizes: [ONE_SIZE],
    sizeSystem: 'One size',
    description: 'An unlined tote cut from a single hide, with rolled handles long enough for the shoulder. It softens with every season and never loses its base.',
    details: ['Rolled handles, 22 cm drop', 'Unlined, raw-edge interior', 'Removable zipped pouch', '38 × 30 × 16 cm'],
    materials: 'Full-grain grained calfskin. Made in the Maison’s leather atelier.',
    look: '/images/cat-bags',
    lookCaption: 'The leather atelier, still life',
  },
  {
    id: 'escarpin-ligne',
    ref: 'ME 64 3003',
    name: 'L’Escarpin Ligne',
    kind: 'Pointed slingback pump',
    category: 'shoes',
    wearer: 'women',
    price: 890,
    colours: [c('bordeaux', 'Bordeaux', BORDEAUX, 'pump-ligne-bordeaux'), c('noir', 'Noir', NOIR, 'pump-ligne-noir'), c('ivoire', 'Ivoire', IVOIRE, 'pump-ligne-ivoire')],
    sizes: WOMEN_SHOES,
    soldOut: ['35', '41'],
    sizeSystem: 'European sizing',
    description: 'One drawn line from toe to heel. A slim slingback on a 65 mm heel that is sculpted, not stacked, and balanced to be worn from morning to midnight.',
    details: ['65 mm sculpted heel', 'Elasticated slingback with a small buckle', 'Leather sole and lining', 'Fits true to size'],
    materials: 'Patent or smooth calfskin, leather sole. Made in Italy.',
    look: '/images/cat-shoes',
    lookCaption: 'Look 11, the burgundy stair',
    signature: true,
  },
  {
    id: 'botte-cavaliere',
    ref: 'ME 64 3011',
    name: 'La Botte Cavalière',
    kind: 'Knee-high riding boot',
    category: 'shoes',
    wearer: 'women',
    price: 1450,
    colours: [c('noir', 'Noir', NOIR, 'boot-cavaliere-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'boot-cavaliere-bordeaux')],
    sizes: WOMEN_SHOES,
    sizeSystem: 'European sizing',
    description: 'A straight shaft, an almond toe and a 30 mm heel. Cut from a single piece of polished calf with no visible fastening.',
    details: ['30 mm stacked leather heel', 'Pull-on, straight shaft', 'Blake-stitched leather sole', 'Fits true to size'],
    materials: 'Polished calfskin, leather sole and lining. Made in Italy.',
    look: '/images/coat-elan-bordeaux-2',
    lookCaption: 'Worn with Le Manteau Élan',
  },
  {
    id: 'mocassin-palais',
    ref: 'ME 64 3104',
    name: 'Le Mocassin Palais',
    kind: 'Penny loafer in polished calfskin',
    category: 'shoes',
    wearer: 'men',
    price: 950,
    colours: [c('noir', 'Noir', NOIR, 'loafer-palais-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'loafer-palais-bordeaux')],
    sizes: MEN_SHOES,
    soldOut: ['46'],
    sizeSystem: 'European sizing',
    description: 'A loafer with a slim sole and a low vamp, hand-sewn at the apron and polished to a deep glaze that only improves with wear.',
    details: ['Hand-sewn apron', 'Blake construction, slim leather sole', 'Unlined vamp', 'Fits half a size large'],
    materials: 'Polished calfskin, leather sole. Made in Italy.',
    look: '/images/suit-sainthonore-bordeaux',
    lookCaption: 'Worn with Le Costume Saint-Honoré',
    signature: true,
  },
  {
    id: 'carre-elan',
    ref: 'ME 64 4002',
    name: 'Le Carré Élan',
    kind: 'Silk twill scarf, 90 cm',
    category: 'accessories',
    wearer: 'all',
    price: 390,
    colours: [c('bordeaux', 'Bordeaux', BORDEAUX, 'scarf-elan-bordeaux'), c('ivoire', 'Ivoire', IVOIRE, 'scarf-elan-ivoire')],
    sizes: [ONE_SIZE],
    sizeSystem: '90 × 90 cm',
    description: 'A square of heavy silk twill in the house colours, hand-rolled at the edge. Worn at the neck, on a handle, or folded into a jacket pocket.',
    details: ['Screen-printed in Lyon', 'Hand-rolled edges', '90 × 90 cm', 'Presented in the burgundy box'],
    materials: '100% silk twill. Printed in Lyon.',
    look: '/images/cat-accessories',
    lookCaption: 'The accessories of the season',
    signature: true,
  },
  {
    id: 'ceinture-arche',
    ref: 'ME 64 4011',
    name: 'La Ceinture Arche',
    kind: 'Calfskin belt with an arch buckle',
    category: 'accessories',
    wearer: 'all',
    price: 480,
    colours: [c('noir', 'Noir', NOIR, 'belt-arche-noir'), c('bordeaux', 'Bordeaux', BORDEAUX, 'belt-arche-bordeaux')],
    sizes: ['75', '80', '85', '90', '95'],
    sizeSystem: 'Length in cm',
    description: 'A 25 mm belt in smooth calf with the house arch as its buckle, cast in brass and finished in champagne gold.',
    details: ['25 mm width', 'Arch buckle in champagne-gold brass', 'Painted edges, five holes', 'Calfskin lining'],
    materials: 'Smooth calfskin, brass buckle. Made in France.',
    look: '/images/cat-accessories',
    lookCaption: 'The accessories of the season',
  },
  {
    id: 'lunettes-opera',
    ref: 'ME 64 4020',
    name: 'Les Lunettes Opéra',
    kind: 'Oversized acetate sunglasses',
    category: 'accessories',
    wearer: 'all',
    price: 420,
    colours: [c('noir', 'Noir', NOIR, 'sunglasses-opera-noir'), c('ambre', 'Ambre', AMBRE, 'sunglasses-opera-ambre')],
    sizes: [ONE_SIZE],
    sizeSystem: 'One size',
    description: 'A square, generous frame in hand-polished acetate. Dark enough for the front row, light enough to forget.',
    details: ['Hand-polished Italian acetate', 'Category 3 lenses, full UV protection', 'Five-barrel hinges', 'Presented in a calfskin case'],
    materials: 'Cellulose acetate, mineral lenses. Made in Italy.',
    look: '/images/cat-accessories',
    lookCaption: 'The accessories of the season',
  },
  {
    id: 'gants-opera',
    ref: 'ME 64 4031',
    name: 'Les Gants Opéra',
    kind: 'Long lambskin gloves',
    category: 'accessories',
    wearer: 'women',
    price: 350,
    colours: [c('bordeaux', 'Bordeaux', BORDEAUX, 'gloves-opera-bordeaux'), c('noir', 'Noir', NOIR, 'gloves-opera-noir')],
    sizes: ['6.5', '7', '7.5', '8'],
    sizeSystem: 'Glove sizing',
    description: 'Cut from a single lambskin and sewn inside out so that no seam shows. Long enough to reach under a coat sleeve.',
    details: ['Three hand-stitched points', 'Silk lining', 'Length 34 cm', 'Cut and sewn in Millau'],
    materials: 'Lambskin, silk lining. Made in Millau.',
    look: '/images/cat-accessories',
    lookCaption: 'The accessories of the season',
  },
];

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const productById = (id: string | undefined) => (id ? BY_ID.get(id) : undefined);

export const SIGNATURE = ['manteau-elan', 'sac-arche', 'robe-minuit', 'costume-saint-honore', 'escarpin-ligne', 'pardessus-montaigne', 'carre-elan', 'mocassin-palais']
  .map((id) => BY_ID.get(id)!)
  .filter(Boolean);

/** Ready-to-wear, as opposed to leather goods and accessories. */
export const isRtw = (p: Product) => ['coats', 'tailoring', 'dresses', 'knitwear'].includes(p.category);

export const categoryName = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.name ?? id;

const EUR = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const formatPrice = (value: number) => EUR.format(value);

export const wearerLabel = (w: Wearer) => (w === 'women' ? 'Women' : w === 'men' ? 'Men' : 'Women & Men');
