import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { LineChart, type ChartPoint } from '@/components/ui/Charts';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { ListGroup, ListRow } from '@/components/ui/ListGroup';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StatTile } from '@/components/ui/StatTile';
import { layout, useThemeColors } from '@/theme/tokens';
import { PulseScanSheet } from './PulseScanSheet';
import { readingTime, usePulseReadings, type PulseReading } from './pulse';

const ranges = ['Day', 'Week', 'Month', 'Year'] as const;
type Range = (typeof ranges)[number];

/** The period `back` steps before the current one. `end` is not included. */
function period(range: Range, back: number) {
  const now = new Date();
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  if (range === 'Year')
    return {
      start: new Date(year - back, 0, 1),
      end: new Date(year - back + 1, 0, 1),
    };
  if (range === 'Month')
    return {
      start: new Date(year, month - back, 1),
      end: new Date(year, month - back + 1, 1),
    };
  const days = range === 'Week' ? 7 : 1;
  return {
    start: new Date(year, month, day + 1 - days * (back + 1)),
    end: new Date(year, month, day + 1 - days * back),
  };
}

function dayMonth(date: Date) {
  return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function periodLabel(range: Range, start: Date, end: Date) {
  if (range === 'Year') return String(start.getFullYear());
  if (range === 'Month')
    return start.toLocaleDateString([], { month: 'long', year: 'numeric' });
  if (range === 'Day') return dayMonth(start);
  const last = new Date(end);
  last.setDate(last.getDate() - 1);
  return `${dayMonth(start)} – ${dayMonth(last)}`;
}

/** Single readings for a day, else one average per day (or month for a year). */
function chartPoints(range: Range, readings: PulseReading[]): ChartPoint[] {
  const groups = new Map<string, PulseReading[]>();
  for (const reading of readings) {
    const key =
      range === 'Day'
        ? String(reading.at.getTime())
        : range === 'Year'
          ? String(reading.at.getMonth())
          : reading.at.toDateString();
    groups.set(key, [...(groups.get(key) ?? []), reading]);
  }
  return [...groups.values()].map((group) => {
    const value = Math.round(
      group.reduce((sum, item) => sum + item.bpm, 0) / group.length,
    );
    const { at } = group[0];
    const label =
      range === 'Day'
        ? readingTime(at)
        : range === 'Week'
          ? at.toLocaleDateString([], { weekday: 'short' })
          : range === 'Month'
            ? dayMonth(at)
            : at.toLocaleDateString([], { month: 'short' });
    return {
      label,
      value,
      detail: `${label} · ${value} bpm`,
    };
  });
}

export function HeartRateScreen() {
  const colors = useThemeColors();
  const readings = usePulseReadings();
  const [range, setRange] = useState<Range>('Week');
  const [back, setBack] = useState(0);
  const [scanOpen, setScanOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const { start, end } = period(range, back);
  const shown = readings.filter(({ at }) => at >= start && at < end);
  const bpm = shown.map((reading) => reading.bpm);
  const average = Math.round(
    bpm.reduce((sum, value) => sum + value, 0) / bpm.length,
  );
  const low = Math.min(...bpm);
  const high = Math.max(...bpm);
  const latest = readings[readings.length - 1];
  const hasEarlier = readings[0].at < start;
  const title = periodLabel(range, start, end);

  return (
    <Screen
      footer={
        <AppButton label="Scan pulse" onPress={() => setScanOpen(true)} />
      }
    >
      <View style={styles.hero}>
        <AppText variant="heading" accessibilityRole="header">
          Heart rate
        </AppText>
        <AppText variant="caption" muted>
          Latest · {dayMonth(latest.at)}, {readingTime(latest.at)}
        </AppText>
        <AppText variant="display" style={styles.number}>
          {latest.bpm}{' '}
          <AppText muted style={styles.unit}>
            bpm
          </AppText>
        </AppText>
        <Badge label="Demo reading · usual range" tone="vitals" />
      </View>
      <DemoNotice>
        These are not your readings. Do not use them for health decisions.
      </DemoNotice>

      <SegmentedControl
        items={ranges}
        selected={range}
        onSelect={(next) => {
          setRange(next);
          setBack(0);
        }}
      />
      <View style={styles.stepper}>
        <StepButton
          icon="chevron-back"
          label={`Previous ${range.toLowerCase()}`}
          disabled={!hasEarlier}
          onPress={() => setBack(back + 1)}
        />
        <AppText accessibilityLiveRegion="polite" style={styles.period}>
          {title}
        </AppText>
        <StepButton
          icon="chevron-forward"
          label={`Next ${range.toLowerCase()}`}
          disabled={back === 0}
          onPress={() => setBack(back - 1)}
        />
      </View>

      {shown.length ? (
        <>
          <AppCard>
            <LineChart
              key={`${range}${back}`}
              points={chartPoints(range, shown)}
              color={colors.care.vitals.solid}
              accessibilityLabel={`Demo heart rate, ${title}: ${low} to ${high} bpm, average ${average}`}
            />
          </AppCard>
          <View style={styles.tiles}>
            <StatTile raised label="Average" value={`${average}`} unit="bpm" />
            <StatTile raised label="Lowest" value={`${low}`} unit="bpm" />
            <StatTile raised label="Highest" value={`${high}`} unit="bpm" />
          </View>
        </>
      ) : (
        <AppCard>
          <AppText muted>No readings in this period.</AppText>
        </AppCard>
      )}

      <ListGroup title="Recent scans">
        {readings
          .slice(-3)
          .reverse()
          .map((reading) => (
            <ListRow
              key={reading.at.getTime()}
              title={`${dayMonth(reading.at)}, ${readingTime(reading.at)}`}
              subtitle="Simulated scan"
              right={
                <AppText variant="cardTitle">
                  {reading.bpm}{' '}
                  <AppText variant="caption" muted>
                    bpm
                  </AppText>
                </AppText>
              }
            />
          ))}
      </ListGroup>

      <ListGroup>
        <ListRow
          title="About heart rate"
          onPress={() => setAboutOpen(!aboutOpen)}
          right={
            <Ionicons
              name={aboutOpen ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.secondary}
            />
          }
        />
        {aboutOpen && (
          <AppText muted style={styles.about}>
            Heart rate is the number of beats in one minute. It changes with
            rest, activity and fever. This demo does not use the camera or any
            sensor, and it is not a medical device.
          </AppText>
        )}
      </ListGroup>

      <PulseScanSheet visible={scanOpen} onClose={() => setScanOpen(false)} />
    </Screen>
  );
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'chevron-back' | 'chevron-forward';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.step, disabled && styles.off]}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, paddingTop: 20, paddingBottom: 12 },
  number: { letterSpacing: -1 },
  unit: { fontSize: 18, fontWeight: '600' },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  period: { fontWeight: '600' },
  step: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.35 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: layout.cardGap },
  about: { paddingVertical: 12 },
});
