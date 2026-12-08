import { Text as RNText, TextProps, TextStyle } from 'react-native';
import { colors, fonts, fs } from '@/theme';

type Variant = 'title' | 'heading' | 'subheading' | 'body' | 'label' | 'caption';

const variants: Record<Variant, TextStyle> = {
  title: { fontFamily: fonts.bold, fontSize: 28, color: colors.black },
  heading: { fontFamily: fonts.bold, fontSize: 20, color: colors.black },
  subheading: { fontFamily: fonts.semibold, fontSize: 17, color: colors.navy },
  body: { fontFamily: fonts.medium, fontSize: 16, color: colors.black },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.navy },
  caption: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
};

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  /** Design size; scaled automatically for the device. */
  size?: number;
  weight?: keyof typeof fonts;
  align?: TextStyle['textAlign'];
  /** Keep on a single line and shrink to fit instead of cutting the text. */
  fit?: boolean;
};

export function Text({ variant = 'body', color, size, weight, align, fit, style, ...rest }: Props) {
  const base = variants[variant];
  const fontSize = fs(size ?? (base.fontSize as number));
  return (
    <RNText
      maxFontSizeMultiplier={1.15}
      {...(fit ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.65 } : null)}
      {...rest}
      style={[
        base,
        { fontSize, lineHeight: Math.round(fontSize * 1.28) },
        color ? { color } : null,
        weight ? { fontFamily: fonts[weight] } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
