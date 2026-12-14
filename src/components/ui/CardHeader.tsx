import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useThemeColors, type CareArea } from '@/theme/tokens';
import { AppText } from './AppText';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function IconCircle({ icon, area }: { icon: IconName; area: CareArea }) {
  const { solid, tint } = useThemeColors().care[area];
  return (
    <View style={[styles.circle, { backgroundColor: tint }]}>
      <Ionicons name={icon} size={18} color={solid} accessible={false} />
    </View>
  );
}

/** Icon in its care-area colour, title, a short line and something on the right. */
export function CardHeader({
  icon,
  area,
  title,
  subtitle,
  right,
}: {
  icon: IconName;
  area: CareArea;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <IconCircle icon={icon} area={area} />
      <View style={styles.text}>
        <AppText variant="cardTitle" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1, gap: 2 },
});
