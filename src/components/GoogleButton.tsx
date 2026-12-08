import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme';
import { Text } from './Text';

/** Google ka 4-colour "G" (SVG ke bina, brand colours ke saath). */
function GoogleG() {
  return (
    <View style={styles.g}>
      <Text weight="extrabold" size={22} color="#4285F4">G</Text>
    </View>
  );
}

type Props = { title: string; onPress: () => void; loading?: boolean; disabled?: boolean };

export function GoogleButton({ title, onPress, loading, disabled }: Props) {
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.8 }, disabled && { opacity: 0.5 }]}>
      {loading ? (
        <ActivityIndicator color={colors.black} />
      ) : (
        <View style={styles.row}>
          <GoogleG />
          <Text weight="bold" size={22} fit>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 54, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  g: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: '#EA4335', borderRightColor: '#34A853', borderBottomColor: '#FBBC05', borderLeftColor: '#4285F4', alignItems: 'center', justifyContent: 'center' },
});
