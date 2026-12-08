import { create } from 'zustand';
import { authApi } from '@/services/api';
import { tokenStorage } from '@/lib/storage';
import type { AuthResult, User } from '@/lib/types';
import { useWallet } from './walletStore';

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthState = {
  status: Status;
  user: User | null;
  bootstrap: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  register: (p: { name: string; email: string; mobile: string; password: string }) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  setUser: (u: User) => void;
  logout: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => {
  const accept = async ({ token, user }: AuthResult) => {
    await tokenStorage.set(token);
    set({ user, status: 'signedIn' });
  };

  return {
    status: 'loading',
    user: null,

    bootstrap: async () => {
      const token = await tokenStorage.get();
      if (!token) return set({ status: 'signedOut', user: null });
      try {
        set({ user: await authApi.me(), status: 'signedIn' });
      } catch {
        await tokenStorage.clear();
        set({ status: 'signedOut', user: null });
      }
    },

    login: async (identifier, password) => accept(await authApi.login({ identifier, password })),
    register: async (p) => accept(await authApi.register(p)),
    googleLogin: async (idToken) => accept(await authApi.google(idToken)),
    setUser: (user) => set({ user }),

    logout: async () => {
      await tokenStorage.clear();
      useWallet.getState().reset();
      set({ user: null, status: 'signedOut' });
    },
  };
});
