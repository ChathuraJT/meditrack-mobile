import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { BarChart } from '@/components/ui/Charts';
import { StatTile } from '@/components/ui/StatTile';
import {
  dateKey,
  DEMO_TIMEZONE,
  formatDate,
  type CheckInFeeling,
  type Prescription,
  type RecoveryCheckIn,
} from '@/features/care/demoData';
import { radius, useThemeColors } from '@/theme/tokens';

function weekday(date: string) {
  return new Date(`${date}T12:00:00+05:30`).toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: DEMO_TIMEZONE,
  });
}

export function SeverityCard({ checkIns }: { checkIns: RecoveryCheckIn[] }) {
  const colors = useThemeColors();
  const [picked, setPicked] = useState<number | null>(null);
  const last = checkIns.length - 1;
  const selected = Math.min(picked ?? last, last);
  const shown = checkIns[selected];
  const values = checkIns.map((item) => item.severity);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const when =
    shown.date === dateKey(new Date()) ? 'today' : formatDate(shown.date);
  const change = shown.severity - values[0];
  const size = Math.abs(change);
  const since =
    selected === 0
      ? ''
      : size === 0
        ? ` · same as ${formatDate(checkIns[0].date)}`
        : ` · ${change < 0 ? 'down' : 'up'} ${size} since ${formatDate(checkIns[0].date)}`;
  return (
    <AppCard>
      <CardHeader
        icon="pulse-outline"
        area="recovery"
        title="Symptom severity"
        subtitle={`Last ${checkIns.length} check-ins`}
      />
      <View accessibilityLiveRegion="polite" style={styles.reading}>
        <AppText style={styles.big}>{shown.severity}</AppText>
        <AppText muted style={styles.flex}>
          / 10 {when}
          {since}
        </AppText>
      </View>
      <BarChart
        points={checkIns.map((item) => ({
          label: weekday(item.date),
          value: item.severity,
          detail: `${formatDate(item.date)}: severity ${item.severity} of 10, ${item.status}`,
        }))}
        max={10}
        color={colors.care.recovery.solid}
        selected={selected}
        onSelect={setPicked}
      />
      <View style={styles.tiles}>
        <StatTile label="Average" value={average.toFixed(1)} />
        <StatTile label="Lowest" value={String(Math.min(...values))} />
        <StatTile label="Highest" value={String(Math.max(...values))} />
      </View>
      <AppText variant="caption" muted>
        0 = no symptoms · 10 = most severe. A summary of reported check-ins, not
        a medical prediction.
      </AppText>
    </AppCard>
  );
}

export function FeelingCard({
  selected,
  onSelect,
}: {
  selected?: CheckInFeeling;
  onSelect: (feeling: CheckInFeeling) => void;
}) {
  const colors = useThemeColors();
  const options = [
    {
      value: 'Worse',
      icon: 'trending-up-outline',
      tint: colors.errorSurface,
      text: colors.errorText,
    },
    {
      value: 'Same',
      icon: 'remove-outline',
      tint: colors.subtle,
      text: colors.text,
    },
    {
      value: 'Better',
      icon: 'trending-down-outline',
      tint: colors.care.recovery.tint,
      text: colors.care.recovery.text,
    },
  ] as const;
  return (
    <AppCard>
      <AppText variant="cardTitle" accessibilityRole="header">
        How do you feel today?
      </AppText>
      <View style={styles.tiles}>
        {options.map(({ value, icon, tint, text }) => {
          const on = value === selected;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`${value}. Opens the check-in form`}
              accessibilityState={{ selected: on }}
              onPress={() => onSelect(value)}
              style={({ pressed }) => [
                styles.feeling,
                {
                  backgroundColor: tint,
                  borderColor: on ? text : 'transparent',
                },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name={icon} size={20} color={text} />
              <AppText style={[styles.semibold, { color: text }]}>
                {value}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </AppCard>
  );
}

export function PlanCard({ plan }: { plan: Prescription }) {
  return (
    <AppCard>
      <CardHeader
        icon="clipboard-outline"
        area="doctor"
        title="Recovery plan"
        subtitle={`${plan.doctorName} · reviewed ${formatDate(plan.approvalDate)}`}
        right={<Badge label={`Version ${plan.version}`} tone="doctor" />}
      />
      <AppText>Reported symptoms improving.</AppText>
      <AppText variant="caption" muted>
        This summary is based on the reviewed demo plan. New check-ins are
        marked Awaiting review and don’t change this plan.
      </AppText>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  semibold: { fontWeight: '600' },
  pressed: { opacity: 0.6 },
  reading: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  big: { fontSize: 40, lineHeight: 44, fontWeight: '800' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feeling: {
    flexGrow: 1,
    flexBasis: 76,
    minHeight: 64,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
});
