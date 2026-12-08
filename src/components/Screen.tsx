import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/theme';
import { Text } from './Text';

type Props = {
  title?: string;
  /** Show the back arrow? Defaults to true when a title is set. */
  back?: boolean;
  onBack?: () => void;
  scroll?: boolean;
  /** Inside the tab bar: no extra bottom safe-area padding. */
  inTabs?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Navy header with a curved white sheet on top: the shared layout for every screen. */
export function Screen({ title, back, onBack, scroll = true, inTabs, footer, children, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const hasHeader = title !== undefined || !!back;
  const showBack = back ?? !!title;
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  const bottom = inTabs ? spacing.lg : Math.max(insets.bottom, spacing.lg);

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingBottom: footer ? spacing.lg : bottom + spacing.lg }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content, contentStyle]}>{children}</View>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top + (hasHeader ? 6 : 26), paddingBottom: hasHeader ? 20 : 0 }}>
        {hasHeader ? (
          <View style={styles.header}>
            {showBack ? (
              <Pressable onPress={goBack} hitSlop={14} style={styles.back} accessibilityLabel="Back">
                <Ionicons name="arrow-back" size={30} color={colors.white} />
              </Pressable>
            ) : null}
            <Text weight="semibold" size={26} color={colors.white} style={styles.title} fit>
              {title}
            </Text>
          </View>
        ) : null}
      </View>
      <KeyboardAvoidingView style={styles.sheet} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {content}
        {footer ? <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  flex: { flex: 1 },
  header: { height: 52, justifyContent: 'center', alignItems: 'center' },
  back: { position: 'absolute', left: spacing.lg + 2, zIndex: 2 },
  title: { maxWidth: '68%' },
  sheet: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    overflow: 'hidden',
  },
  content: { padding: spacing.xl, paddingTop: spacing.xxl },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
});
