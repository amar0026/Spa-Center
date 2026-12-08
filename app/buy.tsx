import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Segmented';
import { Radio } from '@/components/Radio';
import { Crown, VoucherIcon } from '@/components/icons';
import { MEMBERSHIPS, VOUCHERS, tierInfo } from '@/lib/catalog';
import { formatINR } from '@/lib/format';
import { purchase } from '@/lib/purchase';
import type { Tier } from '@/lib/types';
import { useWallet } from '@/store/walletStore';
import { colors, radius, shadow } from '@/theme';

const TABS = ['Membership', 'Voucher'] as const;

export default function Buy() {
  const router = useRouter();
  const { tab: initial } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<(typeof TABS)[number]>(initial === 'voucher' ? 'Voucher' : 'Membership');
  const [tier, setTier] = useState<Tier>('gold');
  const [busy, setBusy] = useState<string | null>(null);
  const wallet = useWallet((s) => s.wallet);
  const buyMembership = useWallet((s) => s.buyMembership);
  const buyVoucher = useWallet((s) => s.buyVoucher);
  const balance = wallet?.balance ?? 0;

  const payMembership = async () => {
    const plan = tierInfo(tier);
    setBusy('membership');
    await purchase({ router, balance, amount: plan.price, title: `Buy ${plan.name}`, action: () => buyMembership(tier) });
    setBusy(null);
  };

  const payVoucher = async (amount: number) => {
    setBusy(`v${amount}`);
    await purchase({ router, balance, amount, title: `Buy ₹${amount} Voucher`, action: () => buyVoucher(amount) });
    setBusy(null);
  };

  return (
    <Screen
      title={tab === 'Membership' ? 'Buy Membership' : 'Buy Voucher'}
      footer={tab === 'Membership' ? <Button title="Proceed to Pay" onPress={payMembership} loading={busy === 'membership'} /> : undefined}
    >
      <Segmented options={TABS} value={tab} onChange={setTab} />

      <View style={{ marginTop: 22, gap: 16 }}>
        {tab === 'Membership'
          ? MEMBERSHIPS.map((m) => {
              const active = m.tier === tier;
              return (
                <Pressable key={m.tier} onPress={() => setTier(m.tier)} style={[styles.plan, active && styles.planActive]}>
                  <Radio selected={active} />
                  <Crown tier={m.tier} size={58} />
                  <View style={{ flex: 1 }}>
                    <Text weight="extrabold" size={19} fit>{m.name}</Text>
                    <Text weight="semibold" size={20} fit>{formatINR(m.price)} / year</Text>
                  </View>
                </Pressable>
              );
            })
          : VOUCHERS.map((v) => (
              <View key={v.amount} style={styles.voucher}>
                <View style={styles.vTop}>
                  <View style={styles.vIcon}><VoucherIcon size={44} color={v.color} /></View>
                  <View style={{ flex: 1 }}>
                    <Text weight="extrabold" size={24} fit>{formatINR(v.amount)} Voucher</Text>
                    <Text weight="medium" size={18} fit>{v.validity}</Text>
                  </View>
                </View>
                <View style={styles.vBottom}>
                  <Text weight="extrabold" size={34} fit style={{ flex: 1, marginRight: 12 }}>{formatINR(v.amount)}</Text>
                  <Pressable onPress={() => payVoucher(v.amount)} disabled={!!busy} style={[styles.buy, !!busy && { opacity: 0.6 }]}>
                    <Text weight="semibold" size={20} color={colors.white} fit>{busy === `v${v.amount}` ? 'Please wait…' : 'Buy Now'}</Text>
                  </Pressable>
                </View>
              </View>
            ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: radius.lg, padding: 18, borderWidth: 2, borderColor: 'transparent', ...shadow },
  planActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orange },
  voucher: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow },
  vTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  vIcon: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
  vBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingHorizontal: 8 },
  buy: { backgroundColor: '#F57600', paddingHorizontal: 24, minWidth: 130, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
