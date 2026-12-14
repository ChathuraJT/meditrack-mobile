import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';
import { AppText } from './AppText';
import { radius, spacing, useThemeColors } from '@/theme/tokens';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  loading?: boolean;
  variant?: 'primary' | 'tonal' | 'plain' | 'danger';
  icon?: ComponentProps<typeof Ionicons>['name'];
  compact?: boolean;
};

export function AppButton({
  label,
  loading = false,
  disabled,
  style,
  variant = 'primary',
  icon,
  compact = false,
  ...props
}: Props) {
  const colors = useThemeColors();
  const unavailable = disabled || loading;
  const look = {
    primary: { backgroundColor: colors.button, color: colors.onButton },
    tonal: { backgroundColor: colors.subtle, color: colors.primary },
    plain: { backgroundColor: 'transparent', color: colors.primary },
    danger: { backgroundColor: colors.errorSurface, color: colors.errorText },
  }[variant];

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{
        ...props.accessibilityState,
        disabled: !!unavailable,
        busy: loading,
      }}
      disabled={unavailable}
      style={(state) => [
        styles.button,
        compact && styles.compact,
        { backgroundColor: look.backgroundColor },
        (unavailable || state.pressed) && styles.dimmed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading && <ActivityIndicator color={look.color} />}
      {icon && !loading && (
        <Ionicons name={icon} size={20} color={look.color} accessible={false} />
      )}
      <AppText style={[styles.label, { color: look.color }]}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  compact: { minHeight: 48, paddingHorizontal: 18 },
  label: { fontWeight: '600', flexShrink: 1, textAlign: 'center' },
  dimmed: { opacity: 0.55 },
});
