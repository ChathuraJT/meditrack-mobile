import { useId, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** `detail` is the full reading, for the tooltip and screen readers. */
export type ChartPoint = { label: string; value: number; detail: string };

/** Bars that can be tapped. The chosen one has the full colour. */
export function BarChart({
  points,
  max,
  color,
  selected,
  onSelect,
}: {
  points: ChartPoint[];
  max: number;
  color: string;
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <View style={styles.bars}>
      {points.map((point, index) => (
        <Pressable
          key={point.detail}
          accessibilityRole="button"
          accessibilityLabel={point.detail}
          accessibilityState={{ selected: index === selected }}
          onPress={() => onSelect(index)}
          style={styles.barSlot}
        >
          <AppText
            variant="caption"
            muted={index !== selected}
            style={styles.small}
          >
            {point.value}
          </AppText>
          <View
            style={[
              styles.bar,
              {
                height: Math.max(6, (point.value / max) * 130),
                backgroundColor: color,
                opacity: index === selected ? 1 : 0.4,
              },
            ]}
          />
          <AppText variant="caption" muted style={styles.small}>
            {point.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

/** Small picture beside a number. The card text carries the meaning. */
export function MiniBars({
  values,
  max,
  color,
}: {
  values: number[];
  max: number;
  color: string;
}) {
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={styles.mini}
    >
      {values.map((value, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height: Math.max(3, (value / max) * 28),
            borderRadius: 4,
            backgroundColor: color,
            opacity: index === values.length - 1 ? 1 : 0.4,
          }}
        />
      ))}
    </View>
  );
}

function lineShape(
  values: number[],
  size: { width: number; top: number; bottom: number },
  low: number,
  high: number,
) {
  const x = (index: number) =>
    values.length < 2
      ? size.width / 2
      : (index / (values.length - 1)) * size.width;
  const y = (value: number) =>
    size.bottom -
    ((value - low) / (high - low || 1)) * (size.bottom - size.top);
  const path = values
    .map(
      (value, index) =>
        `${index ? 'L' : 'M'}${x(index).toFixed(1)},${y(value).toFixed(1)}`,
    )
    .join(' ');
  return { x, y, path };
}

/** Small picture beside a number. The card text carries the meaning. */
export function Sparkline({
  values,
  color,
}: {
  values: number[];
  color: string;
}) {
  const { path } = lineShape(
    values,
    { width: 120, top: 4, bottom: 24 },
    Math.min(...values),
    Math.max(...values),
  );
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants">
      <Svg
        width="100%"
        height={28}
        viewBox="0 0 120 28"
        preserveAspectRatio="none"
      >
        <Path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const TOP = 36;
const BOTTOM = 168;
const AXIS = 34;
const TOOLTIP = 156;

/** One line over time. Touch or drag to read a point. */
export function LineChart({
  points,
  color,
  accessibilityLabel,
}: {
  points: ChartPoint[];
  color: string;
  accessibilityLabel: string;
}) {
  const colors = useThemeColors();
  const id = `line${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, setWidth] = useState(0);
  const [touched, setTouched] = useState<number | null>(null);
  const values = points.map((point) => point.value);
  // The scale ends on tens, so the guides have clean numbers.
  const low = Math.floor((Math.min(...values) - 2) / 10) * 10;
  const high = Math.ceil((Math.max(...values) + 2) / 10) * 10;
  const guides = [low, (low + high) / 2, high];
  const plot = Math.max(0, width - AXIS);
  const { x, y, path } = lineShape(
    values,
    { width: plot, top: TOP, bottom: BOTTOM },
    low,
    high,
  );
  const last = points.length - 1;
  const index = Math.min(touched ?? last, last);
  const point = points[index];
  const pick = (locationX: number) => {
    if (!plot || last < 1) return;
    const next = Math.round((locationX / plot) * last);
    setTouched(Math.max(0, Math.min(last, next)));
  };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={styles.plot}
    >
      {plot > 0 && point && (
        <>
          <Svg
            width={width}
            height={BOTTOM + 8}
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.16} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {guides.map((guide) => (
              <Line
                key={guide}
                x1={0}
                x2={plot}
                y1={y(guide)}
                y2={y(guide)}
                stroke={colors.divider}
                strokeWidth={1}
              />
            ))}
            <Path
              d={`${path} L${x(last)},${BOTTOM} L${x(0)},${BOTTOM} Z`}
              fill={`url(#${id})`}
            />
            <Path
              d={path}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Line
              x1={x(index)}
              x2={x(index)}
              y1={TOP - 8}
              y2={BOTTOM}
              stroke={colors.secondary}
              strokeWidth={1}
            />
            <Circle
              cx={x(index)}
              cy={y(point.value)}
              r={6}
              fill={color}
              stroke={colors.surface}
              strokeWidth={2}
            />
          </Svg>
          {guides.map((guide) => (
            <AppText
              key={guide}
              variant="caption"
              muted
              maxFontSizeMultiplier={1.2}
              style={[styles.axis, { top: y(guide) - 8 }]}
            >
              {guide}
            </AppText>
          ))}
          <View
            style={[
              styles.tooltip,
              {
                backgroundColor: colors.chip,
                left: Math.max(
                  0,
                  Math.min(width - TOOLTIP, x(index) - TOOLTIP / 2),
                ),
              },
            ]}
          >
            <AppText
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={[styles.tooltipText, { color: colors.onChip }]}
            >
              {point.detail}
            </AppText>
          </View>
          <View style={[styles.ticks, { width: plot }]}>
            {[0, Math.floor(last / 2), last].map((tick, position) => (
              <AppText
                key={position}
                variant="caption"
                muted
                maxFontSizeMultiplier={1.2}
                style={styles.small}
              >
                {points[tick].label}
              </AppText>
            ))}
          </View>
          <View
            style={[styles.touch, { width: plot }]}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={(event) => pick(event.nativeEvent.locationX)}
            onResponderMove={(event) => pick(event.nativeEvent.locationX)}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  small: { fontSize: 12, lineHeight: 16 },
  bars: { flexDirection: 'row', alignItems: 'flex-end' },
  barSlot: {
    flex: 1,
    minHeight: 174,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  bar: {
    width: 24,
    borderRadius: 12,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  mini: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 28 },
  plot: { height: BOTTOM + 28 },
  axis: {
    position: 'absolute',
    right: 0,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'right',
  },
  ticks: {
    position: 'absolute',
    top: BOTTOM + 10,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  touch: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  tooltip: {
    position: 'absolute',
    top: 0,
    width: TOOLTIP,
    minHeight: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    pointerEvents: 'none',
  },
  tooltipText: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
