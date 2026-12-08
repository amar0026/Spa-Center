import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '@/theme';
import { Text } from './Text';

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const Divider = ({ color = colors.divider }: { color?: string }) => (
  <View style={{ height: 1, backgroundColor: color }} />
);

export function StatusChip({ status }: { status: 'Completed' | 'Pending' | 'Failed' }) {
  const map = {
    Completed: { bg: colors.greenSoft, fg: colors.greenText },
    Pending: { bg: '#FFE7A8', fg: '#7A5200' },
    Failed: { bg: '#FFC9C9', fg: '#8A0000' },
  }[status];
  return (
    <View style={[styles.chip, { backgroundColor: map.bg }]}>
      <Text weight="bold" size={14} color={map.fg}>{status}</Text>
    </View>
  );
}

export function Checkbox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={styles.checkbox}
    >
      {checked ? <Ionicons name="checkmark" size={24} color={colors.orange} /> : null}
    </Pressable>
  );
}

export function OrDivider({ label = 'Or continue with' }: { label?: string }) {
  return (
    <View style={styles.or}>
      <View style={styles.orLine} />
      <Text weight="semibold" size={20} fit>{label}</Text>
      <View style={styles.orLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, ...shadow },
  chip: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  checkbox: { width: 30, height: 30, borderWidth: 1.5, borderColor: colors.black, alignItems: 'center', justifyContent: 'center', borderRadius: 3 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  orLine: { flex: 1, height: 2, backgroundColor: colors.border },
});
