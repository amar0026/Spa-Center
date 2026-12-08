import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PaymentMethods } from '@/components/PaymentMethods';
import { WalletIcon } from '@/components/icons';
import { QUICK_AMOUNTS } from '@/lib/catalog';
import { formatINR } from '@/lib/format';
import { notify } from '@/lib/ui';
import { amountSchema } from '@/lib/validation';
import type { PaymentMethod } from '@/lib/types';
import { errorMessage } from '@/services/errors';
import { startPayment } from '@/services/payment';
import { useWallet } from '@/store/walletStore';
import { colors, radius } from '@/theme';

export default function AddBalance() {
  const router = useRouter();
  const wallet = useWallet((s) => s.wallet);
  const addBalance = useWallet((s) => s.addBalance);
  const [text, setText] = useState('1000');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const amount = Number(text.replace(/[^\d]/g, ''));

  const submit = async () => {
    const parsed = amountSchema.safeParse(amount);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    setError(undefined);
    try {
      setBusy(true);
      const pay = await startPayment({ amount, method, description: 'Wallet top-up' });
      if (!pay.ok) throw new Error('Payment was not completed');
      const order = await addBalance(amount, method);
      router.replace(`/receipt?id=${order.id}`);
    } catch (e) {
      notify('Could not add balance', errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Add Balance" footer={<Button title="Add Balance" onPress={submit} loading={busy} />}>
      <View style={styles.current}>
        <WalletIcon size={72} />
        <View style={{ flex: 1 }}>
          <Text weight="semibold" size={21} fit>Current Balance</Text>
          <Text weight="extrabold" size={32} fit>{formatINR(wallet?.balance ?? 0)}</Text>
        </View>
      </View>

      <Text weight="semibold" size={22} style={{ marginTop: 22, marginBottom: 8 }}>Enter Amount</Text>
      <Input
        prefix="₹"
        keyboardType="number-pad"
        value={amount ? amount.toLocaleString('en-IN') : ''}
        onChangeText={(v) => setText(v)}
        error={error}
        placeholder="0"
        maxLength={9}
      />
      <View style={styles.chips}>
        {QUICK_AMOUNTS.map((a) => {
          const active = a === amount;
          return (
            <Pressable key={a} onPress={() => setText(String(a))} style={[styles.chip, active && styles.chipActive]}>
              <Text weight="semibold" size={18} color={active ? colors.white : colors.black} fit>{formatINR(a)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text weight="bold" size={20} style={{ marginTop: 24, marginBottom: 8 }}>Select Payment Method</Text>
      <PaymentMethods value={method} onChange={setMethod} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  current: { flexDirection: 'row', alignItems: 'center', gap: 20, backgroundColor: colors.orangeSoft, borderRadius: radius.lg, padding: 22 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, height: 48, paddingHorizontal: 4, borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: colors.orange, borderColor: colors.orange },
});
