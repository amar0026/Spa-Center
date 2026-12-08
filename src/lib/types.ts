export type Tier = 'silver' | 'gold' | 'platinum';
export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'Wallet';

export type User = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  avatar?: string | null;
  memberId: string;
  memberSince: string; // ISO date
  emailReceipts: boolean;
};

export type Membership = { tier: Tier; validTill: string } | null;

export type Txn = {
  id: string;
  kind: 'credit' | 'debit';
  title: string;
  amount: number;
  date: string; // ISO
};

export type Order = {
  id: string; // e.g. MBR12840
  type: 'membership' | 'voucher' | 'topup';
  title: string;
  amount: number;
  date: string; // ISO
  status: 'Completed' | 'Pending' | 'Failed';
  paymentMode: PaymentMethod;
  tier?: Tier;
  voucherCode?: string;
  renewal?: boolean;
};

export type Wallet = {
  balance: number;
  membership: Membership;
  transactions: Txn[];
  orders: Order[];
};

export type AuthResult = { token: string; user: User };
