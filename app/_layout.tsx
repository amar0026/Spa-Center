import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { useAuth } from '@/store/authStore';
import { setUnauthorizedHandler } from '@/services/api';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });
  const status = useAuth((s) => s.status);
  const bootstrap = useAuth((s) => s.bootstrap);
  const logout = useAuth((s) => s.logout);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    setUnauthorizedHandler(() => void logout());
    void bootstrap();
  }, [bootstrap, logout]);

  const ready = fontsLoaded && status !== 'loading';

  useEffect(() => {
    if (!ready) return;
    void SplashScreen.hideAsync();
    const inAuth = segments[0] === '(auth)';
    if (status === 'signedOut' && !inAuth) router.replace('/login');
    else if (status === 'signedIn' && inAuth) router.replace('/');
  }, [ready, status, segments, router]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.navy } }} />
    </SafeAreaProvider>
  );
}
