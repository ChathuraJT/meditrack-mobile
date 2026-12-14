import { layout, spacing, useThemeColors } from '@/theme/tokens';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = PropsWithChildren<{
  edges?: readonly ('top' | 'left' | 'right' | 'bottom')[];
  /** The main action. It stays above the tab bar while the page scrolls. */
  footer?: ReactNode;
}>;

export function Screen({
  children,
  edges = ['left', 'right'],
  footer,
}: ScreenProps) {
  const colors = useThemeColors();
  return (
    <SafeAreaView
      style={[styles.fill, { backgroundColor: colors.background }]}
      edges={edges}
    >
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
        {footer && (
          <View style={styles.footer}>
            <View style={styles.footerContent}>{footer}</View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: layout.edge,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    gap: layout.cardGap,
  },
  footer: { paddingHorizontal: layout.edge, paddingVertical: 10 },
  footerContent: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    gap: spacing.sm,
  },
});
