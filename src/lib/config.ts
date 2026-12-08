export const config = {
  useMock: process.env.EXPO_PUBLIC_USE_MOCK !== 'false',
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'https://api.example.com/v1',
  google: {
    web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  },
  termsUrl: 'https://example.com/terms',
  privacyUrl: 'https://example.com/privacy',
  minTopup: 100,
  maxTopup: 50000,
};
