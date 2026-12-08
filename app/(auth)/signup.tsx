import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/Input';
import { Checkbox, OrDivider } from '@/components/Misc';
import { GoogleButton } from '@/components/GoogleButton';
import { Logo } from '@/components/icons';
import { SignupForm, signupSchema } from '@/lib/validation';
import { config } from '@/lib/config';
import { notify } from '@/lib/ui';
import { errorMessage } from '@/services/errors';
import { useGoogleAuth } from '@/services/google';
import { useAuth } from '@/store/authStore';
import { colors } from '@/theme';

export default function Signup() {
  const router = useRouter();
  const register = useAuth((s) => s.register);
  const googleLogin = useAuth((s) => s.googleLogin);
  const google = useGoogleAuth();
  const [googleBusy, setGoogleBusy] = useState(false);
  const { control, handleSubmit, formState } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', mobile: '', email: '', password: '', terms: false },
  });

  const onSubmit = handleSubmit(async ({ name, mobile, email, password }) => {
    try {
      await register({ name: name.trim(), mobile: mobile.trim(), email: email.trim(), password });
    } catch (e) {
      notify('Could not create account', errorMessage(e));
    }
  });

  const onGoogle = async () => {
    try {
      setGoogleBusy(true);
      const idToken = await google.signIn();
      if (idToken) await googleLogin(idToken);
    } catch (e) {
      notify('Google sign up failed', errorMessage(e));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.center}>
        <Logo size={100} />
        <Text weight="extrabold" size={32} fit style={{ marginTop: 14, marginBottom: 20 }}>Create Account</Text>
      </View>

      <ControlledInput control={control} name="name" icon="person" placeholder="Name" autoCapitalize="words" autoComplete="name" />
      <ControlledInput control={control} name="mobile" icon="call" placeholder="Mobile no." keyboardType="phone-pad" maxLength={13} autoComplete="tel" />
      <ControlledInput control={control} name="email" icon="mail-open" placeholder="Email" keyboardType="email-address" autoComplete="email" />
      <ControlledInput control={control} name="password" icon="lock-closed" placeholder="Password" password autoComplete="new-password" />

      <Controller
        control={control}
        name="terms"
        render={({ field, fieldState }) => (
          <View style={{ marginBottom: 12 }}>
            <View style={styles.terms}>
              <Checkbox checked={field.value} onChange={field.onChange} />
              <Text weight="semibold" size={16} color={colors.navy} style={{ flex: 1 }}>
                I agree to the{' '}
                <Text weight="bold" size={16} color={colors.orange} onPress={() => Linking.openURL(config.termsUrl)}>terms & condition</Text>
                {' '}and{' '}
                <Text weight="bold" size={16} color={colors.orange} onPress={() => Linking.openURL(config.privacyUrl)}>privacy policy.</Text>
              </Text>
            </View>
            {fieldState.error ? <Text size={13} color={colors.red} style={{ marginTop: 4, marginLeft: 4 }}>{fieldState.error.message}</Text> : null}
          </View>
        )}
      />

      <Button title="Register" onPress={onSubmit} loading={formState.isSubmitting} />
      <OrDivider />
      <GoogleButton title="Google Account" onPress={onGoogle} loading={googleBusy} disabled={!google.ready} />

      <View style={styles.footerRow}>
        <Text size={19} weight="medium">Already have an account? </Text>
        <Pressable onPress={() => router.replace('/login')} hitSlop={8}>
          <Text size={19} weight="extrabold" color={colors.orange}>Login</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 8 },
});
