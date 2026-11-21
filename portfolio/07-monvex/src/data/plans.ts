export type PlanId = 'essential' | 'premium' | 'business';
export type Billing = 'monthly' | 'annual';

export interface Plan {
  id: PlanId;
  name: string;
  monthly: number;
  tagline: string;
  features: string[];
  cards: string;
}

export const PLANS: Plan[] = [
  {
    id: 'essential',
    name: 'Essential',
    monthly: 0,
    tagline: 'Everything you need to see your money clearly.',
    features: ['Everyday account and Flow virtual card', 'Real-time balance and notifications', 'Spending categories and search', 'Two savings goals'],
    cards: 'Flow',
  },
  {
    id: 'premium',
    name: 'Premium',
    monthly: 9,
    tagline: 'Smarter tools for people who plan ahead.',
    features: ['Everything in Essential', 'Onyx metal card', 'Automated budgets and insights', 'Unlimited savings goals', 'Monthly analytics and exports'],
    cards: 'Flow + Onyx',
  },
  {
    id: 'business',
    name: 'Business',
    monthly: 29,
    tagline: 'Keep the work side of your money in order.',
    features: ['Everything in Premium', 'Atlas business card', 'Separate business limits', 'Receipt capture and categorised exports', 'Up to five team cards'],
    cards: 'Flow + Onyx + Atlas',
  },
];

export const plan = (id: PlanId) => PLANS.find((p) => p.id === id)!;
/** Annual billing charges ten months for twelve. */
export const annualTotal = (p: Plan) => p.monthly * 10;
export const perMonth = (p: Plan, billing: Billing) => (billing === 'annual' ? annualTotal(p) / 12 : p.monthly);
