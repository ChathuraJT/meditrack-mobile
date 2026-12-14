import Ionicons from '@expo/vector-icons/Ionicons';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layout, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** Bottom sheet. `footer` holds the main action, within reach of the thumb. */
export function Sheet({
  visible,
  title,
  subtitle,
  onClose,
  footer,
  children,
}: PropsWithChildren<{
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
}>) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* The Close button does the same for screen readers. */}
        <Pressable
          accessible={false}
          tabIndex={-1}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: Math.max(insets.bottom, layout.edge),
            },
          ]}
        >
          <View
            style={[styles.handle, { backgroundColor: colors.switchOff }]}
          />
          <View style={styles.header}>
            <View style={styles.titles}>
              <AppText variant="heading" accessibilityRole="header">
                {title}
              </AppText>
              {subtitle && (
                <AppText variant="caption" muted>
                  {subtitle}
                </AppText>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={styles.close}
            >
              <Ionicons name="close" size={24} color={colors.secondary} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '92%',
    alignSelf: 'center',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
  },
  handle: { width: 32, height: 4, borderRadius: 2, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: layout.edge,
    paddingRight: 12,
    paddingTop: 8,
  },
  titles: { flex: 1, gap: 2 },
  close: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flexShrink: 1, flexGrow: 0 },
  content: { paddingHorizontal: layout.edge, paddingVertical: 12, gap: 14 },
  footer: { paddingHorizontal: layout.edge, paddingTop: 8, gap: 8 },
});
