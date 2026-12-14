import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText } from './AppText';

export function ProgressRing({
  percent,
  label,
  accessibilityLabel,
  size = 96,
  stroke = 12,
  color,
  track,
  textColor,
}: {
  percent: number;
  label: string;
  accessibilityLabel: string;
  size?: number;
  stroke?: number;
  color: string;
  track: string;
  textColor?: string;
}) {
  const r = (size - stroke) / 2;
  const around = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * around;
  const circle = {
    cx: size / 2,
    cy: size / 2,
    r,
    fill: 'none',
    strokeWidth: stroke,
  };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.ring, { width: size, height: size }]}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle {...circle} stroke={track} />
        {filled > 0 && (
          <Circle
            {...circle}
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={[filled, around]}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <AppText
        // The ring does not grow with the text size, so its label must fit.
        maxFontSizeMultiplier={1.3}
        style={[
          { fontSize: size * 0.23, fontWeight: '800' },
          textColor ? { color: textColor } : null,
        ]}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
