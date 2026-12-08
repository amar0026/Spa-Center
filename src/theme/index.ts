import { Dimensions, Platform } from 'react-native';

export const colors = {
  navy: '#06325A',
  navyDark: '#042444',
  orange: '#F26405',
  orangeSoft: '#FCF1E6',
  orangeTint: '#FFE3D1',
  peach: '#FDDAC3',
  sky: '#ECF3FB',
  white: '#FFFFFF',
  black: '#000000',
  ink: '#0F1B33',
  muted: '#5B6B82',
  border: '#ABABAB',
  divider: '#D9CDD3',
  green: '#16A34A',
  greenSoft: '#9BEBB9',
  greenText: '#0B6B2E',
  red: '#E00000',
  gold: '#FFB930',
  silver: '#8A8A8A',
  platinum: '#C22FDD',
  pink: '#E83DE8',
} as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;

// Design was drawn at ~2x pixel density, so raw sizes are scaled down and adapt to screen width.
const SCREEN_W = Math.min(Dimensions.get('window').width, 480);
export const FONT_SCALE = Math.min(Math.max(SCREEN_W / 390, 0.85), 1.15) * 0.8;
export const fs = (n: number) => Math.round(n * FONT_SCALE);

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, xxl: 24, hero: 34 } as const;
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, huge: 32 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, sheet: 36, pill: 999 } as const;

export const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  default: { elevation: 4, shadowColor: '#000' },
})!;

export const theme = { colors, fonts, fontSize, spacing, radius, shadow };
