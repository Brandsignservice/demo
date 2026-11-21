export type FinishId = 'obsidian' | 'ember' | 'lunar';

export interface Finish {
  id: FinishId;
  name: string;
  index: string;
  material: string;
  strapName: string;
  description: string;
  price: string;
  /** 3D material values */
  caseColor: number;
  caseRoughness: number;
  bezelColor: number;
  bezelRoughness: number;
  strapColor: number;
  strapSheen: number;
  buckleColor: number;
  /** CSS swatch gradient + ambient glow used in the UI */
  swatch: string;
  glow: string;
  image: string;
}

export const FINISHES: Record<FinishId, Finish> = {
  ember: {
    id: 'ember',
    name: 'Ember',
    index: '01',
    material: 'Natural Grade 5 Titanium',
    strapName: 'Solar Orange FKM band',
    description:
      'Raw, bead-blasted titanium against a band the colour of re-entry. The signature NEXORA finish — unapologetic, unmistakable.',
    price: '$1,290',
    caseColor: 0xa9a7a2,
    caseRoughness: 0.36,
    bezelColor: 0xc4c2be,
    bezelRoughness: 0.16,
    strapColor: 0xf24a0c,
    strapSheen: 0xff9a5c,
    buckleColor: 0xb4b2ad,
    swatch: 'linear-gradient(135deg, #ff7a33 0%, #f24a0c 48%, #a9a7a2 52%, #6f6e6b 100%)',
    glow: 'rgba(255, 90, 31, 0.34)',
    image: '/images/finish-ember.webp',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    index: '02',
    material: 'Black DLC Titanium',
    strapName: 'Carbon Black FKM band',
    description:
      'Diamond-like carbon, vapour-deposited over titanium until light itself slows down. Stealth, with one orange tell.',
    price: '$1,390',
    caseColor: 0x202124,
    caseRoughness: 0.4,
    bezelColor: 0x2b2c30,
    bezelRoughness: 0.2,
    strapColor: 0x17171a,
    strapSheen: 0x55565c,
    buckleColor: 0x26272a,
    swatch: 'linear-gradient(135deg, #3a3b40 0%, #17171a 48%, #0b0b0c 52%, #000 100%)',
    glow: 'rgba(160, 165, 178, 0.2)',
    image: '/images/finish-obsidian.webp',
  },
  lunar: {
    id: 'lunar',
    name: 'Lunar',
    index: '03',
    material: 'Polished Grade 5 Titanium',
    strapName: 'Bone White FKM band',
    description:
      'Hand-polished to a liquid mirror, paired with a band in pale regolith. Quiet luxury that still catches every room.',
    price: '$1,490',
    caseColor: 0xeceef1,
    caseRoughness: 0.33,
    bezelColor: 0xf4f5f7,
    bezelRoughness: 0.13,
    strapColor: 0xd9d5cc,
    strapSheen: 0xffffff,
    buckleColor: 0xe6e8ec,
    swatch: 'linear-gradient(135deg, #ffffff 0%, #d9d5cc 48%, #c4c7cc 52%, #8b8e94 100%)',
    glow: 'rgba(214, 220, 232, 0.26)',
    image: '/images/finish-lunar.webp',
  },
};

export const FINISH_ORDER: FinishId[] = ['ember', 'obsidian', 'lunar'];
