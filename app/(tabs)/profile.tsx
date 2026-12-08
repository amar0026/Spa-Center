import { StyleSheet, Switch, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Avatar } from '@/components/icons';
import { Divider } from '@/components/Misc';
import { authApi } from '@/services/api';
import { useAuth } from '@/store/authStore';
import { notify } from '@/lib/ui';
import { errorMessage } from '@/services/errors';
import { colors, radius, shadow } from '@/theme';

export default function Profile() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);

  const toggleReceipts = async (value: boolean) => {
    if (!user) return;
    setUser({ ...user, emailReceipts: value }); // optimistic
    try {
      setUser(await authApi.setEmailReceipts(value));
    } catch (e) {
      setUser({ ...user, emailReceipts: !value });
      notify('Could not save setting', errorMessage(e));
    }
  };

  return (
    <Screen title="My Profile" inTabs onBack={() => router.replace('/')}>
      <View style={styles.top}>
        <Avatar uri={user?.avatar} size={150} />
        <Text weight="extrabold" size={34} fit style={{ marginTop: 14, maxWidth: '100%' }}>{user?.name}</Text>
        <Text weight="bold" size={20} fit style={{ maxWidth: '100%' }}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Row icon="person" label="Edit Profile" onPress={() => router.push('/edit-profile')} chevron />
        <Divider />
        <Row icon="lock-closed" label="Change Password" onPress={() => router.push('/change-password')} chevron />
        <Divider />
        <Row
          icon="mail-open"
          label="Email Receipts"
          right={<Switch value={!!user?.emailReceipts} onValueChange={toggleReceipts} trackColor={{ true: colors.orange, false: '#CFCFCF' }} thumbColor={colors.white} />}
        />
        <Divider />
        <Row icon="log-out-outline" label="Logout" danger onPress={() => router.push('/logout')} />
      </View>
    </Screen>
  );
}

type RowProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress?: () => void;
  chevron?: boolean;
  danger?: boolean;
  right?: React.ReactNode;
};

function Row({ icon, label, onPress, chevron, danger, right }: RowProps) {
  const color = danger ? '#FF4500' : colors.black;
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.row}>
      <Ionicons name={icon} size={28} color={danger ? colors.orange : colors.black} />
      <Text weight="extrabold" size={22} color={color} fit style={{ flex: 1 }}>{label}</Text>
      {chevron ? <Ionicons name="chevron-forward" size={30} color={colors.black} /> : null}
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, marginTop: 28, paddingHorizontal: 20, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 18 },
});
