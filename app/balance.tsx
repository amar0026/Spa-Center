import { useCallback } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { WalletIcon } from '@/components/icons';
import { formatDateTime, formatINR } from '@/lib/format';
import { useWallet } from '@/store/walletStore';
import { colors, radius } from '@/theme';

export default function Balance() {
  const router = useRouter();
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);
  useFocusEffect(useCallback(() => void refresh().catch(() => {}), [refresh]));

  const recent = (wallet?.transactions ?? []).slice(0, 5);

  return (
    <Screen title="My Balance">
      <View style={{ alignItems: 'center' }}>
        <WalletIcon size={130} />
        <Text weight="extrabold" size={52} color={colors.ink} fit style={{ marginTop: 20, maxWidth: '100%' }}>{formatINR(wallet?.balance ?? 0)}</Text>
        <Text weight="semibold" size={28} fit>Membership Balance</Text>
      </View>

      <View style={styles.actions}>
        <Button title="Add Balance" onPress={() => router.push('/add-balance')} style={{ flex: 1 }} />
        <Button title="Balance History" variant="outline" onPress={() => router.push('/spending')} style={{ flex: 1 }} />
      </View>

      <View style={styles.listHead}>
        <Text weight="extrabold" size={24} color={colors.ink} fit style={{ flexShrink: 1 }}>Recent Transaction</Text>
        <Pressable onPress={() => router.push('/spending')} hitSlop={8}>
          <Text weight="bold" size={18} color={colors.orange}>View All</Text>
        </Pressable>
      </View>

      {recent.length === 0 ? (
        <Text size={17} color={colors.muted} align="center" style={{ marginTop: 24 }}>No transactions yet.</Text>
      ) : (
        recent.map((t) => {
          const credit = t.kind === 'credit';
          return (
            <View key={t.id} style={styles.txn}>
              <View style={[styles.circle, { backgroundColor: credit ? '#E6F4EA' : '#FDECEC' }]}>
                <Ionicons name={credit ? 'arrow-up' : 'arrow-down'} size={30} color={credit ? colors.green : colors.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text weight="extrabold" size={20} color={colors.ink} fit>{t.title}</Text>
                <Text weight="medium" size={15} color={colors.muted} fit>{formatDateTime(t.date)}</Text>
              </View>
              <Text weight="extrabold" size={21} color={credit ? colors.green : colors.red} fit>{credit ? '+' : '-'}{formatINR(t.amount)}</Text>
            </View>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 14, marginTop: 28 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 34, marginBottom: 8 },
  txn: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  circle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
