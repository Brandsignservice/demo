import type { IconName } from '../components/ui/Icon';

export type SpendCategory = 'housing' | 'groceries' | 'dining' | 'transport' | 'shopping' | 'bills' | 'subscriptions' | 'entertainment' | 'health' | 'travel';
/** `income` is money in; `savings` is a move between the account and a goal, never counted as spending. */
export type CategoryId = SpendCategory | 'income' | 'savings';

export const CATEGORIES: Record<CategoryId, { label: string; color: string; icon: IconName }> = {
  housing: { label: 'Housing', color: '#0d3a2a', icon: 'home' },
  groceries: { label: 'Groceries', color: '#10a672', icon: 'cart' },
  dining: { label: 'Dining', color: '#9bc53d', icon: 'cup' },
  transport: { label: 'Transport', color: '#2c8c99', icon: 'transit' },
  shopping: { label: 'Shopping', color: '#e0a04a', icon: 'bag' },
  bills: { label: 'Bills & utilities', color: '#5f7f73', icon: 'bolt' },
  subscriptions: { label: 'Subscriptions', color: '#7fb9a0', icon: 'repeat' },
  entertainment: { label: 'Entertainment', color: '#d9765a', icon: 'ticket' },
  health: { label: 'Health', color: '#3f6b8c', icon: 'heart' },
  travel: { label: 'Travel', color: '#c9b458', icon: 'plane' },
  income: { label: 'Income', color: '#10a672', icon: 'arrowDown' },
  savings: { label: 'Savings transfer', color: '#0a7a52', icon: 'target' },
};

export const SPEND_CATEGORIES: SpendCategory[] = ['housing', 'groceries', 'dining', 'transport', 'shopping', 'bills', 'subscriptions', 'entertainment', 'health', 'travel'];
export const isSpend = (c: CategoryId): c is SpendCategory => c !== 'income' && c !== 'savings';
