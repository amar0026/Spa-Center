import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/Input';
import { IconCircle } from '@/components/icons';
import { ChangePasswordForm, changePasswordSchema } from '@/lib/validation';
import { notify } from '@/lib/ui';
import { authApi } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors } from '@/theme';

export default function ChangePassword() {
  const router = useRouter();
  const { control, handleSubmit, formState, reset } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current: '', next: '', confirm: '' },
  });

  const onSubmit = handleSubmit(async ({ current, next }) => {
    try {
      await authApi.changePassword({ current, next });
      reset();
      notify('Password updated');
      router.back();
    } catch (e) {
      notify('Could not update password', errorMessage(e));
    }
  });

  return (
    <Screen title="Change Password" back>
      <View style={{ alignItems: 'center', marginBottom: 26 }}>
        <IconCircle size={190}>
          <MaterialCommunityIcons name="lock-reset" size={110} color={colors.orange} />
        </IconCircle>
        <Text weight="extrabold" size={30} fit style={{ marginTop: 20 }}>Change Your Password</Text>
        <Text weight="semibold" size={18} color={colors.navy} align="center" style={{ marginTop: 4 }}>Set a new password for your account</Text>
      </View>
      <ControlledInput control={control} name="current" icon="lock-closed" placeholder="Current Password" password />
      <ControlledInput control={control} name="next" icon="lock-closed" placeholder="New Password" password />
      <ControlledInput control={control} name="confirm" icon="lock-closed" placeholder="Confirm New Password" password />
      <Button title="Update Password" onPress={onSubmit} loading={formState.isSubmitting} style={{ marginTop: 6 }} />
    </Screen>
  );
}
