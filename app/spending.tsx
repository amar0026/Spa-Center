import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Dropdown } from '@/components/Dropdown';
import { Divider } from '@/components/Misc';
import { SPENDING_FILTERS } from '@/lib/catalog';
import { formatDate, formatINR } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useWallet } from '@/store/walletStore';
import { colors } from '@/theme';

const inRange = (iso: string, filter: string) => {
  const d = new Date(iso);
  const now = new Date();
  switch (filter) {
    case 'This Month':
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    case 'Last 3 Months': {
      const from = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      return d >= from;
    }
    case 'This Year':
      return d.getFullYear() === now.getFullYear();
    default:
      return true;
  }
};

function describe(o: Order) {
  if (o.type === 'voucher') return { title: 'Voucher Purchase', icon: <MaterialCommunityIcons name="ticket-percent" size={40} color="#F57600" /> };
  if (o.type === 'membership')
    return {
      title: o.renewal ? 'Membership Renewal' : 'Membership Purchase',
      icon: <MaterialCommunityIcons name="package-variant-closed" size={38} color="#3B6FD8" />,
    };
  return { title: 'Balance Added', icon: <MaterialCommunityIcons name="package-up" size={38} color="#3B6FD8" /> };
}

export default function Spending() {
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);
  const [filter, setFilter] = useState<string>(SPENDING_FILTERS[0]);
  useFocusEffect(useCallback(() => void refresh().catch(() => {}), [refresh]));

  const items = useMemo(() => (wallet?.orders ?? []).filter((o) => inRange(o.date, filter)), [wallet, filter]);

  return (
    <Screen title="Spending History">
      <Dropdown value={filter} options={SPENDING_FILTERS} onChange={setFilter} />
      <View style={{ marginTop: 22 }}>
        <Divider />
        {items.length === 0 ? (
          <Text size={17} color={colors.muted} align="center" style={{ marginTop: 40 }}>No transactions in this period.</Text>
        ) : (
          items.map((o) => {
            const d = describe(o);
            return (
              <View key={o.id}>
                <View style={styles.row}>
                  <View style={styles.icon}>{d.icon}</View>
                  <View style={{ flex: 1 }}>
                    <Text weight="extrabold" size={20} fit>{d.title}</Text>
                    <Text weight="medium" size={19} fit>{formatDate(o.date)}</Text>
                  </View>
                  <Text weight="extrabold" size={24} fit style={{ maxWidth: 100 }}>{formatINR(o.amount)}</Text>
                </View>
                <Divider />
              </View>
            );
          })
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  icon: { width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
});
