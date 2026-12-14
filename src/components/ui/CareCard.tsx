import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import type { CardTone } from '@/theme/careCard';
import { AppCard } from './AppCard';

type CareCardProps = PropsWithChildren<
  ViewProps & { tone?: CardTone; contentStyle?: StyleProp<ViewStyle> }
>;

/** A flat card. The tone belongs to the icons and charts inside it. */
export default function CareCard({
  tone: _tone,
  style,
  contentStyle,
  ...props
}: CareCardProps) {
  return <AppCard {...props} style={[contentStyle, style]} />;
}
