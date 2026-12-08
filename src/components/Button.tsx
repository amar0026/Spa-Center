import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';
import { Text } from './Text';

type Variant = 'primary' | 'outline' | 'navy' | 'dark-outline';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const bg: Record<Variant, { box: ViewStyle; text: string }> = {
  primary: { box: { backgroundColor: colors.orange, borderColor: '#B9B9B9', borderWidth: 2 }, text: colors.white },
  outline: { box: { backgroundColor: colors.white, borderColor: colors.orange, borderWidth: 2 }, text: colors.ink },
  navy: { box: { backgroundColor: colors.navy, borderColor: colors.navy, borderWidth: 2 }, text: colors.white },
  'dark-outline': { box: { backgroundColor: colors.white, borderColor: colors.black, borderWidth: 1.5 }, text: colors.black },
};

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: Props) {
  const v = bg[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      style={({ pressed }) => [styles.base, v.box, off && styles.off, pressed && styles.pressed, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text weight="bold" size={22} color={v.text} fit style={styles.label}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 54, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: '100%' },
  label: { flexShrink: 1 },
  off: { opacity: 0.6 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
