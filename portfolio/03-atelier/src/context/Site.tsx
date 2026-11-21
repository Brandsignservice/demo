import { createContext, useContext } from 'react';

export interface SiteValue {
  /** true once the opening curtain has lifted */
  entered: boolean;
  openProject: (id: string) => void;
  openNotice: (kind: 'privacy' | 'terms') => void;
}

export const SiteContext = createContext<SiteValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteContext>');
  return ctx;
}

export const NAV = [
  { id: 'studio', index: '01', label: 'Studio' },
  { id: 'projects', index: '02', label: 'Projects' },
  { id: 'philosophy', index: '03', label: 'Philosophy' },
  { id: 'services', index: '04', label: 'Services' },
  { id: 'materials', index: '05', label: 'Materials' },
  { id: 'featured', index: '07', label: 'Featured' },
  { id: 'contact', index: '08', label: 'Contact' },
] as const;

export interface Project {
  id: string;
  index: string;
  name: string;
  location: string;
  category: string;
  year: string;
  image: string;
  width: number;
  height: number;
  small: number;
  alt: string;
  summary: string;
  facts: Array<[string, string]>;
}

export const PROJECTS: Project[] = [
  {
    id: 'silent',
    index: '01',
    name: 'The Silent Residence',
    location: 'Comporta, Portugal',
    category: 'Minimalist residence',
    year: '2023',
    image: '/images/silent',
    width: 1200,
    height: 1500,
    small: 600,
    alt: 'Two white plaster volumes on a gravel court under a soft overcast sky, a single lit opening and an olive tree.',
    summary:
      'Two lime-plastered volumes and a single olive tree. The house turns its back to the road and opens only to a walled court, so that the loudest thing inside is the light moving across a wall.',
    facts: [
      ['Area', '340 m²'],
      ['Scope', 'Architecture · Interiors'],
      ['Status', 'Completed'],
    ],
  },
  {
    id: 'aurelia',
    index: '02',
    name: 'Villa Aurelia',
    location: 'Puglia, Italy',
    category: 'Mediterranean villa',
    year: '2022',
    image: '/images/aurelia',
    width: 1500,
    height: 1000,
    small: 750,
    alt: 'A clay-plastered Mediterranean villa with an oak pergola casting striped shadows beside a long pool and cypress trees.',
    summary:
      'A farmhouse plan rewritten for long summers: clay-washed walls a metre thick, an oak pergola that combs the midday sun, and a pool laid along the old threshing floor.',
    facts: [
      ['Area', '520 m²'],
      ['Scope', 'Architecture · Landscape'],
      ['Status', 'Completed'],
    ],
  },
  {
    id: 'urban',
    index: '03',
    name: 'The Urban Retreat',
    location: 'Copenhagen, Denmark',
    category: 'Contemporary urban residence',
    year: '2024',
    image: '/images/urban',
    width: 1200,
    height: 1500,
    small: 600,
    alt: 'A narrow three-storey townhouse of charred timber and glass glowing warmly between brick neighbours at dusk.',
    summary:
      'Seven metres wide, three storeys tall. A veil of charred larch gives the street its privacy back, while every floor borrows light from the one above through a single open stair.',
    facts: [
      ['Area', '265 m²'],
      ['Scope', 'Architecture · Interiors'],
      ['Status', 'Completed'],
    ],
  },
  {
    id: 'verde',
    index: '04',
    name: 'Casa Verde',
    location: 'Valle de Bravo, Mexico',
    category: 'Sustainable architecture',
    year: '2021',
    image: '/images/verde',
    width: 1500,
    height: 1000,
    small: 750,
    alt: 'A cedar-clad pavilion with a planted roof and vertical timber fins, set among trees and stepped planters.',
    summary:
      'A cedar pavilion beneath a meadow. The planted roof keeps the house cool without machines; rainwater, cross-ventilation and a timber frame do the rest, quietly.',
    facts: [
      ['Area', '290 m²'],
      ['Scope', 'Architecture · Landscape'],
      ['Status', 'Completed · Net-zero'],
    ],
  },
  {
    id: 'monolith',
    index: '05',
    name: 'The Monolith',
    location: 'Graubünden, Switzerland',
    category: 'Brutalist cultural building',
    year: '2020',
    image: '/images/monolith',
    width: 1200,
    height: 1500,
    small: 600,
    alt: 'A monumental cube of board-marked concrete with deep recessed openings and a cantilevered slab, lit by low sun.',
    summary:
      'A single cast mass, carved rather than assembled. Board-marked concrete records the grain of the larch that formed it, and each opening is cut to frame one mountain.',
    facts: [
      ['Area', '1,150 m²'],
      ['Scope', 'Architecture'],
      ['Status', 'Completed'],
    ],
  },
  {
    id: 'horizon',
    index: '06',
    name: 'The Horizon House',
    location: 'Paros, Greece',
    category: 'Modern coastal residence',
    year: '2025',
    image: '/images/horizon',
    width: 1500,
    height: 1000,
    small: 750,
    alt: 'A glass pavilion seen from its entry court, the lit living room and the evening sea visible straight through it.',
    summary:
      'A glass room between a court and the sea. Arrive from the north and the whole Aegean is already waiting on the other side of the living room.',
    facts: [
      ['Area', '410 m²'],
      ['Scope', 'Architecture · Interiors · Landscape'],
      ['Status', 'Completed'],
    ],
  },
];
