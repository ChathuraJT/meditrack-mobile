import { StyleSheet, View } from 'react-native';
import { radius, useThemeColors, type CareArea } from '@/theme/tokens';
import { AppText } from './AppText';

export type BadgeTone = CareArea | 'success' | 'warning' | 'error' | 'neutral';

export function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  const colors = useThemeColors();
  const status = {
    success: { tint: colors.successSurface, text: colors.successText },
    warning: { tint: colors.warningSurface, text: colors.warningText },
    error: { tint: colors.errorSurface, text: colors.errorText },
    neutral: { tint: colors.subtle, text: colors.secondary },
  };
  const look = { ...colors.care, ...status }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: look.tint }]}>
      <AppText style={[styles.label, { color: look.text }]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    maxWidth: '100%',
  },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
