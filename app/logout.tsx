import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { IconCircle } from '@/components/icons';
import { useAuth } from '@/store/authStore';
import { colors } from '@/theme';

export default function Logout() {
  const router = useRouter();
  const logout = useAuth((s) => s.logout);

  return (
    <Screen scroll={false} contentStyle={{ justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}>
        <IconCircle size={170} bg={colors.orangeTint}>
          <Ionicons name="log-out-outline" size={90} color={colors.orange} />
        </IconCircle>
        <Text weight="extrabold" size={36} fit style={{ marginTop: 26 }}>Logout</Text>
        <Text weight="bold" size={20} align="center" style={{ marginTop: 8, marginBottom: 40 }}>
          Are you sure you want to log out{'\n'}of your account?
        </Text>
      </View>
      <Button title="Logout" onPress={() => void logout()} />
      <Button title="Cancel" variant="dark-outline" onPress={() => router.back()} style={{ marginTop: 16 }} />
    </Screen>
  );
}
