import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAYMENT_METHODS } from '@/lib/catalog';
import type { PaymentMethod } from '@/lib/types';
import { colors, radius } from '@/theme';
import { Radio } from './Radio';
import { Text } from './Text';
import { WalletIcon } from './icons';

function Logo({ method }: { method: PaymentMethod }) {
  switch (method) {
    case 'UPI':
      return (
        <View style={styles.upi}>
          <Text weight="extrabold" size={22} color="#5A5A5A" style={{ fontStyle: 'italic' }}>UPI</Text>
        </View>
      );
    case 'Card':
      return <MaterialCommunityIcons name="credit-card" size={40} color="#2196F3" />;
    case 'NetBanking':
      return <MaterialCommunityIcons name="bank-outline" size={40} color={colors.black} />;
    default:
      return <WalletIcon size={36} />;
  }
}

type Props = { value: PaymentMethod; onChange: (m: PaymentMethod) => void };

export function PaymentMethods({ value, onChange }: Props) {
  return (
    <View>
      {PAYMENT_METHODS.map((m) => {
        const active = m.key === value;
        return (
          <Pressable key={m.key} onPress={() => onChange(m.key)} style={[styles.row, active && styles.active]}>
            <Radio selected={active} color="#FFA06A" size={32} />
            <Text weight="semibold" size={21} style={styles.label} fit>{m.label}</Text>
            <Logo method={m.key} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderRadius: radius.md,
  },
  active: { backgroundColor: colors.orangeSoft, borderWidth: 2, borderColor: '#E8B592' },
  label: { flex: 1, marginLeft: 14 },
  upi: { paddingHorizontal: 4 },
});
