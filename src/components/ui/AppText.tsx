import { StyleSheet, Text, type TextProps } from 'react-native';
import { useFontStyle } from '@/theme/fonts';
import { typography, useThemeColors } from '@/theme/tokens';

type Props = TextProps & { variant?: keyof typeof typography; muted?: boolean };
export function AppText({
  variant = 'body',
  muted = false,
  style,
  ...props
}: Props) {
  const colors = useThemeColors();
  const fontStyle = useFontStyle();
  const own = StyleSheet.flatten(style) ?? {};
  // A custom size needs its own line height, or large text is cut off.
  const lineHeight =
    own.fontSize && !own.lineHeight
      ? { lineHeight: Math.round(own.fontSize * 1.35) }
      : null;

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        { color: muted ? colors.secondary : colors.text },
        own,
        lineHeight,
        !own.fontFamily &&
          fontStyle(own.fontWeight ?? typography[variant].fontWeight),
      ]}
    />
  );
}
