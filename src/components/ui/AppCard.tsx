import { View, StyleSheet, type ViewProps } from 'react-native';
import { layout, radius, useThemeColors } from '@/theme/tokens';

/** Flat card. Only HeroCard carries a gradient. */
export function AppCard({ style, children, ...props }: ViewProps) {
  const colors = useThemeColors();
  return (
    <View
      {...props}
      style={[
        styles.card,
        { backgroundColor: colors.surface, boxShadow: colors.cardShadow },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: layout.cardPadding, gap: 14 },
});
