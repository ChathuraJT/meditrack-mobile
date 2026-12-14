import { useId } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { layout, radius, useThemeColors } from '@/theme/tokens';

/** The one gradient card a screen may have. Text on it uses `onHero`. */
export function HeroCard({ style, children, ...props }: ViewProps) {
  const colors = useThemeColors();
  // React ids contain characters that are not valid inside url(#…).
  const id = `hero${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View
      {...props}
      style={[styles.card, { backgroundColor: colors.heroStart }, style]}
    >
      <Svg
        width="100%"
        height="100%"
        style={[StyleSheet.absoluteFill, styles.gradient]}
      >
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.heroStart} />
            <Stop offset="1" stopColor={colors.heroEnd} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: layout.cardPadding,
    gap: 16,
    overflow: 'hidden',
  },
  gradient: { pointerEvents: 'none' },
});
