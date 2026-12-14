import { useId, type Ref } from 'react';
import { View, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { useColorScheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { radius, spacing, useThemeColors } from '@/theme/tokens';

type Props = TextInputProps & {
  label: string;
  error?: string;
  ref?: Ref<TextInput>;
  rightAccessory?: React.ReactNode;
};

export function AppInput({
  label,
  error,
  style,
  rightAccessory,
  ...props
}: Props) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const id = useId();
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={styles.container}>
      <AppText
        nativeID={id}
        style={{
          color: isDark ? '#E2E8F0' : '#0F172A',
          fontWeight: '700',
          fontSize: 13.5,
          marginBottom: 2,
        }}
      >
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? '#E11D48' : isDark ? '#2D557C' : '#CBD5E1',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F8FAFC',
          },
        ]}
      >
        <TextInput
          {...props}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={error ?? props.accessibilityHint}
          accessibilityLabelledBy={id}
          placeholderTextColor={isDark ? '#7E9BB8' : '#94A3B8'}
          style={[
            styles.input,
            { color: isDark ? '#FFFFFF' : '#0F172A' },
            style,
          ]}
        />
        {rightAccessory && (
          <View style={styles.accessory}>{rightAccessory}</View>
        )}
      </View>
      {error && (
        <AppText accessibilityLiveRegion="polite" style={{ color: isDark ? '#FCA5A5' : '#E11D48', fontSize: 12, fontWeight: '600', marginTop: 2 }}>
          {error}
        </AppText>
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useThemeColors>) =>
  StyleSheet.create({
    container: { gap: spacing.xs },
    inputWrapper: {
      minHeight: 50,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.5,
      borderRadius: radius.sm,
    },
    input: {
      flex: 1,
      minHeight: 48,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: 'transparent',
      fontSize: 16,
    },
    accessory: {
      paddingRight: spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
