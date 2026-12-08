/**
 * Offline mock backend. Active when EXPO_PUBLIC_USE_MOCK=true.
 * Data is saved in AsyncStorage, so it survives app restarts.
 * Demo login: john.doe@gmail.com / Password@123
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokenStorage } from '@/lib/storage';
import { RENEWAL_PRICES, tierInfo } from '@/lib/catalog';
import { addYears, normalizeMobile } from '@/lib/format';
import type { AuthResult, Order, PaymentMethod, Tier, User, Wallet } from '@/lib/types';
import { ApiError } from './errors';

type StoredUser = User & { password: string };
type DB = { users: StoredUser[]; wallets: Record<string, Wallet>; seq: number };

const DB_KEY = 'mv_mock_db_v1';
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
let cache: DB | null = null;

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

function seed(): DB {
  const demo: StoredUser = {
    id: 'u_demo',
    name: 'John Doe',
    email: 'john.doe@gmail.com',
    mobile: '9632587410',
    avatar: null,
    memberId: 'MBR102345',
    memberSince: '2025-01-15T10:00:00.000Z',
    emailReceipts: true,
    password: 'Password@123',
  };
  const wallet: Wallet = {
    balance: 4250,
    membership: { tier: 'gold', validTill: new Date(Date.now() + 120 * 86400000).toISOString() },
    transactions: [
      { id: 't2', kind: 'credit', title: 'Balance Added', amount: 1000, date: daysAgo(1) },
      { id: 't1', kind: 'debit', title: 'Purchase Deduction', amount: 500, date: daysAgo(3) },
    ],
    orders: [
      { id: 'MBR12840', type: 'membership', title: 'Gold Membership', amount: 1999, date: daysAgo(2), status: 'Completed', paymentMode: 'UPI', tier: 'gold' },
      { id: 'MBR12839', type: 'topup', title: 'Balance Top-up', amount: 1000, date: daysAgo(9), status: 'Completed', paymentMode: 'UPI' },
      { id: 'MBR12838', type: 'voucher', title: '500 Voucher', amount: 500, date: daysAgo(14), status: 'Completed', paymentMode: 'Wallet', voucherCode: 'VCH-8K2M4Q' },
    ],
  };
  return { users: [demo], wallets: { [demo.id]: wallet }, seq: 12841 };
}

async function load(): Promise<DB> {
  if (cache) return cache;
  const raw = await AsyncStorage.getItem(DB_KEY);
  cache = raw ? (JSON.parse(raw) as DB) : seed();
  return cache;
}
const save = async (db: DB) => AsyncStorage.setItem(DB_KEY, JSON.stringify(db));
const publicUser = ({ password: _p, ...u }: StoredUser): User => u;

async function session() {
  const db = await load();
  const token = await tokenStorage.get();
  const user = db.users.find((u) => `mock-${u.id}` === token);
  if (!user) throw new ApiError('Your session has expired. Please log in again', 401);
  return { db, user, wallet: db.wallets[user.id] };
}

function newWallet(): Wallet {
  return { balance: 0, membership: null, transactions: [], orders: [] };
}

function createUser(db: DB, p: { name: string; email: string; mobile: string; password: string }): StoredUser {
  const user: StoredUser = {
    id: `u_${Date.now()}`,
    name: p.name,
    email: p.email.toLowerCase(),
    mobile: normalizeMobile(p.mobile),
    avatar: null,
    memberId: `MBR${100000 + db.users.length * 7 + Math.floor(Math.random() * 6)}`,
    memberSince: new Date().toISOString(),
    emailReceipts: true,
    password: p.password,
  };
  db.users.push(user);
  db.wallets[user.id] = newWallet();
  return user;
}

const result = (u: StoredUser): AuthResult => ({ token: `mock-${u.id}`, user: publicUser(u) });

function addOrder(db: DB, w: Wallet, o: Omit<Order, 'id' | 'date' | 'status'>): Order {
  const order: Order = { ...o, id: `MBR${db.seq++}`, date: new Date().toISOString(), status: 'Completed' };
  w.orders.unshift(order);
  return order;
}

function debit(db: DB, w: Wallet, amount: number, title: string) {
  if (w.balance < amount) throw new ApiError('Insufficient balance. Please add balance first.', 402);
  w.balance -= amount;
  w.transactions.unshift({ id: `t${Date.now()}`, kind: 'debit', title, amount, date: new Date().toISOString() });
}

export const mock = {
  async login(p: { identifier: string; password: string }) {
    await wait();
    const db = await load();
    const id = p.identifier.trim().toLowerCase();
    const user = db.users.find((u) => u.email === id || u.mobile === normalizeMobile(id));
    if (!user || user.password !== p.password) throw new ApiError('Incorrect email/mobile or password', 401);
    return result(user);
  },
  async register(p: { name: string; email: string; mobile: string; password: string }) {
    await wait();
    const db = await load();
    if (db.users.some((u) => u.email === p.email.toLowerCase())) throw new ApiError('An account with this email already exists', 409);
    if (db.users.some((u) => u.mobile === normalizeMobile(p.mobile))) throw new ApiError('An account with this mobile number already exists', 409);
    const user = createUser(db, p);
    await save(db);
    return result(user);
  },
  async google(_idToken: string) {
    await wait();
    const db = await load();
    let user = db.users.find((u) => u.email === 'google.user@gmail.com');
    if (!user) user = createUser(db, { name: 'Google User', email: 'google.user@gmail.com', mobile: '9000000000', password: 'google' });
    await save(db);
    return result(user);
  },
  async me() {
    const { user } = await session();
    return publicUser(user);
  },
  async forgotPassword(_identifier: string) {
    await wait();
    return { ok: true };
  },
  async changePassword(p: { current: string; next: string }) {
    await wait();
    const { db, user } = await session();
    if (user.password !== p.current) throw new ApiError('Current password is incorrect', 400);
    user.password = p.next;
    await save(db);
    return { ok: true };
  },
  async updateProfile(p: { name: string; email: string; mobile: string; avatar?: string | null }) {
    await wait();
    const { db, user } = await session();
    const email = p.email.toLowerCase();
    const mobile = normalizeMobile(p.mobile);
    if (db.users.some((u) => u.id !== user.id && (u.email === email || u.mobile === mobile)))
      throw new ApiError('This email or mobile number is already used by another account', 409);
    Object.assign(user, { name: p.name.trim(), email, mobile, avatar: p.avatar ?? user.avatar });
    await save(db);
    return publicUser(user);
  },
  async setEmailReceipts(value: boolean) {
    const { db, user } = await session();
    user.emailReceipts = value;
    await save(db);
    return publicUser(user);
  },
  async wallet() {
    const { wallet } = await session();
    return wallet;
  },
  async addBalance(amount: number, method: PaymentMethod) {
    await wait();
    const { db, wallet } = await session();
    wallet.balance += amount;
    wallet.transactions.unshift({ id: `t${Date.now()}`, kind: 'credit', title: 'Balance Added', amount, date: new Date().toISOString() });
    const order = addOrder(db, wallet, { type: 'topup', title: 'Balance Top-up', amount, paymentMode: method });
    await save(db);
    return order;
  },
  async buyMembership(tier: Tier) {
    await wait();
    const { db, wallet } = await session();
    const plan = tierInfo(tier);
    debit(db, wallet, plan.price, 'Purchase Deduction');
    wallet.membership = { tier, validTill: addYears(new Date().toISOString(), 1) };
    const order = addOrder(db, wallet, { type: 'membership', title: plan.name, amount: plan.price, paymentMode: 'Wallet', tier });
    await save(db);
    return order;
  },
  async renewMembership(years: 1 | 2 | 3) {
    await wait();
    const { db, wallet } = await session();
    if (!wallet.membership) throw new ApiError('Buy a membership before renewing', 400);
    const tier = wallet.membership.tier;
    const price = RENEWAL_PRICES[tier][years];
    debit(db, wallet, price, 'Purchase Deduction');
    const now = new Date().toISOString();
    const base = wallet.membership.validTill > now ? wallet.membership.validTill : now;
    wallet.membership = { tier, validTill: addYears(base, years) };
    const order = addOrder(db, wallet, {
      type: 'membership',
      title: `${tierInfo(tier).name} Renewal`,
      amount: price,
      paymentMode: 'Wallet',
      tier,
      renewal: true,
    });
    await save(db);
    return order;
  },
  async buyVoucher(amount: number) {
    await wait();
    const { db, wallet } = await session();
    debit(db, wallet, amount, 'Purchase Deduction');
    const code = `VCH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const order = addOrder(db, wallet, { type: 'voucher', title: `${amount} Voucher`, amount, paymentMode: 'Wallet', voucherCode: code });
    await save(db);
    return order;
  },
  async emailReceipt(_orderId: string) {
    await wait(300);
    return { ok: true };
  },
  async enquiry(_p: { type: string; message: string }) {
    await wait();
    return { ok: true };
  },
};

