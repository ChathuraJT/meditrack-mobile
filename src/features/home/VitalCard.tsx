import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { IconCircle, type IconName } from '@/components/ui/CardHeader';
import type { CareArea } from '@/theme/tokens';

/** Small dashboard card. Two fit side by side unless the text is large. */
export function VitalCard({
  icon,
  area,
  title,
  value,
  unit,
  note,
  onPress,
  children,
}: {
  icon: IconName;
  area: CareArea;
  title: string;
  value: string;
  unit: string;
  note: string;
  onPress?: () => void;
  children?: ReactNode;
}) {
  const { width, fontScale } = useWindowDimensions();
  const flexBasis = fontScale > 1.3 || width < 340 ? '100%' : '45%';
  const card = (
    <AppCard style={styles.card}>
      <IconCircle icon={icon} area={area} />
      <AppText variant="cardTitle">{title}</AppText>
      <AppText variant="value">
        {value}{' '}
        <AppText variant="caption" muted>
          {unit}
        </AppText>
      </AppText>
      {children}
      <AppText variant="caption" muted style={styles.note}>
        {note}
      </AppText>
    </AppCard>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${value} ${unit}, ${note}. Open details`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.slot,
        { flexBasis },
        pressed && styles.pressed,
      ]}
    >
      {card}
    </Pressable>
  ) : (
    <View accessible style={[styles.slot, { flexBasis }]}>
      {card}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { flexGrow: 1, flexShrink: 1 },
  card: { flexGrow: 1, padding: 18, gap: 10 },
  note: { fontSize: 12, lineHeight: 16, marginTop: 'auto' },
  pressed: { opacity: 0.7 },
});
