import { ComponentProps } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/theme';
import type { Tier } from '@/lib/types';
import { tierInfo } from '@/lib/catalog';

export const Crown = ({ tier, size = 56, color }: { tier?: Tier; size?: number; color?: string }) => (
  <MaterialCommunityIcons name="crown" size={size} color={color ?? (tier ? tierInfo(tier).color : colors.gold)} />
);

export const VoucherIcon = ({ size = 44, color = colors.orange }: { size?: number; color?: string }) => (
  <MaterialCommunityIcons name="ticket-percent" size={size} color={color} />
);

/** Flat orange wallet (My Balance, Add Balance). */
export function WalletIcon({ size = 100 }: { size?: number }) {
  const r = size * 0.18;
  return (
    <View style={{ width: size, height: size * 0.88 }}>
      <View style={{ flex: 1, backgroundColor: '#FF9300', borderRadius: r, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: size * 0.16, backgroundColor: '#FF7A00' }} />
      </View>
      <View
        style={{
          position: 'absolute',
          right: -1,
          top: size * 0.3,
          width: size * 0.5,
          height: size * 0.26,
          borderRadius: size * 0.13,
          borderWidth: size * 0.045,
          borderColor: '#FFF1DD',
          borderRightWidth: 0,
          borderTopRightRadius: 0,
          borderBottomRightRadius: 0,
          justifyContent: 'center',
          paddingLeft: size * 0.07,
        }}
      >
        <View style={{ width: size * 0.1, height: size * 0.1, borderRadius: size * 0.05, backgroundColor: '#FFF1DD' }} />
      </View>
    </View>
  );
}

export const Wallet3D = ({ size = 110 }: { size?: number }) => (
  <Image source={require('../../assets/wallet-3d.png')} style={{ width: size, height: size * 1.05 }} resizeMode="contain" />
);

export function Avatar({ uri, size = 150 }: { uri?: string | null; size?: number }) {
  return (
    <Image
      source={uri ? { uri } : require('../../assets/avatar.png')}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    />
  );
}

export const Logo = ({ size = 100 }: { size?: number }) => (
  <Image source={require('../../assets/logo.png')} style={{ width: size, height: size }} />
);

export const IconCircle = ({ children, bg = colors.sky, size = 170 }: { children: React.ReactNode; bg?: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
    {children}
  </View>
);

export type MciName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const styles = StyleSheet.create({ avatar: { backgroundColor: colors.sky } });
