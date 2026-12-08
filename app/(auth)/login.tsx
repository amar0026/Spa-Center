import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/Input';
import { OrDivider } from '@/components/Misc';
import { Logo } from '@/components/icons';
import { LoginForm, loginSchema } from '@/lib/validation';
import { notify } from '@/lib/ui';
import { errorMessage } from '@/services/errors';
import { useGoogleAuth } from '@/services/google';
import { useAuth } from '@/store/authStore';
import { colors } from '@/theme';
import { GoogleButton } from '@/components/GoogleButton';

export default function Login() {
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const googleLogin = useAuth((s) => s.googleLogin);
  const google = useGoogleAuth();
  const [googleBusy, setGoogleBusy] = useState(false);
  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ identifier, password }) => {
    try {
      await login(identifier.trim(), password);
    } catch (e) {
      notify('Login failed', errorMessage(e));
    }
  });

  const onGoogle = async () => {
    try {
      setGoogleBusy(true);
      const idToken = await google.signIn();
      if (idToken) await googleLogin(idToken);
    } catch (e) {
      notify('Google login failed', errorMessage(e));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.center}>
        <Logo size={100} />
        <Text weight="extrabold" size={34} fit style={{ marginTop: 24 }}>Welcome Back</Text>
        <Text weight="semibold" size={24} color={colors.navy} fit>Log in to your account</Text>
      </View>

      <View style={{ marginTop: 36 }}>
        <ControlledInput control={control} name="identifier" icon="mail-open" placeholder="Email or Mobile" keyboardType="email-address" autoComplete="username" />
        <ControlledInput control={control} name="password" icon="lock-closed" placeholder="Password" password autoComplete="current-password" />
        <Link href="/forgot-password" asChild>
          <Pressable style={styles.forgot} hitSlop={8}>
            <Text weight="bold" size={19} color={colors.navy} fit>Forgot Password?</Text>
          </Pressable>
        </Link>
      </View>

      <Button title="Login" onPress={onSubmit} loading={formState.isSubmitting} style={{ marginTop: 28 }} />
      <OrDivider />
      <GoogleButton title="Google Login" onPress={onGoogle} loading={googleBusy} disabled={!google.ready} />

      <View style={styles.footerRow}>
        <Text size={19} weight="medium">Don’t have an account? </Text>
        <Pressable onPress={() => router.push('/signup')} hitSlop={8}>
          <Text size={19} weight="extrabold" color={colors.orange}>Sign Up</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', marginTop: 8 },
  forgot: { alignSelf: 'flex-end', marginTop: -2 },
  footerRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 18 },
});
