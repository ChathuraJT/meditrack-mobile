import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** Marks invented content, so nobody reads it as their own health information. */
export function DemoNotice({ children }: { children: string }) {
  const colors = useThemeColors();
  const color = { color: colors.warningText };
  return (
    <View style={[styles.notice, { backgroundColor: colors.warningSurface }]}>
      <Ionicons name="flask-outline" size={18} color={colors.warningText} />
      <AppText variant="caption" style={[styles.text, color]}>
        <AppText variant="caption" style={[styles.label, color]}>
          Demo data.
        </AppText>{' '}
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.tile,
  },
  text: { flex: 1 },
  label: { fontWeight: '700' },
});
