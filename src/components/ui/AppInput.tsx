import { useId, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  View,
  StyleSheet,
  type TextInput,
  type TextInputProps,
} from 'react-native';
import { AppText } from './AppText';
import { AppTextInput } from './AppTextInput';
import { radius, spacing, useThemeColors } from '@/theme/tokens';

type Props = TextInputProps & {
  label: string;
  error?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  rightAccessory?: ReactNode;
};

export function AppInput({
  label,
  error,
  style,
  rightAccessory,
  ...props
}: Props) {
  const colors = useThemeColors();
  const id = useId();

  return (
    <View style={styles.container}>
      <AppText nativeID={id} variant="caption" style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <AppTextInput
          {...props}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={error ?? props.accessibilityHint}
          accessibilityLabelledBy={id}
          style={[styles.input, style]}
        />
        {rightAccessory && (
          <View style={styles.accessory}>{rightAccessory}</View>
        )}
      </View>
      {error && (
        <AppText
          variant="caption"
          accessibilityLiveRegion="polite"
          style={{ color: colors.error }}
        >
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontWeight: '600' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.tile,
  },
  input: { flex: 1, fontSize: 16, backgroundColor: 'transparent' },
  accessory: {
    paddingRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
