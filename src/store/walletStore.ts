import { create } from 'zustand';
import { walletApi } from '@/services/api';
import type { Order, PaymentMethod, Tier, Wallet } from '@/lib/types';

type WalletState = {
  wallet: Wallet | null;
  loading: boolean;
  refresh: () => Promise<void>;
  addBalance: (amount: number, method: PaymentMethod) => Promise<Order>;
  buyMembership: (tier: Tier) => Promise<Order>;
  renew: (years: 1 | 2 | 3) => Promise<Order>;
  buyVoucher: (amount: number) => Promise<Order>;
  reset: () => void;
};

export const useWallet = create<WalletState>((set, get) => {
  const after = async (p: Promise<Order>) => {
    const order = await p;
    await get().refresh();
    return order;
  };

  return {
    wallet: null,
    loading: false,

    refresh: async () => {
      set({ loading: true });
      try {
        set({ wallet: await walletApi.summary() });
      } finally {
        set({ loading: false });
      }
    },

    addBalance: (amount, method) => after(walletApi.addBalance(amount, method)),
    buyMembership: (tier) => after(walletApi.buyMembership(tier)),
    renew: (years) => after(walletApi.renewMembership(years)),
    buyVoucher: (amount) => after(walletApi.buyVoucher(amount)),
    reset: () => set({ wallet: null, loading: false }),
  };
});
