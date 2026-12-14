import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { showMessage } from '@/components/ui/AppMessage';
import { AppText } from '@/components/ui/AppText';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { MiniBars, Sparkline } from '@/components/ui/Charts';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { HeroCard } from '@/components/ui/HeroCard';
import { ListGroup, ListRow } from '@/components/ui/ListGroup';
import { OptionPills } from '@/components/ui/OptionPills';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatTile } from '@/components/ui/StatTile';
import { useAuth } from '@/features/auth/AuthProvider';
import type { RecoveryCheckIn } from '@/features/care/demoData';
import { loadDemoState } from '@/features/care/demoService';
import { bookingMessage, localDate } from '@/features/channel-doctor/booking';
import {
  communityRisk,
  districts,
  riskTone,
} from '@/features/map/demoExposure';
import { readingTime, usePulseReadings } from '@/features/vitals/pulse';
import { apiFetch } from '@/lib/api';
import { layout, radius, useThemeColors } from '@/theme/tokens';
import { BookingSheet, PassSheet } from './QueueSheets';
import type { Availability, Doctor, QueueStatus } from './types';
import { VitalCard } from './VitalCard';

const sections = [
  { value: 'today', label: 'Today' },
  { value: 'medications', label: 'Medications' },
  { value: 'recovery', label: 'Recovery' },
  { value: 'vitals', label: 'Vitals' },
  { value: 'exposure', label: 'Exposure' },
] as const;
const sectionRoutes = {
  medications: '/medications',
  recovery: '/recovery',
  vitals: '/heart-rate',
  exposure: '/map',
} as const;

interface MedicationDose {
  id: string;
  timeSlot: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  timeString: string;
  medicine: string;
  dosage: string;
  mealInstruction: string;
  taken: boolean;
  prescribedBy: string;
}

export function HomeScreen() {
  const { session } = useAuth();
  const username = session?.user?.username ?? '';
  const colors = useThemeColors();
  const onHero = { color: colors.onHero };
  const readings = usePulseReadings();
  const [showAllDoses, setShowAllDoses] = useState(false);
  const [checkIns, setCheckIns] = useState<RecoveryCheckIn[]>([]);

  // Shows the same demo check-ins as the Recovery screen.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void loadDemoState('approved').then((state) => {
        if (active) setCheckIns(state.checkIns);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  // Live Queue State from Backend
  const [queueData, setQueueData] = useState<QueueStatus | null>(null);
  const [passModalVisible, setPassModalVisible] = useState(false);

  // Doctor Selection & Filter State
  const [selectedQueueDoctor, setSelectedQueueDoctor] = useState<Doctor | null>(
    null,
  );
  const [consultantFilter, setConsultantFilter] = useState<'all' | 'available'>(
    'all',
  );

  // Booking Modal State
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] =
    useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState(localDate());
  const [bookingReason, setBookingReason] = useState('');
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Daily Medication Doses
  const [medications, setMedications] = useState<MedicationDose[]>([
    {
      id: 'med-1',
      timeSlot: 'Morning',
      timeString: '08:00 AM',
      medicine: 'Metformin 500mg',
      dosage: '1 Tablet',
      mealInstruction: 'After breakfast',
      taken: true,
      prescribedBy: 'Dr. Nimal Silva',
    },
    {
      id: 'med-2',
      timeSlot: 'Morning',
      timeString: '08:30 AM',
      medicine: 'Paracetamol 500mg',
      dosage: '2 Tablets',
      mealInstruction: 'After food',
      taken: true,
      prescribedBy: 'Dr. Priyantha Perera',
    },
    {
      id: 'med-3',
      timeSlot: 'Afternoon',
      timeString: '01:30 PM',
      medicine: 'Amoxicillin 250mg',
      dosage: '1 Capsule',
      mealInstruction: 'After lunch',
      taken: true,
      prescribedBy: 'Dr. Priyantha Perera',
    },
    {
      id: 'med-4',
      timeSlot: 'Evening',
      timeString: '06:30 PM',
      medicine: 'Vitamin C 500mg',
      dosage: '1 Chewable Tab',
      mealInstruction: 'With water',
      taken: false,
      prescribedBy: 'Dr. Nimal Silva',
    },
    {
      id: 'med-5',
      timeSlot: 'Night',
      timeString: '09:30 PM',
      medicine: 'Montelukast 10mg',
      dosage: '1 Tablet',
      mealInstruction: 'Before bedtime',
      taken: false,
      prescribedBy: 'Dr. Anusha Senaratne',
    },
  ]);

  // Doctors Search
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsError, setDoctorsError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  // Toggle Medication Checkbox
  const toggleDose = (id: string) => {
    setMedications((prev) =>
      prev.map((med) => (med.id === id ? { ...med, taken: !med.taken } : med)),
    );
  };

  const completedDoses = medications.filter((m) => m.taken).length;
  const adherenceRate = Math.round((completedDoses / medications.length) * 100);

  // Fetch Live Queue from Backend
  const fetchLiveQueue = async () => {
    try {
      const data = await apiFetch(
        `/api/appointments/my-queue/?username=${encodeURIComponent(username)}`,
      );
      if (data) {
        setQueueData(data);
      }
      return data;
    } catch (e) {
      console.warn('Queue fetch failed:', e);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(fetchLiveQueue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  // Load doctors from backend API
  useEffect(() => {
    async function loadDoctors() {
      try {
        setLoadingDoctors(true);
        const data = await apiFetch('/get-doctor/');
        if (data?.doctors && data.doctors.length > 0) {
          setDoctors(data.doctors);
          const live = data.doctors.find((d: Doctor) => d.is_available);
          setSelectedQueueDoctor((prev) => prev || live || data.doctors[0]);
        }
      } catch {
        setDoctorsError(
          'Could not load doctors. Check your connection and reopen the app.',
        );
      } finally {
        setLoadingDoctors(false);
      }
    }
    loadDoctors();
  }, []);

  // Check Doctor Availability when modal opens or date changes
  const checkAvailability = async (docId: string, date: string) => {
    try {
      setCheckingAvailability(true);
      setAvailability(null);
      const res = await apiFetch(
        `/api/appointments/availability/?doctor_id=${encodeURIComponent(docId)}&date=${encodeURIComponent(date)}`,
      );
      if (res) {
        setAvailability({
          checked: true,
          available: !!res.available,
          doctor_name: res.doctor_name,
          start_time: res.start_time,
          end_time: res.end_time,
          next_token: res.next_token,
          message: res.message,
        });
        if (res.doctor_name) {
          setSelectedDoctorForBooking((prev) =>
            prev ? { ...prev, doctors_name: res.doctor_name } : prev,
          );
        }
      }
    } catch {
      setAvailability({
        checked: true,
        available: false,
        message: 'Could not verify doctor schedule. Please try again.',
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleOpenBooking = (doc: Doctor) => {
    setSelectedDoctorForBooking(doc);
    const today = localDate();
    setBookingDate(today);
    setBookingReason('');
    setBookingModalVisible(true);
    checkAvailability(doc.doctor_id, today);
  };

  const handleConfirmBooking = async () => {
    if (!selectedDoctorForBooking || !availability?.available) return;

    try {
      setBookingSubmitting(true);
      const res = await apiFetch('/api/appointments/book/', {
        method: 'POST',
        body: JSON.stringify({
          doctor_id: selectedDoctorForBooking.doctor_id,
          doctor_name: selectedDoctorForBooking.doctors_name,
          hospital_name: selectedDoctorForBooking.working_hospital,
          appointment_date: bookingDate,
          patient_username: username,
          reason: bookingReason,
        }),
      });

      if (!res?.appointment)
        throw new Error(
          'The server did not confirm your appointment. Check your queue before trying again.',
        );
      if (res.appointment) {
        setBookingModalVisible(false);
        const queue = await fetchLiveQueue();
        const { title, body } = bookingMessage(res);
        // The pass shows one appointment, which may not be the one just booked.
        showMessage(
          title,
          body,
          queue?.appointment?.id === res.appointment.id
            ? {
                text: 'View Queue Pass',
                onPress: () => setPassModalVisible(true),
              }
            : undefined,
        );
      }
    } catch (err: any) {
      showMessage(
        'Booking not completed',
        err?.message || 'Could not complete booking. Please try again.',
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  const activeQueueDoctor =
    selectedQueueDoctor || doctors.find((d) => d.is_available) || doctors[0];

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.doctors_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.degrees?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.working_hospital?.toLowerCase().includes(searchQuery.toLowerCase());
    if (consultantFilter === 'available') {
      return matchesSearch && doc.is_available;
    }
    return matchesSearch;
  });

  const activeAppt = queueData?.appointment;
  const nextDose = medications.find((med) => !med.taken);
  const symptoms = checkIns.slice(-5).map((item) => item.severity);
  const severity = symptoms.at(-1);
  const improving = severity !== undefined && severity < symptoms[0];
  // An example score: half from the demo doses, half from the demo symptoms.
  const careScore = Math.round(
    severity === undefined
      ? adherenceRate
      : adherenceRate / 2 + (10 - severity) * 5,
  );
  const pulse = readings.at(-1);
  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? 'Good morning'
      : now.getHours() < 17
        ? 'Good afternoon'
        : 'Good evening';

  return (
    <Screen>
      <ScreenHeader
        eyebrow={`${greeting}, ${username}`}
        title="Today"
        subtitle={now.toLocaleDateString([], {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })}
        chips={{
          label: 'Sections',
          items: sections,
          selected: 'today',
          onSelect: (section) => {
            if (section !== 'today') router.navigate(sectionRoutes[section]);
          },
        }}
      />

      <HeroCard>
        <View style={styles.between}>
          <AppText variant="cardTitle" style={onHero}>
            Care score
          </AppText>
          <View
            style={[styles.heroBadge, { backgroundColor: colors.heroWell }]}
          >
            <AppText style={[styles.badgeText, onHero]}>Demo score</AppText>
          </View>
        </View>
        <View style={styles.heroBody}>
          <ProgressRing
            percent={careScore}
            label={String(careScore)}
            accessibilityLabel={`Demo care score ${careScore} out of 100`}
            size={108}
            stroke={14}
            color={colors.onHero}
            track={colors.heroTrack}
            textColor={colors.onHero}
          />
          <View style={styles.heroRows}>
            {[
              ['Doses taken', `${completedDoses} of ${medications.length}`],
              [
                'Symptoms',
                severity === undefined
                  ? 'No check-in'
                  : improving
                    ? 'Improving'
                    : 'Not improving',
              ],
              ['Area exposure', communityRisk],
            ].map(([label, value]) => (
              <View key={label} style={styles.between}>
                <AppText variant="caption" style={onHero}>
                  {label}
                </AppText>
                <AppText variant="caption" style={[styles.bold, onHero]}>
                  {value}
                </AppText>
              </View>
            ))}
          </View>
        </View>
        <View style={[styles.heroTip, { backgroundColor: colors.heroWell }]}>
          <AppText variant="caption" style={onHero}>
            Not a medical device. Ask your doctor about any change.
          </AppText>
        </View>
      </HeroCard>

      <DemoNotice>
        The score, medicines, vitals and area risk are examples, not your health
        information. The doctor queue is real.
      </DemoNotice>

      <AppCard>
        <CardHeader
          icon="medical-outline"
          area="medications"
          title="Next dose"
          right={
            <AppText variant="caption" muted>
              {medications.length - completedDoses} left today
            </AppText>
          }
        />
        {nextDose ? (
          <>
            <View style={styles.baseline}>
              <AppText variant="value">{clock(nextDose.timeString)}</AppText>
              <AppText muted>{nextDose.timeSlot}</AppText>
            </View>
            <View style={styles.tight}>
              <AppText style={styles.semibold}>{nextDose.medicine}</AppText>
              <AppText variant="caption" muted>
                {nextDose.dosage} · {nextDose.mealInstruction} ·{' '}
                {nextDose.prescribedBy}
              </AppText>
            </View>
            <AppButton
              label="Mark as taken"
              accessibilityLabel={`Mark ${nextDose.medicine} as taken`}
              onPress={() => toggleDose(nextDose.id)}
            />
          </>
        ) : (
          <AppText>All doses for today are marked as taken.</AppText>
        )}
        <AppButton
          variant="plain"
          compact
          label={showAllDoses ? 'Hide all doses' : 'Show all doses'}
          accessibilityState={{ expanded: showAllDoses }}
          onPress={() => setShowAllDoses((open) => !open)}
        />
        {showAllDoses &&
          medications.map((med) => (
            <Pressable
              key={med.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${med.medicine}, ${med.timeSlot}, ${clock(med.timeString)}`}
              accessibilityState={{ checked: med.taken }}
              onPress={() => toggleDose(med.id)}
              style={({ pressed }) => [styles.dose, pressed && styles.pressed]}
            >
              <Ionicons
                name={med.taken ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={
                  med.taken ? colors.care.recovery.solid : colors.secondary
                }
              />
              <View style={styles.flex}>
                <AppText style={styles.semibold}>{med.medicine}</AppText>
                <AppText variant="caption" muted>
                  {clock(med.timeString)} · {med.dosage} · {med.mealInstruction}
                </AppText>
              </View>
              <AppText variant="caption" muted>
                {med.taken ? 'Taken' : 'Not taken'}
              </AppText>
            </Pressable>
          ))}
      </AppCard>

      <View style={styles.grid}>
        <VitalCard
          icon="heart-outline"
          area="vitals"
          title="Heart rate"
          value={String(pulse?.bpm ?? '--')}
          unit="bpm"
          note={pulse ? `Demo · ${readingTime(pulse.at)}` : 'Demo'}
          onPress={() => router.push('/heart-rate')}
        >
          <Sparkline
            values={readings.slice(-9).map((item) => item.bpm)}
            color={colors.care.vitals.solid}
          />
        </VitalCard>
        <VitalCard
          icon="water-outline"
          area="vitals"
          title="SpO2"
          value="98"
          unit="%"
          note="Demo · usual range"
        >
          <View
            style={[styles.track, { backgroundColor: colors.care.vitals.tint }]}
          >
            <View
              style={[
                styles.fill,
                { width: '98%', backgroundColor: colors.care.vitals.solid },
              ]}
            />
          </View>
        </VitalCard>
        <VitalCard
          icon="thermometer-outline"
          area="vitals"
          title="Body temp"
          value="36.6"
          unit="°C"
          note="Demo · no fever"
        />
        <VitalCard
          icon="trending-down-outline"
          area="recovery"
          title="Symptoms"
          value={String(severity ?? '--')}
          unit="/ 10"
          note={`Demo · last ${symptoms.length} check-ins`}
          onPress={() => router.navigate('/recovery')}
        >
          <MiniBars
            values={symptoms}
            max={10}
            color={colors.care.recovery.solid}
          />
        </VitalCard>
      </View>

      <AppCard>
        <CardHeader
          icon="clipboard-outline"
          area="doctor"
          title="Doctor queue"
          right={
            <Badge
              label={activeAppt ? 'Token active' : 'No active queue'}
              tone={activeAppt ? 'doctor' : 'neutral'}
            />
          }
        />
        <View style={styles.tiles}>
          <StatTile
            label="Your token"
            value={activeAppt?.my_token ?? '--'}
            note={activeAppt?.appointment_date ?? 'Not booked'}
          />
          <StatTile
            label="Now calling"
            value={activeAppt?.current_serving_token ?? '--'}
            note={
              activeAppt ? `${activeAppt.patients_ahead} ahead` : 'Queue idle'
            }
          />
          <StatTile
            label="Est. wait"
            value={activeAppt ? `${activeAppt.estimated_wait_minutes}m` : '--'}
            note="~10m / patient"
          />
        </View>
        {activeAppt ? (
          <>
            <AppText variant="caption" muted>
              {activeAppt.doctor_name} ·{' '}
              {activeAppt.hospital_name || 'Colombo Outpatient Clinic'}
            </AppText>
            <AppButton
              variant="tonal"
              label="Show digital pass"
              onPress={() => setPassModalVisible(true)}
            />
          </>
        ) : (
          <>
            {doctors.length > 0 && (
              <OptionPills
                items={doctors.map((doc) => ({
                  value: doc.doctor_id,
                  label: doc.doctors_name,
                  live: doc.is_available,
                }))}
                selected={activeQueueDoctor?.doctor_id}
                onSelect={(id) =>
                  setSelectedQueueDoctor(
                    doctors.find((doc) => doc.doctor_id === id) ?? null,
                  )
                }
              />
            )}
            <AppText variant="caption" muted>
              {!activeQueueDoctor
                ? 'No doctor to show yet.'
                : activeQueueDoctor.is_available
                  ? `${activeQueueDoctor.doctors_name} is ${onlineUntil(activeQueueDoctor)}`
                  : `${activeQueueDoctor.doctors_name} is offline`}
            </AppText>
            <AppButton
              variant="tonal"
              label="Book token"
              disabled={!activeQueueDoctor}
              onPress={() =>
                activeQueueDoctor && handleOpenBooking(activeQueueDoctor)
              }
            />
          </>
        )}
      </AppCard>

      <AppCard>
        <CardHeader
          icon="location-outline"
          area="exposure"
          title="Area risk"
          subtitle="Example districts"
        />
        {districts.map((district) => (
          <View key={district.name} style={styles.between}>
            <View style={styles.flex}>
              <AppText style={styles.semibold}>{district.name}</AppText>
              <AppText variant="caption" muted>
                {district.detail}
              </AppText>
            </View>
            <Badge label={district.risk} tone={riskTone[district.risk]} />
          </View>
        ))}
        <AppButton
          variant="tonal"
          label="Open exposure map"
          onPress={() => router.navigate('/map')}
        />
      </AppCard>

      <AppCard>
        <CardHeader
          icon="medkit-outline"
          area="doctor"
          title="Find a doctor"
          subtitle="Choose a doctor and book a queue token"
        />
        <AppTextInput
          accessibilityLabel="Search doctors"
          placeholder="Search doctor, hospital, degree"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <OptionPills
          items={[
            { value: 'all', label: `All doctors (${doctors.length})` },
            {
              value: 'available',
              label: `Available now (${doctors.filter((d) => d.is_available).length})`,
              live: true,
            },
          ]}
          selected={consultantFilter}
          onSelect={setConsultantFilter}
        />
        {loadingDoctors ? (
          <ActivityIndicator color={colors.primary} />
        ) : doctors.length === 0 ? (
          <AppText accessibilityRole="alert" muted>
            {doctorsError || 'No doctors are listed yet.'}
          </AppText>
        ) : filteredDoctors.length === 0 ? (
          <AppText muted>No doctors match your search or filter.</AppText>
        ) : (
          filteredDoctors.map((doc) => (
            <View
              key={doc.doctor_id}
              style={[styles.doctor, { backgroundColor: colors.background }]}
            >
              <View style={styles.between}>
                <AppText style={[styles.semibold, styles.flex]}>
                  {doc.doctors_name}
                </AppText>
                <Badge
                  label={doc.is_available ? onlineUntil(doc) : doc.register_id}
                  tone={doc.is_available ? 'success' : 'neutral'}
                />
              </View>
              <AppText variant="caption" muted>
                {doc.degrees} · {doc.working_hospital}
              </AppText>
              <AppButton
                compact
                variant="tonal"
                label="Book queue token"
                accessibilityLabel={`Book queue token with ${doc.doctors_name}`}
                onPress={() => handleOpenBooking(doc)}
              />
            </View>
          ))
        )}
        <AppButton
          variant="tonal"
          label="Open Channel Doctor"
          onPress={() => router.push('/channel-doctor')}
        />
      </AppCard>

      <ListGroup title="Health ID">
        <ListRow
          title={username}
          subtitle={session?.user?.id ? `Patient ID: ${session.user.id}` : ''}
        />
        <ListRow
          title="Age, gender and blood group"
          subtitle="Not recorded in this app"
        />
        <ListRow
          title="Drug allergies"
          subtitle="Not recorded in this app. Tell your doctor about any allergies."
        />
        <ListRow
          title="Emergency contact"
          subtitle="Not recorded in this app"
        />
      </ListGroup>
      <AppButton
        variant="danger"
        icon="call-outline"
        label="Call 1990 in an emergency"
        onPress={() => Linking.openURL('tel:1990')}
      />

      <BookingSheet
        visible={bookingModalVisible}
        onClose={() => setBookingModalVisible(false)}
        doctors={doctors}
        doctor={selectedDoctorForBooking}
        onDoctor={(doc) => {
          setSelectedDoctorForBooking(doc);
          checkAvailability(doc.doctor_id, bookingDate);
        }}
        date={bookingDate}
        onDate={(text) => {
          setBookingDate(text);
          if (selectedDoctorForBooking && text.length === 10)
            checkAvailability(selectedDoctorForBooking.doctor_id, text);
        }}
        reason={bookingReason}
        onReason={setBookingReason}
        availability={availability}
        checking={checkingAvailability}
        submitting={bookingSubmitting}
        onConfirm={handleConfirmBooking}
      />
      <PassSheet
        visible={passModalVisible}
        onClose={() => setPassModalVisible(false)}
        appointment={activeAppt}
        username={username}
      />
    </Screen>
  );
}

/** '08:00 AM' reads as '8:00 AM'. */
function clock(time: string) {
  return time.replace(/^0/, '');
}

function onlineUntil(doctor: Doctor) {
  return doctor.available_until
    ? `online until ${doctor.available_until}`
    : 'online';
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tight: { gap: 2 },
  bold: { fontWeight: '700' },
  semibold: { fontWeight: '600' },
  pressed: { opacity: 0.6 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  baseline: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  heroBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  heroBody: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 20,
  },
  heroRows: { flex: 1, minWidth: 150, gap: 10 },
  heroTip: {
    borderRadius: radius.tile,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dose: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: layout.cardGap },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  doctor: { borderRadius: radius.tile, padding: 14, gap: 8 },
});
