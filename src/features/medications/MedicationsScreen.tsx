import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { ListGroup } from '@/components/ui/ListGroup';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Sheet } from '@/components/ui/Sheet';
import { StatTile } from '@/components/ui/StatTile';
import { radius, useThemeColors } from '@/theme/tokens';

const slots = ['Morning', 'Afternoon', 'Evening', 'Night'] as const;
type Slot = (typeof slots)[number];

interface PrescriptionItem {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  timeSlots: Slot[];
  bnfCitation: string;
}

const prescriptions: PrescriptionItem[] = [
  {
    id: 'med-1',
    name: 'Paracetamol 500mg Oral Tablet',
    dosage: '1 Tablet (500mg)',
    frequency: 'Every 6-8 hours (TDS)',
    duration: '5 Days',
    instructions:
      'Take after meals for fever and body aches. Do not exceed 4g/day.',
    timeSlots: ['Morning', 'Afternoon', 'Evening', 'Night'],
    bnfCitation: 'BNF 70, Section 4.7 Pain (p. 372)',
  },
  {
    id: 'med-2',
    name: 'Oseltamivir 75mg Capsule',
    dosage: '1 Capsule (75mg)',
    frequency: 'Twice daily (BD)',
    duration: '5 Days',
    instructions: 'Take with food to minimize GI disturbance.',
    timeSlots: ['Morning', 'Night'],
    bnfCitation: 'BNF 70, Section 5.3 Viral Infections (p. 562)',
  },
  {
    id: 'med-3',
    name: 'Cetirizine 10mg Tablet',
    dosage: '1 Tablet (10mg)',
    frequency: 'Once daily at bedtime',
    duration: '7 Days',
    instructions: 'Take at night. May cause mild drowsiness.',
    timeSlots: ['Night'],
    bnfCitation: 'BNF 70, Section 3.4 Antihistamines (p. 278)',
  },
];

const doseKey = (med: PrescriptionItem, slot: Slot) =>
  `${med.id}-${slot.toLowerCase()}`;
const reference = 'RX-2026-MED-84920';

/** The last seven days, ending today. */
function lastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index - 6);
    return date;
  });
}

export function MedicationsScreen() {
  const [section, setSection] = useState<'schedule' | 'prescriptions'>(
    'schedule',
  );
  const [days] = useState(lastSevenDays);
  const [day, setDay] = useState(6);
  const [qrOpen, setQrOpen] = useState(false);
  const [takenDoses, setTakenDoses] = useState<Record<string, boolean>>({
    'med-1-morning': true,
    'med-1-afternoon': true,
    'med-2-morning': true,
    'med-3-night': false,
  });

  const toggleDose = (key: string) => {
    setTakenDoses((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const total = prescriptions.flatMap((med) => med.timeSlots).length;
  const taken = Object.values(takenDoses).filter(Boolean).length;

  return (
    <Screen>
      <ScreenHeader
        eyebrow="Viral Pharyngitis · Dr. Dulaksha"
        title="Medications"
        subtitle={`${taken} of ${total} doses taken today`}
        chips={{
          label: 'Medication sections',
          items: [
            { value: 'schedule', label: 'Schedule' },
            {
              value: 'prescriptions',
              label: `Prescriptions (${prescriptions.length})`,
            },
          ],
          selected: section,
          onSelect: setSection,
        }}
      />
      <DemoNotice>
        These are not your prescriptions. Do not take medicine based on this
        screen.
      </DemoNotice>

      {section === 'schedule' ? (
        <>
          <DayStrip days={days} selected={day} onSelect={setDay} />
          {day === 6 ? (
            <Schedule
              taken={taken}
              total={total}
              takenDoses={takenDoses}
              onToggle={toggleDose}
            />
          ) : (
            <AppCard>
              <AppText variant="cardTitle">No doses to show</AppText>
              <AppText muted>
                This demo has doses for today only. Earlier days are not
                recorded.
              </AppText>
            </AppCard>
          )}
          <PrescriptionCard onShowQr={() => setQrOpen(true)} />
        </>
      ) : (
        <>
          <PrescriptionCard onShowQr={() => setQrOpen(true)} />
          {prescriptions.map((med) => (
            <AppCard key={med.id}>
              <CardHeader
                icon="medical-outline"
                area="medications"
                title={med.name}
                subtitle={med.dosage}
                right={<Badge label="BNF safe" tone="medications" />}
              />
              <AppText style={styles.semibold}>
                {med.frequency} · {med.duration}
              </AppText>
              <AppText>{med.instructions}</AppText>
              <AppText variant="caption" muted>
                {med.bnfCitation}
              </AppText>
            </AppCard>
          ))}
        </>
      )}
      <AppText variant="caption" muted style={styles.caption}>
        Not a medical device. Ask your doctor or pharmacist before you change a
        dose.
      </AppText>

      <QrSheet visible={qrOpen} onClose={() => setQrOpen(false)} />
    </Screen>
  );
}

function DayStrip({
  days,
  selected,
  onSelect,
}: {
  days: Date[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const colors = useThemeColors();
  return (
    <View style={styles.days}>
      {days.map((date, index) => {
        const on = index === selected;
        return (
          <Pressable
            key={date.toDateString()}
            accessibilityRole="button"
            accessibilityLabel={date.toLocaleDateString([], {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(index)}
            style={({ pressed }) => [
              styles.day,
              { backgroundColor: on ? colors.button : colors.surface },
              pressed && styles.pressed,
            ]}
          >
            <AppText
              maxFontSizeMultiplier={1.3}
              style={[
                styles.small,
                { color: on ? colors.onButton : colors.secondary },
              ]}
            >
              {date.toLocaleDateString([], { weekday: 'short' })}
            </AppText>
            <AppText
              maxFontSizeMultiplier={1.3}
              variant="cardTitle"
              style={{ color: on ? colors.onButton : colors.text }}
            >
              {date.getDate()}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function Schedule({
  taken,
  total,
  takenDoses,
  onToggle,
}: {
  taken: number;
  total: number;
  takenDoses: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  const colors = useThemeColors();
  const percent = Math.round((taken / total) * 100);
  const inSlot = (slot: Slot) =>
    prescriptions.filter((med) => med.timeSlots.includes(slot));
  const nextSlot = slots.find((slot) =>
    inSlot(slot).some((med) => !takenDoses[doseKey(med, slot)]),
  );
  return (
    <>
      <AppCard>
        <AppText variant="cardTitle" accessibilityRole="header">
          Daily adherence
        </AppText>
        <View style={styles.adherence}>
          <ProgressRing
            percent={percent}
            label={`${percent}%`}
            accessibilityLabel={`${taken} of ${total} doses taken, ${percent} percent`}
            color={colors.care.medications.solid}
            track={colors.care.medications.tint}
          />
          <View style={styles.tiles}>
            <StatTile label="Taken" value={String(taken)} />
            <StatTile label="Left" value={String(total - taken)} />
            <StatTile label="Total" value={String(total)} />
          </View>
        </View>
      </AppCard>

      {slots.map((slot) => (
        <ListGroup key={slot} title={slot}>
          {inSlot(slot).map((med) => {
            const key = doseKey(med, slot);
            const done = !!takenDoses[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="checkbox"
                accessibilityLabel={`${med.name}, ${slot}`}
                accessibilityState={{ checked: done }}
                onPress={() => onToggle(key)}
                style={({ pressed }) => [
                  styles.dose,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={28}
                  color={done ? colors.care.recovery.solid : colors.secondary}
                />
                <View style={styles.flex}>
                  <AppText style={styles.semibold}>{med.name}</AppText>
                  <AppText variant="caption" muted>
                    {med.dosage}
                  </AppText>
                </View>
                {!done && slot === nextSlot ? (
                  <View
                    style={[styles.take, { backgroundColor: colors.button }]}
                  >
                    <AppText
                      style={[styles.takeLabel, { color: colors.onButton }]}
                    >
                      Take
                    </AppText>
                  </View>
                ) : (
                  <AppText variant="caption" muted>
                    {done ? 'Taken' : 'Upcoming'}
                  </AppText>
                )}
              </Pressable>
            );
          })}
        </ListGroup>
      ))}
    </>
  );
}

function PrescriptionCard({ onShowQr }: { onShowQr: () => void }) {
  const colors = useThemeColors();
  return (
    <AppCard>
      <CardHeader
        icon="document-text-outline"
        area="medications"
        title="Active prescription"
        subtitle="Example"
        right={<Badge label="Approved" tone="success" />}
      />
      {[
        ['Reference', reference],
        ['Doctor', 'Dr. Dulaksha'],
        ['Hospital', 'MediTrack General Hospital'],
        ['Diagnosis', 'Viral Pharyngitis'],
      ].map(([label, value]) => (
        <View key={label} style={styles.detail}>
          <AppText variant="caption" muted>
            {label}
          </AppText>
          <AppText style={styles.detailValue}>{value}</AppText>
        </View>
      ))}
      <View style={[styles.check, { backgroundColor: colors.successSurface }]}>
        <Ionicons
          name="shield-checkmark"
          size={18}
          color={colors.successText}
        />
        <AppText
          variant="caption"
          style={[styles.flex, { color: colors.successText }]}
        >
          Allergy check passed: No Penicillin cross-reactivity detected
        </AppText>
      </View>
      <AppButton
        variant="tonal"
        icon="qr-code-outline"
        label="Show pharmacy QR"
        onPress={onShowQr}
      />
    </AppCard>
  );
}

function QrSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Sheet
      visible={visible}
      title="Pharmacy QR"
      onClose={onClose}
      footer={<AppButton label="Done" onPress={onClose} />}
    >
      <DemoNotice>
        This is not a real prescription code. A pharmacy cannot use it.
      </DemoNotice>
      <View style={[styles.qr, { backgroundColor: colors.background }]}>
        <Ionicons name="qr-code" size={160} color={colors.text} />
        <AppText variant="cardTitle">{reference}</AppText>
        <AppText variant="caption" muted style={styles.caption}>
          With a real prescription, the pharmacist scans a code like this one.
        </AppText>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  semibold: { fontWeight: '600' },
  small: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  pressed: { opacity: 0.6 },
  caption: { textAlign: 'center' },
  days: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    minHeight: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  adherence: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  tiles: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dose: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
  },
  take: {
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  takeLabel: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  detailValue: { flex: 1, textAlign: 'right', fontWeight: '600' },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.tile,
  },
  qr: {
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: radius.list,
  },
});
