import { ComponentProps, useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Control, FieldPath, FieldValues, useController } from 'react-hook-form';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fs, radius } from '@/theme';
import { Text } from './Text';

type IconName = ComponentProps<typeof Ionicons>['name'];

type InputProps = Omit<TextInputProps, 'style'> & {
  icon?: IconName;
  password?: boolean;
  error?: string;
  /** "labeled": small label above, larger value below (Edit Profile style). */
  label?: string;
  prefix?: string;
};

export function Input({ icon, password, error, label, prefix, ...props }: InputProps) {
  const [hidden, setHidden] = useState(!!password);
  const [focused, setFocused] = useState(false);
  const labeled = !!label;

  return (
    <View style={styles.wrap}>
      <View style={[styles.box, focused && styles.focused, !!error && styles.errorBox]}>
        {icon ? <Ionicons name={icon} size={26} color={colors.black} style={styles.icon} /> : null}
        <View style={styles.flex}>
          {labeled ? <Text size={14} weight="regular" color={colors.black}>{label}</Text> : null}
          <View style={styles.inputRow}>
            {prefix ? <Text weight="bold" size={26} style={{ marginRight: 4 }}>{prefix}</Text> : null}
            <TextInput
              {...props}
              secureTextEntry={password && hidden}
              placeholderTextColor={labeled ? colors.border : colors.navy}
              onFocus={(e) => {
                setFocused(true);
                props.onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                props.onBlur?.(e);
              }}
              style={[styles.input, labeled || prefix ? styles.inputLarge : null, !labeled && !prefix && !props.value ? styles.placeholderStyle : null]}
              autoCapitalize={props.autoCapitalize ?? 'none'}
            />
          </View>
        </View>
        {password ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={12} accessibilityLabel="Show or hide password">
            <Ionicons name={hidden ? 'eye' : 'eye-off'} size={24} color={colors.black} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text size={13} color={colors.red} style={styles.error}>{error}</Text> : null}
    </View>
  );
}

type ControlledProps<T extends FieldValues> = Omit<InputProps, 'value' | 'onChangeText' | 'error'> & {
  control: Control<T>;
  name: FieldPath<T>;
};

/** react-hook-form ke saath jodne wala wrapper. */
export function ControlledInput<T extends FieldValues>({ control, name, ...rest }: ControlledProps<T>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <Input
      {...rest}
      value={field.value ?? ''}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={fieldState.error?.message}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  flex: { flex: 1 },
  box: {
    minHeight: 56,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 12,
  },
  focused: { borderColor: colors.navy },
  errorBox: { borderColor: colors.red },
  icon: { width: 28 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, fontFamily: fonts.semibold, fontSize: fs(17), color: colors.black, paddingVertical: 12 },
  inputLarge: { fontFamily: fonts.semibold, fontSize: fs(22), paddingVertical: 2 },
  placeholderStyle: { fontFamily: fonts.semibold, color: colors.navy },
  error: { marginTop: 4, marginLeft: 8 },
});
