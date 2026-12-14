import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { StatTile } from '@/components/ui/StatTile';
import { radius, useThemeColors } from '@/theme/tokens';
import type { Doctor, QueueStatus } from './types';

export function onlineUntil(doctor: Doctor) {
  return doctor.available_until
    ? `online until ${doctor.available_until}`
    : 'online';
}

/** Your token, the one being called and the wait. */
export function QueueTiles({
  appointment,
}: {
  appointment: QueueStatus['appointment'];
}) {
  return (
    <View style={styles.tiles}>
      <StatTile
        label="Your token"
        value={appointment?.my_token ?? '--'}
        note={appointment?.appointment_date ?? 'Not booked'}
      />
      <StatTile
        label="Now calling"
        value={appointment?.current_serving_token ?? '--'}
        note={
          appointment ? `${appointment.patients_ahead} ahead` : 'Queue idle'
        }
      />
      <StatTile
        label="Est. wait"
        value={appointment ? `${appointment.estimated_wait_minutes}m` : '--'}
        note="~10m / patient"
      />
    </View>
  );
}

export function DoctorCard({
  doctor,
  label = 'Book queue token',
  disabled,
  onBook,
}: {
  doctor: Doctor;
  label?: string;
  disabled?: boolean;
  onBook: () => void;
}) {
  const colors = useThemeColors();
  return (
    <View style={[styles.doctor, { backgroundColor: colors.background }]}>
      <View style={styles.row}>
        <AppText style={styles.name}>{doctor.doctors_name}</AppText>
        <Badge
          label={doctor.is_available ? onlineUntil(doctor) : doctor.register_id}
          tone={doctor.is_available ? 'success' : 'neutral'}
        />
      </View>
      <AppText variant="caption" muted>
        {doctor.degrees} · {doctor.working_hospital}
      </AppText>
      <AppButton
        compact
        variant="tonal"
        label={label}
        accessibilityLabel={`${label}, ${doctor.doctors_name}`}
        disabled={disabled}
        onPress={onBook}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  doctor: { borderRadius: radius.tile, padding: 14, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  name: { flexShrink: 1, fontWeight: '600' },
});
