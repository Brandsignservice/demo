export type CardId = 'flow' | 'onyx' | 'atlas';

export interface CardInfo {
  id: CardId;
  name: string;
  kind: 'Virtual' | 'Physical' | 'Business';
  blurb: string;
  /** every number here is invented: the 9xxx range is not issued by any card network */
  number: string;
  expiry: string;
  cvc: string;
  perks: string[];
  material: string;
}

export const CARDS: CardInfo[] = [
  {
    id: 'flow',
    name: 'Flow',
    kind: 'Virtual',
    blurb: 'Lives in your phone. Made for online payments and subscriptions you can pause in a tap.',
    number: '9042 1800 5571 4821',
    expiry: '09/29',
    cvc: '317',
    perks: ['Ready the moment you sign up', 'One-tap subscription pause', 'Disposable numbers for one-off buys'],
    material: 'Digital · no plastic',
  },
  {
    id: 'onyx',
    name: 'Onyx',
    kind: 'Physical',
    blurb: 'A weighted metal card for everyday spending, with every control still in the app.',
    number: '9042 1800 2206 7730',
    expiry: '03/30',
    cvc: '584',
    perks: ['Brushed recycled steel', 'Freeze and unfreeze instantly', 'Numberless front, details in-app'],
    material: 'Recycled steel · 16 g',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    kind: 'Business',
    blurb: 'For the work side of your money: separate limits, clean exports and receipts in one place.',
    number: '9042 1877 9014 1906',
    expiry: '11/28',
    cvc: '902',
    perks: ['Separate business limits', 'Receipt capture on every payment', 'Team cards on the Business plan'],
    material: 'Bio-based polymer',
  },
];

export const cardInfo = (id: CardId) => CARDS.find((c) => c.id === id)!;
export const last4 = (id: CardId) => cardInfo(id).number.slice(-4);
