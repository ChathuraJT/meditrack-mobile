import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useFontStyle } from '@/theme/fonts';
import { radius, spacing, useThemeColors } from '@/theme/tokens';

/** A themed text box. AppInput adds the label and the error. */
export function AppTextInput({
  style,
  ...props
}: TextInputProps & { ref?: Ref<ComponentRef<typeof TextInput>> }) {
  const colors = useThemeColors();
  const fontStyle = useFontStyle();
  return (
    <TextInput
      placeholderTextColor={colors.secondary}
      selectionColor={colors.primary}
      {...props}
      style={[
        styles.input,
        fontStyle('400'),
        { color: colors.text, backgroundColor: colors.subtle },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 50,
    borderRadius: radius.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
});
