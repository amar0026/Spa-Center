import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Crown } from '@/components/icons';
import { Divider } from '@/components/Misc';
import { tierInfo } from '@/lib/catalog';
import { formatDate } from '@/lib/format';
import { useAuth } from '@/store/authStore';
import { useWallet } from '@/store/walletStore';
import { colors, radius, shadow } from '@/theme';

const Row = ({ label, value }: { label: string; value: string }) => (
  <View>
    <View style={styles.row}>
      <Text weight="semibold" size={19} color={colors.white}>{label}</Text>
      <Text weight="semibold" size={19} color={colors.white} fit style={{ flex: 1, textAlign: 'right', marginLeft: 12 }}>{value}</Text>
    </View>
  </View>
);

export default function MembershipCard() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const wallet = useWallet((s) => s.wallet);
  const refresh = useWallet((s) => s.refresh);
  useFocusEffect(useCallback(() => void refresh().catch(() => {}), [refresh]));

  const m = wallet?.membership;

  return (
    <Screen title="Membership Card" inTabs onBack={() => router.replace('/')}>
      {m && user ? (
        <>
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text weight="bold" size={28} color={colors.white} style={{ flex: 1 }} numberOfLines={2}>Digital{'\n'}Membership Card</Text>
              <Crown size={60} />
            </View>
            <Divider color="rgba(255,255,255,0.6)" />
            <Row label="Member ID" value={user.memberId} />
            <Divider color="rgba(255,255,255,0.6)" />
            <Row label="Name" value={user.name} />
            <Divider color="rgba(255,255,255,0.6)" />
            <Row label="Membership" value={`${tierInfo(m.tier).name.replace(' Membership', '')} Member`} />
            <Divider color="rgba(255,255,255,0.6)" />
            <Row label="Valid Till" value={formatDate(m.validTill)} />
          </View>
          <View style={styles.qr}>
            <QRCode value={JSON.stringify({ id: user.memberId, tier: m.tier, till: m.validTill })} size={220} />
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Crown size={90} color={colors.border} />
          <Text weight="bold" size={22} align="center" style={{ marginTop: 14 }}>You have no membership yet</Text>
          <Text size={16} color={colors.muted} align="center" style={{ marginTop: 6, marginBottom: 22 }}>
            Buy a membership to get your digital card.
          </Text>
          <Button title="Buy Membership" onPress={() => router.push('/buy')} style={{ alignSelf: 'stretch' }} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.navy, borderRadius: radius.xl, padding: 20 },
  cardTop: { flexDirection: 'row', alignItems: 'center', paddingBottom: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18 },
  qr: { alignSelf: 'center', backgroundColor: colors.white, padding: 24, borderRadius: radius.md, marginTop: 36, ...shadow },
  empty: { alignItems: 'center', marginTop: 60 },
});
