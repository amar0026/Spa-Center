import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const KEY = 'mv_token';
const web = Platform.OS === 'web';

export const tokenStorage = {
  async get(): Promise<string | null> {
    try {
      return web ? await AsyncStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
    } catch {
      return null;
    }
  },
  async set(token: string) {
    if (web) await AsyncStorage.setItem(KEY, token);
    else await SecureStore.setItemAsync(KEY, token);
  },
  async clear() {
    try {
      if (web) await AsyncStorage.removeItem(KEY);
      else await SecureStore.deleteItemAsync(KEY);
    } catch {}
  },
};
