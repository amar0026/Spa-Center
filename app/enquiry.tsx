import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextInput } from 'react-native';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { Dropdown } from '@/components/Dropdown';
import { ENQUIRY_TYPES } from '@/lib/catalog';
import { notify } from '@/lib/ui';
import { EnquiryForm, enquirySchema } from '@/lib/validation';
import { walletApi } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, fonts, fs, radius } from '@/theme';

export default function Enquiry() {
  const router = useRouter();
  const { control, handleSubmit, formState } = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { type: ENQUIRY_TYPES[0], message: '' },
  });

  const onSubmit = handleSubmit(async (v) => {
    try {
      await walletApi.enquiry(v);
      notify('Enquiry submitted', 'Our team will get back to you soon.');
      router.back();
    } catch (e) {
      notify('Could not submit enquiry', errorMessage(e));
    }
  });

  return (
    <Screen title="Enquiry" footer={<Button title="Submit Enquiry" onPress={onSubmit} loading={formState.isSubmitting} />}>
      <Text weight="bold" size={24} style={{ marginBottom: 10 }}>Enquiry Type</Text>
      <Controller control={control} name="type" render={({ field }) => <Dropdown value={field.value} options={ENQUIRY_TYPES} onChange={field.onChange} />} />

      <Text weight="bold" size={24} style={{ marginTop: 28, marginBottom: 10 }}>Your Message</Text>
      <Controller
        control={control}
        name="message"
        render={({ field, fieldState }) => (
          <View>
            <TextInput
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="type your enquiry here..."
              placeholderTextColor={colors.border}
              multiline
              textAlignVertical="top"
              maxLength={500}
              style={{
                minHeight: 200,
                borderWidth: 2,
                borderColor: fieldState.error ? colors.red : colors.border,
                borderRadius: radius.md,
                padding: 16,
                fontFamily: fonts.medium,
                fontSize: fs(18),
                color: colors.black,
              }}
            />
            {fieldState.error ? <Text size={13} color={colors.red} style={{ marginTop: 4, marginLeft: 6 }}>{fieldState.error.message}</Text> : null}
          </View>
        )}
      />
    </Screen>
  );
}
