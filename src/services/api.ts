import axios, { AxiosError } from 'axios';
import { config } from '@/lib/config';
import { tokenStorage } from '@/lib/storage';
import type { AuthResult, Order, PaymentMethod, Tier, User, Wallet } from '@/lib/types';
import { ApiError } from './errors';
import { mock } from './mockServer';

/** REST client. Used when mock mode is off (EXPO_PUBLIC_USE_MOCK=false). */
const http = axios.create({ baseURL: config.apiUrl, timeout: 15000 });

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

http.interceptors.request.use(async (req) => {
  const token = await tokenStorage.get();
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

http.interceptors.response.use(
  (r) => r,
  (err: AxiosError<{ message?: string }>) => {
    const status = err.response?.status ?? 0;
    if (status === 401 && err.config?.url && !err.config.url.startsWith('/auth/')) onUnauthorized?.();
    const message = err.response?.data?.message ?? (err.code === 'ECONNABORTED' ? 'The request timed out' : 'Network error. Please check your internet connection');
    return Promise.reject(new ApiError(message, status));
  },
);

const run = <T>(m: () => Promise<T>, real: () => Promise<{ data: T }>) =>
  config.useMock ? m() : real().then((r) => r.data);

export const authApi = {
  login: (p: { identifier: string; password: string }) =>
    run<AuthResult>(() => mock.login(p), () => http.post('/auth/login', p)),
  register: (p: { name: string; email: string; mobile: string; password: string }) =>
    run<AuthResult>(() => mock.register(p), () => http.post('/auth/register', p)),
  google: (idToken: string) =>
    run<AuthResult>(() => mock.google(idToken), () => http.post('/auth/google', { idToken })),
  me: () => run<User>(() => mock.me(), () => http.get('/me')),
  forgotPassword: (identifier: string) =>
    run(() => mock.forgotPassword(identifier), () => http.post('/auth/forgot-password', { identifier })),
  changePassword: (p: { current: string; next: string }) =>
    run(() => mock.changePassword(p), () => http.post('/me/change-password', p)),
  updateProfile: (p: { name: string; email: string; mobile: string; avatar?: string | null }) =>
    run<User>(
      () => mock.updateProfile(p),
      () => {
        const form = new FormData();
        form.append('name', p.name);
        form.append('email', p.email);
        form.append('mobile', p.mobile);
        if (p.avatar && !p.avatar.startsWith('http')) {
          // @ts-expect-error React Native FormData file shape
          form.append('avatar', { uri: p.avatar, name: 'avatar.jpg', type: 'image/jpeg' });
        }
        return http.put('/me', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      },
    ),
  setEmailReceipts: (value: boolean) =>
    run<User>(() => mock.setEmailReceipts(value), () => http.patch('/me/preferences', { emailReceipts: value })),
};

export const walletApi = {
  summary: () => run<Wallet>(() => mock.wallet(), () => http.get('/wallet')),
  addBalance: (amount: number, method: PaymentMethod) =>
    run<Order>(() => mock.addBalance(amount, method), () => http.post('/wallet/topup', { amount, method })),
  buyMembership: (tier: Tier) =>
    run<Order>(() => mock.buyMembership(tier), () => http.post('/memberships/buy', { tier })),
  renewMembership: (years: 1 | 2 | 3) =>
    run<Order>(() => mock.renewMembership(years), () => http.post('/memberships/renew', { years })),
  buyVoucher: (amount: number) =>
    run<Order>(() => mock.buyVoucher(amount), () => http.post('/vouchers/buy', { amount })),
  emailReceipt: (orderId: string) =>
    run(() => mock.emailReceipt(orderId), () => http.post(`/orders/${orderId}/email-receipt`)),
  enquiry: (p: { type: string; message: string }) =>
    run(() => mock.enquiry(p), () => http.post('/enquiries', p)),
};
