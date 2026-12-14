import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { AppText } from '@/components/ui/AppText';
import { radius, useThemeColors } from '@/theme/tokens';

/** A drawing of an example area. It is not a real map or a real position. */
export function ExposureMap() {
  const colors = useThemeColors();
  const { exposure, recovery } = colors.care;
  const label = [styles.label, { backgroundColor: colors.surface }];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Example map. You are south-west of an MOH alert zone."
      style={styles.map}
    >
      <Svg width="100%" height="100%" viewBox="0 0 302 220">
        <Rect width={302} height={220} fill={colors.mapLand} />
        <Path
          d="M0 170 C60 150 110 190 170 175 S260 150 302 165 L302 220 L0 220 Z"
          fill={colors.mapWater}
        />
        <Path
          d="M-10 60 L320 110 M40 -10 L110 230 M180 -10 L230 230 M0 140 L302 30"
          stroke={colors.mapRoad}
          strokeWidth={7}
          fill="none"
        />
        <Circle
          cx={200}
          cy={80}
          r={52}
          fill={exposure.solid}
          fillOpacity={0.22}
          stroke={exposure.solid}
          strokeWidth={2}
          strokeDasharray={[5, 5]}
        />
        <Circle
          cx={70}
          cy={150}
          r={30}
          fill={recovery.solid}
          fillOpacity={0.22}
        />
        <Circle
          cx={110}
          cy={120}
          r={16}
          fill={colors.button}
          fillOpacity={0.25}
        />
        <Circle
          cx={110}
          cy={120}
          r={7}
          fill={colors.button}
          stroke={colors.onButton}
          strokeWidth={2}
        />
      </Svg>
      <View style={[label, styles.zone]}>
        <AppText
          maxFontSizeMultiplier={1.3}
          style={[styles.text, { color: exposure.text }]}
        >
          MOH alert zone
        </AppText>
      </View>
      <View style={[label, styles.you]}>
        <AppText maxFontSizeMultiplier={1.3} style={styles.text}>
          You
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    aspectRatio: 302 / 220,
    borderRadius: radius.tile,
    overflow: 'hidden',
  },
  label: {
    position: 'absolute',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  zone: { left: '50%', top: '30%' },
  you: { left: '30%', top: '63%' },
});
