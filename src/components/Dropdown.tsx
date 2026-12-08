import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '@/theme';
import { Text } from './Text';

type Props = { value: string; options: readonly string[]; onChange: (v: string) => void };

export function Dropdown({ value, options, onChange }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable style={styles.box} onPress={() => setOpen(true)} accessibilityRole="button">
        <Text weight="semibold" size={20} fit style={{ flex: 1 }}>{value}</Text>
        <Ionicons name="chevron-down" size={26} color={colors.black} />
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.menu}>
            {options.map((o) => (
              <Pressable
                key={o}
                style={[styles.option, o === value && styles.optionActive]}
                onPress={() => {
                  onChange(o);
                  setOpen(false);
                }}
              >
                <Text weight={o === value ? 'bold' : 'medium'} size={18} color={o === value ? colors.orange : colors.black}>{o}</Text>
                {o === value ? <Ionicons name="checkmark" size={22} color={colors.orange} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 54,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 24 },
  menu: { backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 8, ...shadow },
  option: { paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  optionActive: { backgroundColor: colors.orangeSoft },
});
