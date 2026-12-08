import type { PaymentMethod } from '@/lib/types';

/**
 * Payment gateway placeholder.
 * Plug in the Razorpay / Cashfree / PhonePe SDK here (needs an Expo Dev Build; native SDKs do not run in Expo Go)
 * or fetch an order_id from your backend and open a hosted-checkout WebView.
 * On success return the gateway payment reference; the backend must verify it before crediting the wallet.
 */
export async function startPayment(_p: { amount: number; method: PaymentMethod; description: string }) {
  await new Promise((r) => setTimeout(r, 900));
  return { ok: true as const, reference: `PAY${Date.now()}` };
}
