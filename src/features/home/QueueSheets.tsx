import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { IconCircle } from '@/components/ui/CardHeader';
import { OptionPills } from '@/components/ui/OptionPills';
import { Sheet } from '@/components/ui/Sheet';
import { radius, useThemeColors } from '@/theme/tokens';
import type { Availability, Doctor, QueueStatus } from './types';

export function BookingSheet({
  visible,
  onClose,
  doctors,
  doctor,
  onDoctor,
  date,
  onDate,
  reason,
  onReason,
  availability,
  checking,
  submitting,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  doctors: Doctor[];
  doctor: Doctor | null;
  onDoctor: (doctor: Doctor) => void;
  date: string;
  onDate: (date: string) => void;
  reason: string;
  onReason: (reason: string) => void;
  availability: Availability | null;
  checking: boolean;
  submitting: boolean;
  onConfirm: () => void;
}) {
  const colors = useThemeColors();
  const free = !!availability?.available;
  const status = free
    ? { tint: colors.successSurface, text: colors.successText }
    : { tint: colors.warningSurface, text: colors.warningText };
  return (
    <Sheet
      visible={visible}
      title="Book queue token"
      subtitle="Verified appointment through the clinic queue"
      onClose={onClose}
      footer={
        <AppButton
          label={
            free
              ? 'Confirm & get queue token'
              : 'Doctor unavailable on selected date'
          }
          loading={submitting}
          disabled={!free || checking}
          onPress={onConfirm}
        />
      }
    >
      {doctor && (
        <View style={styles.row}>
          <IconCircle icon="medkit-outline" area="doctor" />
          <View style={styles.flex}>
            <AppText variant="cardTitle">{doctor.doctors_name}</AppText>
            <AppText variant="caption" muted>
              {doctor.degrees} · {doctor.working_hospital}
            </AppText>
          </View>
        </View>
      )}
      {doctors.length > 1 && (
        <View style={styles.block}>
          <AppText variant="caption" style={styles.label}>
            Switch doctor
          </AppText>
          <OptionPills
            items={doctors.map((item) => ({
              value: item.doctor_id,
              label: item.doctors_name,
              live: item.is_available,
            }))}
            selected={doctor?.doctor_id}
            onSelect={(id) => {
              const next = doctors.find((item) => item.doctor_id === id);
              if (next) onDoctor(next);
            }}
          />
        </View>
      )}
      <AppInput
        label="Appointment date (YYYY-MM-DD)"
        value={date}
        onChangeText={onDate}
        editable={!submitting}
        placeholder="YYYY-MM-DD"
      />
      {checking ? (
        <View style={styles.row}>
          <ActivityIndicator color={colors.primary} />
          <AppText variant="caption" muted>
            Checking doctor consultation schedule…
          </AppText>
        </View>
      ) : availability ? (
        <View style={[styles.status, { backgroundColor: status.tint }]}>
          <Ionicons
            name={free ? 'checkmark-circle' : 'alert-circle'}
            size={20}
            color={status.text}
          />
          <View style={styles.flex}>
            <AppText style={[styles.label, { color: status.text }]}>
              {free ? 'Doctor available on this date' : 'Doctor not available'}
            </AppText>
            <AppText variant="caption" style={{ color: status.text }}>
              {free
                ? `Hours: ${availability.start_time} - ${availability.end_time} · Next token: ${availability.next_token}`
                : availability.message ||
                  'The doctor has not scheduled consultation hours on this date.'}
            </AppText>
          </View>
        </View>
      ) : null}
      <AppInput
        label="Reason for visit or symptoms (optional)"
        value={reason}
        onChangeText={onReason}
        editable={!submitting}
        placeholder="For example: headache, routine checkup"
        multiline
      />
    </Sheet>
  );
}

export function PassSheet({
  visible,
  onClose,
  appointment,
  username,
}: {
  visible: boolean;
  onClose: () => void;
  appointment: QueueStatus['appointment'];
  username: string;
}) {
  const colors = useThemeColors();
  if (!appointment) return null;
  const rows = [
    ['Consultant', appointment.doctor_name],
    ['Date', appointment.appointment_date],
    ['Session time', appointment.session_start_time || 'Not provided'],
    [
      'Now calling',
      `${appointment.current_serving_token} (${appointment.patients_ahead} ahead)`,
    ],
    [
      'Estimated turn',
      `${appointment.estimated_time || 'Not provided'} (about ${appointment.estimated_wait_minutes} min)`,
    ],
  ];
  return (
    <Sheet
      visible={visible}
      title="Digital clinic pass"
      onClose={onClose}
      footer={<AppButton label="Done" onPress={onClose} />}
    >
      <View style={[styles.pass, { backgroundColor: colors.care.doctor.tint }]}>
        <AppText variant="caption" style={styles.center}>
          {appointment.hospital_name || 'Colombo Outpatient Clinic'}
        </AppText>
        <AppText variant="display">{appointment.my_token}</AppText>
        <AppText variant="caption">Assigned to {username}</AppText>
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.passRow}>
          <AppText variant="caption" muted>
            {label}
          </AppText>
          <AppText style={styles.passValue}>{value}</AppText>
        </View>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  block: { gap: 8 },
  label: { fontWeight: '600' },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.tile,
  },
  pass: {
    alignItems: 'center',
    gap: 4,
    padding: 20,
    borderRadius: radius.list,
  },
  center: { textAlign: 'center' },
  passRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  passValue: { flex: 1, textAlign: 'right', fontWeight: '600' },
});
