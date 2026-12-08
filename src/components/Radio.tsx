import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';

type Props = { selected: boolean; color?: string; size?: number };

export function Radio({ selected, color = colors.orange, size = 30 }: Props) {
  return (
    <View
      style={[
        styles.outer,
        { width: size, height: size, borderRadius: size / 2, borderColor: selected ? color : colors.border },
      ]}
    >
      {selected ? <View style={[styles.dot, { backgroundColor: color, width: size - 12, height: size - 12, borderRadius: (size - 12) / 2 }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  dot: {},
});
