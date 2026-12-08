import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Radio } from '@/components/Radio';
import { Crown } from '@/components/icons';
import { Divider } from '@/components/Misc';
import { RENEWAL_PRICES, tierInfo } from '@/lib/catalog';
import { formatDate, formatINR } from '@/lib/format';
import { purchase } from '@/lib/purchase';
import { useWallet } from '@/store/walletStore';
import { colors, radius, shadow } from '@/theme';

const YEARS = [1, 2, 3] as const;

export default function Renew() {
  const router = useRouter();
  const wallet = useWallet((s) => s.wallet);
  const renew = useWallet((s) => s.renew);
  const [years, setYears] = useState<1 | 2 | 3>(1);
  const [busy, setBusy] = useState(false);
  const m = wallet?.membership;

  if (!m) {
    return (
      <Screen title="Renew Membership" footer={<Button title="Buy Membership" onPress={() => router.replace('/buy')} />}>
        <View style={{ alignItems: 'center', marginTop: 60 }}>
          <Crown size={90} color={colors.border} />
          <Text weight="bold" size={22} align="center" style={{ marginTop: 14 }}>You need a membership to renew</Text>
        </View>
      </Screen>
    );
  }

  const prices = RENEWAL_PRICES[m.tier];
  const pay = async () => {
    setBusy(true);
    await purchase({ router, balance: wallet?.balance ?? 0, amount: prices[years], title: `Renew for ${years} year${years > 1 ? 's' : ''}`, action: () => renew(years) });
    setBusy(false);
  };

  return (
    <Screen title="Renew Membership" footer={<Button title="Renew Now" onPress={pay} loading={busy} />}>
      <View style={styles.current}>
        <View style={styles.currentTop}>
          <Crown size={84} color={colors.orange} />
          <View style={{ flex: 1 }}>
            <Text weight="extrabold" size={17} fit>Your Current Membership</Text>
            <Text weight="bold" size={20} fit>{tierInfo(m.tier).name}</Text>
          </View>
        </View>
        <Divider />
        <View style={styles.validRow}>
          <Text weight="semibold" size={21}>Valid Till</Text>
          <Text weight="extrabold" size={21} fit style={{ flexShrink: 1 }}>{formatDate(m.validTill)}</Text>
        </View>
      </View>

      <Text weight="extrabold" size={24} fit style={{ marginTop: 30, marginBottom: 6 }}>Renew for Another</Text>
      {YEARS.map((y) => (
        <Pressable key={y} onPress={() => setYears(y)} style={styles.option}>
          <Radio selected={years === y} color={colors.navy} />
          <Text weight="extrabold" size={24} style={{ flex: 1, marginLeft: 16 }}>{y} Year{y > 1 ? 's' : ''}</Text>
          <Text weight="extrabold" size={24} fit>{formatINR(prices[y])}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  current: { backgroundColor: colors.orangeSoft, borderRadius: radius.lg, paddingHorizontal: 22, paddingTop: 20, ...shadow },
  currentTop: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingBottom: 18 },
  validRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 18 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
});
