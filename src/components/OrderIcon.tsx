import { StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Order } from '@/lib/types';
import { colors } from '@/theme';
import { Crown, VoucherIcon } from './icons';

export function OrderIcon({ order, size = 54 }: { order: Order; size?: number }) {
  if (order.type === 'membership') return <Crown tier={order.tier} size={size} />;
  if (order.type === 'voucher') return <VoucherIcon size={size} color={colors.pink} />;
  return <MaterialCommunityIcons name="currency-inr" size={size * 0.7} color={colors.black} style={styles.rupee} />;
}

const styles = StyleSheet.create({
  rupee: { borderWidth: 3, borderColor: colors.black, borderRadius: 40, padding: 6, overflow: 'hidden' },
});
