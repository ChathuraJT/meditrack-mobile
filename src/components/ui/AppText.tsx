import { Text, type TextProps } from 'react-native';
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
  const card = useContext(CareCardTextContext);
  // Always maintain high contrast on clinical light surfaces
  const defaultColor = muted ? '#475569' : '#0F172A';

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
