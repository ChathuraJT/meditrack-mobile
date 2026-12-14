import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { showMessage } from '@/components/ui/AppMessage';
import { AppText } from '@/components/ui/AppText';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { OptionPills } from '@/components/ui/OptionPills';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  DoctorCard,
  onlineUntil,
  QueueTiles,
} from '@/features/home/DoctorQueue';
import { BookingSheet, PassSheet } from '@/features/home/QueueSheets';
import type { Availability, Doctor, QueueStatus } from '@/features/home/types';
import { apiFetch } from '@/lib/api';
import { useThemeColors } from '@/theme/tokens';
import { bookingMessage, isBookableDate, localDate } from './booking';

export function ChannelDoctorScreen() {
  const colors = useThemeColors();
  const { session } = useAuth();
  const username = session?.user?.username || '';

  // Live Queue State from Backend
  const [queueData, setQueueData] = useState<QueueStatus | null>(null);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [queueError, setQueueError] = useState('');
  const [queueUnavailable, setQueueUnavailable] = useState(false);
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

  // Doctors Search
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsError, setDoctorsError] = useState('');
  const [doctorAttempt, setDoctorAttempt] = useState(0);
  const availabilityRequest = useRef(0);
  const bookingInFlight = useRef(false);
  const queueRequest = useRef(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const fetchLiveQueue = useCallback(async (): Promise<
    QueueStatus | undefined
  > => {
    const request = ++queueRequest.current;
    if (!username) {
      setLoadingQueue(false);
      return;
    }
    try {
      const data = await apiFetch(
        `/api/appointments/my-queue/?username=${encodeURIComponent(username)}`,
      );
      if (request !== queueRequest.current) return;
      if (typeof data?.has_appointment !== 'boolean')
        throw new Error('Invalid queue response');
      setQueueData(data);
      setQueueUnavailable(false);
      setQueueError('');
      return data;
    } catch (error) {
      if (request !== queueRequest.current) return;
      const missing = (error as { status?: number })?.status === 404;
      setQueueUnavailable(missing);
      setQueueData(null);
      setQueueError(
        missing
          ? 'Live queue and appointment booking are not available yet.'
          : 'Unable to load your clinic queue. Check your connection and try again.',
      );
    } finally {
      if (request === queueRequest.current) setLoadingQueue(false);
    }
  }, [username]);

  useFocusEffect(
    useCallback(() => {
      setQueueData(null);
      setQueueError('');
      setQueueUnavailable(false);
      setLoadingQueue(true);
      void fetchLiveQueue();
      const timer = setInterval(() => void fetchLiveQueue(), 30000);
      return () => {
        queueRequest.current++;
        clearInterval(timer);
      };
    }, [fetchLiveQueue]),
  );

  useEffect(
    () => () => {
      availabilityRequest.current++;
    },
    [],
  );

  // Load doctors from backend API
  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        setLoadingDoctors(true);
        setDoctorsError('');
        const data = await apiFetch('/get-doctor/');
        if (!active) return;
        if (!Array.isArray(data?.doctors))
          throw new Error('Invalid doctor response');
        setDoctors(data.doctors);
        const live = data.doctors.find((d: Doctor) => d.is_available);
        setSelectedQueueDoctor(live || data.doctors[0] || null);
      } catch {
        if (active) {
          setDoctors([]);
          setSelectedQueueDoctor(null);
          setDoctorsError('Unable to load doctors. Please try again.');
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    void loadDoctors();
    return () => {
      active = false;
    };
  }, [doctorAttempt]);

  // Check Doctor Availability when modal opens or date changes
  const checkAvailability = async (docId: string, date: string) => {
    const request = ++availabilityRequest.current;
    setAvailability(null);
    if (!isBookableDate(date)) {
      setCheckingAvailability(false);
      setAvailability({
        checked: true,
        available: false,
        message: 'Enter a valid date (YYYY-MM-DD), today or later.',
      });
      return;
    }
    try {
      setCheckingAvailability(true);
      setAvailability(null);
      const res = await apiFetch(
        `/api/appointments/availability/?doctor_id=${encodeURIComponent(docId)}&date=${encodeURIComponent(date)}`,
      );
      if (request !== availabilityRequest.current) return;
      if (typeof res?.available !== 'boolean')
        throw new Error('Invalid availability response');
      if (res) {
        setAvailability({
          checked: true,
          available: res.available,
          doctorId: docId,
          date,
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
      if (request !== availabilityRequest.current) return;
      setAvailability({
        checked: true,
        available: false,
        message: 'Could not verify doctor schedule. Please try again.',
      });
    } finally {
      if (request === availabilityRequest.current)
        setCheckingAvailability(false);
    }
  };

  const handleOpenBooking = (doc: Doctor) => {
    if (
      !username ||
      queueUnavailable ||
      loadingQueue ||
      bookingInFlight.current
    )
      return;
    setSelectedDoctorForBooking(doc);
    const today = localDate();
    setBookingDate(today);
    setBookingReason('');
    setBookingModalVisible(true);
    checkAvailability(doc.doctor_id, today);
  };

  const handleConfirmBooking = async () => {
    if (
      !username ||
      !selectedDoctorForBooking ||
      !availability?.available ||
      checkingAvailability ||
      bookingInFlight.current ||
      !isBookableDate(bookingDate) ||
      availability.doctorId !== selectedDoctorForBooking.doctor_id ||
      availability.date !== bookingDate
    )
      return;
    bookingInFlight.current = true;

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
      bookingInFlight.current = false;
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

  const activeAppt = queueData?.has_appointment
    ? queueData.appointment
    : undefined;
  const closeBooking = () => {
    if (bookingInFlight.current) return;
    availabilityRequest.current++;
    setBookingModalVisible(false);
  };

  const bookingOff = queueUnavailable || loadingQueue;

  return (
    <Screen
      footer={
        activeAppt ? (
          <AppButton
            label="Show digital pass"
            onPress={() => setPassModalVisible(true)}
          />
        ) : (
          <AppButton
            label={activeQueueDoctor ? 'Book token' : 'No doctors available'}
            disabled={!activeQueueDoctor || !username || bookingOff}
            onPress={() => {
              if (activeQueueDoctor) handleOpenBooking(activeQueueDoctor);
            }}
          />
        )
      }
    >
      <ScreenHeader
        title="Channel a doctor"
        subtitle="Find a doctor, book a visit and follow your clinic queue."
      />
      {loadingQueue ? (
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel="Loading clinic queue"
        />
      ) : (
        <AppCard>
          <CardHeader
            icon="clipboard-outline"
            area="doctor"
            title="Doctor queue"
            right={
              <Badge
                label={
                  queueError
                    ? 'Unavailable'
                    : activeAppt
                      ? 'Token active'
                      : 'No active queue'
                }
                tone={activeAppt ? 'doctor' : 'neutral'}
              />
            }
          />
          {queueError ? (
            <>
              <AppText accessibilityRole="alert">{queueError}</AppText>
              {!queueUnavailable && (
                <AppButton
                  variant="tonal"
                  label="Try again"
                  onPress={() => void fetchLiveQueue()}
                />
              )}
            </>
          ) : (
            <>
              <QueueTiles appointment={activeAppt} />
              {!activeAppt && doctors.length > 0 && (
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
                {activeAppt
                  ? `${activeAppt.doctor_name} · ${activeAppt.hospital_name || 'Colombo Outpatient Clinic'}`
                  : !activeQueueDoctor
                    ? 'No doctor to show yet.'
                    : activeQueueDoctor.is_available
                      ? `${activeQueueDoctor.doctors_name} is ${onlineUntil(activeQueueDoctor)}`
                      : `${activeQueueDoctor.doctors_name} is offline`}
              </AppText>
            </>
          )}
        </AppCard>
      )}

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
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel="Loading doctors"
          />
        ) : doctorsError ? (
          <>
            <AppText accessibilityRole="alert">{doctorsError}</AppText>
            <AppButton
              variant="tonal"
              label="Retry loading doctors"
              onPress={() => setDoctorAttempt((value) => value + 1)}
            />
          </>
        ) : filteredDoctors.length === 0 ? (
          <AppText muted>No doctors match your search or filter.</AppText>
        ) : (
          filteredDoctors.map((doc) => (
            <DoctorCard
              key={doc.doctor_id}
              doctor={doc}
              label={
                queueUnavailable
                  ? 'Booking unavailable'
                  : loadingQueue
                    ? 'Checking booking service…'
                    : undefined
              }
              disabled={bookingOff}
              onBook={() => handleOpenBooking(doc)}
            />
          ))
        )}
      </AppCard>

      <BookingSheet
        visible={bookingModalVisible}
        onClose={closeBooking}
        doctors={doctors}
        doctor={selectedDoctorForBooking}
        onDoctor={(doc) => {
          if (bookingInFlight.current) return;
          setSelectedDoctorForBooking(doc);
          checkAvailability(doc.doctor_id, bookingDate);
        }}
        date={bookingDate}
        onDate={(text) => {
          setBookingDate(text);
          if (selectedDoctorForBooking)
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

export default ChannelDoctorScreen;
