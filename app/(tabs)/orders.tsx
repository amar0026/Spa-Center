import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Segmented } from '@/components/Segmented';
import { StatusChip } from '@/components/Misc';
import { OrderIcon } from '@/components/OrderIcon';
import { formatDate, formatINR } from '@/lib/format';
import { useWallet } from '@/store/walletStore';
import { colors, radius, shadow } from '@/theme';

const FILTERS = ['All', 'Membership', 'Voucher'] as const;

export default function Orders() {
  const router = useRouter();
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  useFocusEffect(useCallback(() => void refresh().catch(() => {}), [refresh]));

  const orders = useMemo(() => {
    const all = wallet?.orders ?? [];
    if (filter === 'All') return all;
    return all.filter((o) => o.type === filter.toLowerCase());
  }, [wallet, filter]);

  return (
    <Screen title="Order History" inTabs onBack={() => router.replace('/')}>
      <Segmented options={FILTERS} value={filter} onChange={setFilter} />
      <View style={{ marginTop: 22, gap: 16 }}>
        {orders.length === 0 ? (
          <Text size={17} color={colors.muted} align="center" style={{ marginTop: 40 }}>No orders yet.</Text>
        ) : (
          orders.map((o) => (
            <Pressable key={o.id} onPress={() => router.push(`/receipt?id=${o.id}`)} style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}>
              <View style={styles.iconBox}><OrderIcon order={o} /></View>
              <View style={{ flex: 1 }}>
                <Text weight="extrabold" size={19} fit>{o.title}</Text>
                <Text weight="extrabold" size={21} fit>{formatINR(o.amount)}</Text>
                <View style={styles.bottom}>
                  <Text weight="medium" size={15} fit style={{ flexShrink: 1, marginRight: 8 }}>{formatDate(o.date)}</Text>
                  <StatusChip status={o.status} />
                </View>
              </View>
            </Pressable>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, gap: 12, ...shadow },
  iconBox: { width: 64, alignItems: 'center', justifyContent: 'center' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
});
