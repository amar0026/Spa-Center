import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/Input';
import { IconCircle } from '@/components/icons';
import { ForgotForm, forgotSchema } from '@/lib/validation';
import { notify } from '@/lib/ui';
import { authApi } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, radius } from '@/theme';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { control, handleSubmit, formState } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { identifier: '' },
  });

  const onSubmit = handleSubmit(async ({ identifier }) => {
    try {
      await authApi.forgotPassword(identifier.trim());
      setSent(true);
    } catch (e) {
      notify('Could not send reset link', errorMessage(e));
    }
  });

  return (
    <Screen back>
      <View style={styles.center}>
        <IconCircle size={210}>
          <Ionicons name="lock-closed" size={110} color={colors.orange} />
        </IconCircle>
        <Text weight="extrabold" size={30} fit style={{ marginTop: 24 }}>Reset Your Password</Text>
        <Text weight="semibold" size={19} color={colors.navy} align="center" style={{ marginTop: 8, marginBottom: 28 }}>
          Enter your registered email or mobile number to get a reset link
        </Text>
      </View>

      <ControlledInput control={control} name="identifier" icon="mail-open" placeholder="Email or Mobile" keyboardType="email-address" />
      <Button title="Send Reset Link" onPress={onSubmit} loading={formState.isSubmitting} style={{ marginTop: 6 }} />

      {sent ? (
        <View style={styles.notice}>
          <Ionicons name="mail-outline" size={52} color={colors.orange} />
          <Text weight="semibold" size={20} style={{ flex: 1 }}>Check your email or SMS for the password reset link.</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.peach, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 16, marginTop: 26 },
});
