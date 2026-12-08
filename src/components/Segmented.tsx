import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme';
import { Text } from './Text';

type Props<T extends string> = { options: readonly T[]; value: T; onChange: (v: T) => void };

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const active = o === value;
        return (
          <Pressable key={o} onPress={() => onChange(o)} style={[styles.item, active && styles.active]}>
            <Text weight="semibold" size={20} color={active ? colors.white : colors.black} fit>
              {o}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.sky, borderRadius: radius.pill, padding: 0 },
  item: { flex: 1, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, paddingHorizontal: 8 },
  active: { backgroundColor: colors.orange },
});
