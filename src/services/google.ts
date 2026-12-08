import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { config } from '@/lib/config';

WebBrowser.maybeCompleteAuthSession();

const configured = !!(config.google.web || config.google.android || config.google.ios);

function useRealGoogleAuth() {
  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    clientId: config.google.web,
    webClientId: config.google.web,
    androidClientId: config.google.android,
    iosClientId: config.google.ios,
  });
  return {
    ready: !!request,
    signIn: async (): Promise<string | null> => {
      const res = await promptAsync();
      if (res.type !== 'success') return null;
      return res.params?.id_token ?? res.authentication?.idToken ?? null;
    },
  };
}

function useMockGoogleAuth() {
  return { ready: true, signIn: async (): Promise<string | null> => 'mock-google-id-token' };
}

/** Real Google Sign-In when client IDs are set in .env, otherwise a mock. (Fixed at build time, so hook order is stable.) */
export const useGoogleAuth = configured ? useRealGoogleAuth : useMockGoogleAuth;
