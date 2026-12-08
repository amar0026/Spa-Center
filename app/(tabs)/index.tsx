import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Wallet3D, Crown } from '@/components/icons';
import { formatINR, formatMonthYear } from '@/lib/format';
import { notify } from '@/lib/ui';
import { useAuth } from '@/store/authStore';
import { useWallet } from '@/store/walletStore';
import { colors, radius, shadow } from '@/theme';

type Tile = { label: string; href: string; icon: React.ReactNode };

export default function Home() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);

  useFocusEffect(
    useCallback(() => {
      void refresh().catch(() => {});
    }, [refresh]),
  );

  const tiles: Tile[] = [
    { label: 'Buy\nMembership', href: '/buy', icon: <Crown size={64} /> },
    { label: 'Buy\nVoucher', href: '/buy?tab=voucher', icon: <MaterialCommunityIcons name="ticket-percent" size={64} color="#B91C1C" /> },
    { label: 'My Orders', href: '/orders', icon: <MaterialCommunityIcons name="package-variant-closed" size={60} color="#3B9AE1" /> },
    { label: 'Spending\nHistory', href: '/spending', icon: <MaterialCommunityIcons name="signal-cellular-3" size={60} color={colors.orange} /> },
    { label: 'Enquiry', href: '/enquiry', icon: <Ionicons name="chatbubble-ellipses-outline" size={58} color={colors.orange} /> },
    { label: 'Renew\nMembership', href: '/renew', icon: <Ionicons name="sync-circle-outline" size={64} color="#F77FD6" /> },
  ];

  return (
    <Screen inTabs>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text weight="extrabold" size={28} fit>Hi, {user?.name ?? 'Member'} 👋</Text>
          {user ? <Text weight="semibold" size={20} color={colors.navy} fit>Member Since {formatMonthYear(user.memberSince)}</Text> : null}
        </View>
        <Pressable onPress={() => notify('Notifications', 'You have no new notifications.')} hitSlop={10} accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={40} color={colors.black} />
          <View style={styles.dot} />
        </Pressable>
      </View>

      <Pressable onPress={() => router.push('/balance')} style={styles.balance}>
        <View style={{ flex: 1, paddingRight: 100 }}>
          <Text weight="bold" size={22} color={colors.white} fit>Membership Balance</Text>
          <Text weight="extrabold" size={46} color={colors.white} fit style={{ marginTop: 4 }}>{formatINR(wallet?.balance ?? 0)}</Text>
        </View>
        <View style={styles.walletImg}><Wallet3D size={84} /></View>
        <Pressable onPress={() => router.push('/add-balance')} style={styles.addBtn}>
          <Text weight="extrabold" size={21} color={colors.orange} fit>Add Balance +</Text>
        </Pressable>
      </Pressable>

      <View style={styles.grid}>
        {tiles.map((t) => (
          <Pressable key={t.label} onPress={() => router.push(t.href)} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}>
            {t.icon}
            <Text weight="bold" size={19} align="center" style={{ marginTop: 6 }} numberOfLines={2}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', marginTop: -6 },
  dot: { position: 'absolute', top: 2, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#F00' },
  balance: { backgroundColor: colors.navy, borderRadius: radius.xl, padding: 20, marginTop: 28, minHeight: 160, flexDirection: 'row' },
  walletImg: { position: 'absolute', right: 18, top: 14 },
  addBtn: { position: 'absolute', right: 14, bottom: 14, backgroundColor: colors.white, paddingHorizontal: 18, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 28 },
  tile: { width: '47.5%', minHeight: 120, backgroundColor: colors.white, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', padding: 12, ...shadow },
});
