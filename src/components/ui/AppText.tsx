import { Text, type TextProps } from 'react-native';
import { typography } from '@/theme/tokens';

type Props = TextProps & { variant?: keyof typeof typography; muted?: boolean };
export function AppText({
  variant = 'body',
  muted = false,
  style,
  ...props
}: Props) {
  // Always maintain high contrast on the clinical light background (#F8FAFC / #FFFFFF)
  const defaultColor = muted ? '#475569' : '#0F172A';

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        { color: defaultColor },
        style,
      ]}
    />
  );
}

