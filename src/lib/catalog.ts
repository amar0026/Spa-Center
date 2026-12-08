import { colors } from '@/theme';
import type { Tier } from './types';

export const MEMBERSHIPS: { tier: Tier; name: string; price: number; color: string }[] = [
  { tier: 'silver', name: 'Silver Membership', price: 999, color: colors.silver },
  { tier: 'gold', name: 'Gold Membership', price: 1999, color: colors.gold },
  { tier: 'platinum', name: 'Platinum Membership', price: 2999, color: colors.platinum },
];

export const tierInfo = (t: Tier) => MEMBERSHIPS.find((m) => m.tier === t)!;

export const RENEWAL_PRICES: Record<Tier, Record<1 | 2 | 3, number>> = {
  silver: { 1: 999, 2: 1899, 3: 2699 },
  gold: { 1: 1999, 2: 3699, 3: 5299 },
  platinum: { 1: 2999, 2: 5599, 3: 7999 },
};

export const VOUCHERS: { amount: number; validity: string; color: string }[] = [
  { amount: 500, validity: 'Valid for 6 Months', color: colors.orange },
  { amount: 1000, validity: 'Valid for 12 Months', color: colors.pink },
  { amount: 2000, validity: 'Valid for 12 Months', color: colors.orange },
];

export const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export const PAYMENT_METHODS: { key: 'UPI' | 'Card' | 'NetBanking' | 'Wallet'; label: string }[] = [
  { key: 'UPI', label: 'UPI' },
  { key: 'Card', label: 'Credit / Debit Card' },
  { key: 'NetBanking', label: 'Net Banking' },
  { key: 'Wallet', label: 'Wallet' },
];

export const ENQUIRY_TYPES = [
  'Membership Related',
  'Voucher Related',
  'Payment Related',
  'Balance Related',
  'Other',
];

export const SPENDING_FILTERS = ['This Month', 'Last 3 Months', 'This Year', 'All Time'] as const;
