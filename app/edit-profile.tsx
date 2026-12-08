import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { ControlledInput } from '@/components/Input';
import { Avatar } from '@/components/icons';
import { ProfileForm, profileSchema } from '@/lib/validation';
import { notify } from '@/lib/ui';
import { authApi } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { useAuth } from '@/store/authStore';
import { colors } from '@/theme';

export default function EditProfile() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);
  const [avatar, setAvatar] = useState<string | null>(user?.avatar ?? null);
  const { control, handleSubmit, formState } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '', mobile: user?.mobile ?? '' },
  });

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return notify('Permission needed', 'Allow gallery access to choose a profile photo.');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!res.canceled) setAvatar(res.assets[0].uri);
  };

  const onSubmit = handleSubmit(async (v) => {
    try {
      const updated = await authApi.updateProfile({ ...v, avatar });
      setUser(updated);
      notify('Profile updated');
      router.back();
    } catch (e) {
      notify('Could not update profile', errorMessage(e));
    }
  });

  return (
    <Screen title="Edit Profile">
      <View style={styles.avatarWrap}>
        <Avatar uri={avatar} size={160} />
        <Pressable onPress={pick} style={styles.camera} accessibilityLabel="Change photo">
          <Ionicons name="camera" size={22} color={colors.white} />
        </Pressable>
      </View>
      <ControlledInput control={control} name="name" label="Full Name" icon="person" autoCapitalize="words" />
      <ControlledInput control={control} name="email" label="Email Address" icon="mail-open" keyboardType="email-address" />
      <ControlledInput control={control} name="mobile" label="Mobile no." icon="call" keyboardType="phone-pad" maxLength={13} />
      <Button title="Update Profile" onPress={onSubmit} loading={formState.isSubmitting} style={{ marginTop: 6 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarWrap: { alignSelf: 'center', marginBottom: 28 },
  camera: { position: 'absolute', right: 6, bottom: 6, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.white },
});
