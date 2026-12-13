import { Text, type TextProps } from 'react-native';
import { useColorScheme } from '@/theme/ThemeProvider';
import { typography, useThemeColors } from '@/theme/tokens';
import { useContext } from 'react';
import { CareCardTextContext } from './CareCard';

type Props = TextProps & { variant?: keyof typeof typography; muted?: boolean };
export function AppText({
  variant = 'body',
  muted = false,
  style,
  ...props
}: Props) {
  const colors = useThemeColors();
  const isDark = useColorScheme() === 'dark';
  const card = useContext(CareCardTextContext);
  // High contrast on light clinical surfaces; theme colors on dark ones.
  const lightColor = muted ? '#475569' : '#0F172A';
  const darkColor = muted ? colors.secondary : colors.text;
  const defaultColor = isDark ? darkColor : lightColor;

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        {
          color: card ? (muted ? card.supporting : card.heading) : defaultColor,
        },
        style,
      ]}
    />
  );
}
