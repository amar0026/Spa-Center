import type { useRouter } from 'expo-router';
import { errorMessage } from '@/services/errors';
import type { Order } from './types';
import { formatINR } from './format';
import { confirm, notify } from './ui';

/**
 * Shared wallet-purchase flow: balance check -> confirm -> API -> receipt screen.
 * Returns the Order on success (and opens the receipt), otherwise null.
 */
type Router = ReturnType<typeof useRouter>;

export async function purchase(opts: {
  router: Router;
  balance: number;
  amount: number;
  title: string;
  action: () => Promise<Order>;
}): Promise<Order | null> {
  const { router, balance, amount, title, action } = opts;

  if (balance < amount) {
    const go = await confirm(
      'Insufficient balance',
      `You need ${formatINR(amount)} but your balance is ${formatINR(balance)}. Would you like to add balance?`,
      'Add Balance',
    );
    if (go) router.push('/add-balance');
    return null;
  }

  const ok = await confirm(`${title}?`, `${formatINR(amount)} will be deducted from your balance.`, 'Pay');
  if (!ok) return null;

  try {
    const order = await action();
    router.replace(`/receipt?id=${order.id}`);
    return order;
  } catch (e) {
    notify('Payment failed', errorMessage(e));
    return null;
  }
}
