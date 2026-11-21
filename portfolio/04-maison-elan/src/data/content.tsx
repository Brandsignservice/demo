import type { ReactNode } from 'react';
import type { CategoryId } from './products';
import type { Notice } from '../context/Shop';

/** Editorial content of the home page. Everything about the Maison is fictional. */

export const SEASON = 'Autumn–Winter 2026';
export const COLLECTION_NO = 'Collection Nº 64';

export const NAV: Array<{ label: string; to: string }> = [
  { label: 'Collection', to: '/#collection' },
  { label: 'Women', to: '/#women' },
  { label: 'Men', to: '/#men' },
  { label: 'Campaign', to: '/#campaign' },
  { label: 'Maison', to: '/#maison' },
  { label: 'Atelier', to: '/#atelier' },
];

export interface HeroSlide {
  image: string;
  mobile: string;
  /** colour of the type set over the photograph */
  tone: 'light' | 'dark';
  look: string;
  piece: string;
  productId: string;
  alt: string;
  /** where the subject sits, for object-position on unusual screens */
  position: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/images/hero-1',
    mobile: '/images/hero-1-m',
    tone: 'light',
    look: 'Look 01',
    piece: 'La Robe Aurore',
    productId: 'robe-aurore',
    alt: 'A woman in a long ivory silk gown with a sweeping train, photographed in profile against a deep burgundy backdrop.',
    position: '62% 50%',
  },
  {
    image: '/images/hero-2',
    mobile: '/images/hero-2-m',
    tone: 'dark',
    look: 'Look 07',
    piece: 'Le Manteau Élan',
    productId: 'manteau-elan',
    alt: 'A woman in a long burgundy wool coat standing in an empty Parisian salon with ivory panelled walls.',
    position: '70% 50%',
  },
  {
    image: '/images/hero-3',
    mobile: '/images/hero-3-m',
    tone: 'light',
    look: 'Look 31',
    piece: 'Le Costume Saint-Honoré',
    productId: 'costume-saint-honore',
    alt: 'A man in black evening tailoring standing in a walnut-panelled salon at night.',
    position: '62% 50%',
  },
];

export interface CategoryTile {
  id: CategoryId;
  no: string;
  name: string;
  french: string;
  line: string;
  image: string;
  alt: string;
}

export const COLLECTION_TILES: CategoryTile[] = [
  { id: 'coats', no: '01', name: 'Coats', french: 'Manteaux', line: 'Double-faced wool, cut long', image: '/images/cat-coats', alt: 'A model in a belted burgundy wool wrap coat and black boots.' },
  { id: 'tailoring', no: '02', name: 'Tailoring', french: 'Tailleur', line: 'A strong shoulder, a long line', image: '/images/cat-tailoring', alt: 'A man in a black double-breasted suit seated on a gilt chair in a panelled salon.' },
  { id: 'dresses', no: '03', name: 'Dresses', french: 'Robes', line: 'Silk crêpe and duchesse satin', image: '/images/cat-dresses', alt: 'A woman in a black open-back silk gown walking away through a Parisian salon.' },
  { id: 'bags', no: '04', name: 'Handbags', french: 'Sacs', line: 'Box calf, built over wooden forms', image: '/images/cat-bags', alt: 'Three leather handbags in burgundy, ivory and black displayed on plaster plinths.' },
  { id: 'accessories', no: '05', name: 'Accessories', french: 'Accessoires', line: 'Silk, lambskin, acetate, brass', image: '/images/cat-accessories', alt: 'A silk scarf, sunglasses, a leather belt, gloves and gold earrings laid out on linen.' },
  { id: 'shoes', no: '06', name: 'Footwear', french: 'Souliers', line: 'One drawn line from toe to heel', image: '/images/cat-shoes', alt: 'A woman in burgundy patent slingback pumps descending a burgundy carpeted stair.' },
];

export interface CampaignFrame {
  image: string;
  no: string;
  title: string;
  caption: string;
  alt: string;
  tone: 'light' | 'dark';
}

export const CAMPAIGN_FRAMES: CampaignFrame[] = [
  { image: '/images/campaign-salon', no: 'I', title: 'Before the show', caption: 'Salon doré, six in the evening. The chairs are set and the room is still ours.', alt: 'A model in a black velvet gown walking through a gilded salon lined with empty gilt chairs.', tone: 'light' },
  { image: '/images/campaign-portrait', no: 'II', title: 'The collar', caption: 'Turned up against nothing in particular. A coat is also a way of standing.', alt: 'Profile portrait of a woman with auburn hair, the collar of her burgundy coat turned up.', tone: 'dark' },
  { image: '/images/campaign-duo', no: 'III', title: 'The long sofa', caption: 'Two people, one afternoon, nothing to prove to each other.', alt: 'A woman in an ivory suit and a man in a burgundy knit seated at either end of a burgundy velvet sofa.', tone: 'dark' },
  { image: '/images/campaign-stairs', no: 'IV', title: 'The descent', caption: 'Eleven metres of satin and a staircase that has seen every house collection since 1962.', alt: 'A woman in a champagne satin gown descending a sweeping stone staircase.', tone: 'dark' },
  { image: '/images/campaign-motion', no: 'V', title: 'The turn', caption: 'What a dress is for, in the end: the half-second after you move.', alt: 'Black and white photograph of a woman spinning in a long pleated black gown, hair flying.', tone: 'dark' },
];

export const CRAFT_CHAPTERS = [
  {
    no: 'I',
    title: 'La matière',
    english: 'The cloth',
    image: '/images/craft-cloth',
    alt: 'Bolts of burgundy, ivory and black cloth stacked on oak shelves in the atelier store room.',
    body: 'Every collection begins in the cloth room. We buy from eleven mills, most of them for three generations, and we buy early: a coat cloth rests for a full season before it is cut, so that it has finished moving before it becomes a shoulder.',
    figure: '11',
    unit: 'mills, most for three generations',
  },
  {
    no: 'II',
    title: 'La coupe',
    english: 'The cut',
    image: '/images/craft-cut',
    alt: 'A cutter guiding tailor’s shears through ivory wool on a wooden cutting table.',
    body: 'A pattern is drawn on kraft paper, corrected on the body, and drawn again. Our head cutter keeps the shears she was given on her first day. Nothing is cut by machine, because a machine cannot feel a cloth pull against the grain.',
    figure: '214',
    unit: 'pattern pieces in one tailored jacket',
  },
  {
    no: 'III',
    title: 'La main',
    english: 'The hand',
    image: '/images/craft-hand',
    alt: 'A tailor hand-stitching the lapel of a burgundy wool jacket with basting thread.',
    body: 'A lapel is padded with several thousand stitches that nobody will ever see. They are why it rolls instead of folding, and why it still rolls in twenty years. One tailor makes one jacket, from the first basting to the last buttonhole.',
    figure: '62',
    unit: 'hours of handwork in Le Manteau Élan',
  },
  {
    no: 'IV',
    title: 'La finition',
    english: 'The finish',
    image: '/images/craft-leather',
    alt: 'An artisan saddle-stitching the handle of a burgundy calfskin handbag.',
    body: 'Leather goods are saddle-stitched with two needles and one waxed thread, so that a seam cannot run. Edges are dyed, sanded and dyed again, five times. Then the piece is signed inside by the person who made it.',
    figure: '5',
    unit: 'coats of edge paint, sanded between each',
  },
];

export const TIMELINE = [
  { year: '1962', text: 'Hélène Élan opens a three-room atelier at 9, rue de Varenne, behind an arched burgundy door.' },
  { year: '1974', text: 'The first double-faced coat, cut without a lining. It has been in every collection since.' },
  { year: '1991', text: 'The leather atelier opens two floors below the salon. Le Sac Arche follows the doorway.' },
  { year: '2026', text: 'Collection Nº 64, The Art of Being, is shown where it was made: in the salon.' },
];

const P = ({ children }: { children: ReactNode }) => <p>{children}</p>;

export const CONCEPT_NOTE =
  'MAISON ÉLAN is a fictional fashion house, created as a design and engineering concept. The pieces, prices and people shown here do not exist, and nothing can be ordered.';

/** Dialog content for the links that would lead to service pages in a real store. */
export const NOTICES: Record<string, Notice> = {
  checkout: {
    eyebrow: 'Concept storefront',
    title: 'This is where checkout would begin.',
    body: (
      <>
        <P>MAISON ÉLAN is a concept storefront. Your bag works exactly as it would in a real boutique, but no payment is taken, no details are collected and nothing will be shipped.</P>
        <P>Your selection is kept in this browser only, so you can keep exploring.</P>
      </>
    ),
  },
  delivery: {
    eyebrow: 'Customer care',
    title: 'Delivery & returns',
    body: (
      <>
        <P>In the world of the Maison, every order travels by courier in the burgundy box, with complimentary delivery and thirty days to return it.</P>
        <P>In this concept storefront nothing is shipped, so there is nothing to return.</P>
      </>
    ),
  },
  care: {
    eyebrow: 'Customer care',
    title: 'Care & repairs',
    body: (
      <>
        <P>Wool and cashmere should rest for a day between wearings and be brushed, not washed. Silk prefers a specialist cleaner. Box calf wants a soft cloth and nothing else.</P>
        <P>The atelier repairs anything it has made, for as long as the piece exists. In this concept, that promise is part of the story.</P>
      </>
    ),
  },
  sizes: {
    eyebrow: 'Customer care',
    title: 'Size guide',
    body: (
      <>
        <P>Ready-to-wear follows French sizing. For women, FR 36 corresponds to UK 8, US 4 and IT 40. For men, FR 48 corresponds to UK and US 38 and IT 48.</P>
        <P>Shoes follow European sizing. Knitwear runs from XS to XL with a relaxed fit. If you are between sizes, the atelier suggests the larger one for coats and the smaller one for tailoring.</P>
      </>
    ),
  },
  contact: {
    eyebrow: 'Contact',
    title: 'The salon is open by appointment.',
    body: (
      <>
        <P>9, rue de Varenne, 75007 Paris. Monday to Saturday, ten until seven.</P>
        <P>Client services: +33 (0)1 00 00 00 64 · salon@maison-elan.example</P>
        <P>The address, number and email are fictional and part of this concept.</P>
      </>
    ),
  },
  appointments: {
    eyebrow: 'Contact',
    title: 'Private appointments',
    body: (
      <>
        <P>Fittings for made-to-order pieces take place in the salon, with the tailor who will make them. Allow ninety minutes and bring the shoes you intend to wear.</P>
        <P>Appointments cannot be booked in this concept storefront.</P>
      </>
    ),
  },
  legal: {
    eyebrow: 'Legal',
    title: 'Legal notice',
    body: (
      <>
        <P>{CONCEPT_NOTE}</P>
        <P>The photographs were art-directed for this project and generated with AI image tools. They do not depict real people or real products. Any resemblance to existing brands or persons is unintended.</P>
      </>
    ),
  },
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy',
    body: (
      <>
        <P>This site sets no cookies and sends nothing to a server. Your bag and wishlist are stored in your own browser, and the newsletter form only checks that the address is well formed.</P>
      </>
    ),
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms of sale',
    body: (
      <>
        <P>There are none, because nothing is for sale. In a real boutique this page would set out prices, payment, delivery and your right to change your mind.</P>
      </>
    ),
  },
  social: {
    eyebrow: 'Follow the Maison',
    title: 'The Maison keeps no social accounts.',
    body: (
      <>
        <P>MAISON ÉLAN is a fictional house, so there is no profile to follow. In a real project these links would open the brand’s channels.</P>
      </>
    ),
  },
};
