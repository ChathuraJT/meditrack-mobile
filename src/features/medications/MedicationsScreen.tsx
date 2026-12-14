import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { colors, spacing, radius } from '@/theme/tokens';
import { useAuth } from '@/features/auth/AuthProvider';

interface PrescriptionItem {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  timeSlots: ('Morning' | 'Afternoon' | 'Evening' | 'Night')[];
  bnfCitation: string;
  safetyCleared: boolean;
}

export function MedicationsScreen() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState<'prescriptions' | 'routine'>('prescriptions');
  const [showQrModal, setShowQrModal] = useState(false);
  
  // Daily dose tracking state
  const [takenDoses, setTakenDoses] = useState<Record<string, boolean>>({
    'med-1-morning': true,
    'med-1-afternoon': true,
    'med-2-morning': true,
    'med-3-night': false,
  });

  const prescriptions: PrescriptionItem[] = [
    {
      id: 'med-1',
      name: 'Paracetamol 500mg Oral Tablet',
      dosage: '1 Tablet (500mg)',
      frequency: 'Every 6-8 hours (TDS)',
      duration: '5 Days',
      instructions: 'Take after meals for fever and body aches. Do not exceed 4g/day.',
      timeSlots: ['Morning', 'Afternoon', 'Evening', 'Night'],
      bnfCitation: 'BNF 70, Section 4.7 Pain (p. 372)',
      safetyCleared: true,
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
      safetyCleared: true,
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
      safetyCleared: true,
    },
  ];

  const toggleDose = (key: string) => {
    setTakenDoses((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalDoses = prescriptions.flatMap((p) => p.timeSlots.map((s) => `${p.id}-${s.toLowerCase()}`));
  const completedCount = totalDoses.filter((k) => takenDoses[k]).length;
  const adherencePercent = Math.round((completedCount / (totalDoses.length || 1)) * 100);

  return (
    <Screen>
      <DemoNotice>
        These are not your prescriptions. Do not take medicine based on this screen.
      </DemoNotice>

      {/* Header Banner */}
      <View style={styles.topBanner}>
        <View style={styles.bannerIconBox}>
          <Ionicons name="medical" size={24} color="#0284C7" />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading" style={styles.bannerTitle}>Digital Prescriptions</AppText>
          <AppText variant="caption" muted>
            Verified by Doctor · BNF 70 Clinical Formulary
          </AppText>
        </View>
        <Pressable
          style={styles.qrButton}
          onPress={() => setShowQrModal(true)}
          accessibilityLabel="Show Pharmacy QR"
        >
          <Ionicons name="qr-code-outline" size={20} color="#0F172A" />
        </Pressable>
      </View>

      {/* Segmented Control */}
      <View style={styles.segmentedContainer}>
        <Pressable
          style={[styles.segment, activeTab === 'prescriptions' && styles.segmentActive]}
          onPress={() => setActiveTab('prescriptions')}
        >
          <Ionicons
            name="document-text-outline"
            size={16}
            color={activeTab === 'prescriptions' ? '#0284C7' : '#64748B'}
          />
          <AppText style={[styles.segmentText, activeTab === 'prescriptions' && styles.segmentTextActive]}>
            Active Rx ({prescriptions.length})
          </AppText>
        </Pressable>

        <Pressable
          style={[styles.segment, activeTab === 'routine' && styles.segmentActive]}
          onPress={() => setActiveTab('routine')}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={16}
            color={activeTab === 'routine' ? '#0284C7' : '#64748B'}
          />
          <AppText style={[styles.segmentText, activeTab === 'routine' && styles.segmentTextActive]}>
            Today&apos;s Pill Tracker ({adherencePercent}%)
          </AppText>
        </Pressable>
      </View>

      {/* TAB 1: ACTIVE PRESCRIPTIONS */}
      {activeTab === 'prescriptions' ? (
        <View style={{ gap: spacing.md }}>
          {/* Encounter Summary Card */}
          <AppCard style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View>
                <AppText variant="caption" muted>Consultant Physician</AppText>
                <AppText style={styles.doctorName}>Dr. Dulaksha</AppText>
                <AppText variant="caption" muted>MediTrack General Hospital</AppText>
              </View>
              <View style={styles.diagnosisBadge}>
                <Ionicons name="pulse" size={14} color="#059669" />
                <AppText style={styles.diagnosisText}>Viral Pharyngitis</AppText>
              </View>
            </View>

            <View style={styles.safetyRow}>
              <Ionicons name="shield-checkmark" size={16} color="#059669" />
              <AppText variant="caption" style={styles.safetyText}>
                Allergy Check Passed: No Penicillin cross-reactivity detected
              </AppText>
            </View>
          </AppCard>

          {/* Medicines List */}
          {prescriptions.map((med, idx) => (
            <AppCard key={med.id} style={styles.medCard}>
              <View style={styles.medHeader}>
                <View style={styles.numberBadge}>
                  <AppText style={styles.numberBadgeText}>#{idx + 1}</AppText>
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.medName}>{med.name}</AppText>
                  <AppText variant="caption" style={styles.medDose}>{med.dosage}</AppText>
                </View>
                <View style={styles.clearedBadge}>
                  <Ionicons name="checkmark-done" size={14} color="#0284C7" />
                  <AppText style={styles.clearedText}>BNF Safe</AppText>
                </View>
              </View>

              <View style={styles.regimenBox}>
                <View style={styles.regimenItem}>
                  <Ionicons name="time-outline" size={14} color="#64748B" />
                  <AppText variant="caption" style={styles.regimenVal}>{med.frequency}</AppText>
                </View>
                <View style={styles.regimenItem}>
                  <Ionicons name="calendar-outline" size={14} color="#64748B" />
                  <AppText variant="caption" style={styles.regimenVal}>{med.duration}</AppText>
                </View>
              </View>

              <View style={styles.instructionBox}>
                <Ionicons name="information-circle-outline" size={15} color="#475569" style={{ marginTop: 2 }} />
                <AppText variant="caption" style={styles.instructionText}>
                  {med.instructions}
                </AppText>
              </View>

              <View style={styles.citationFooter}>
                <AppText variant="caption" style={styles.citationText}>
                  📚 {med.bnfCitation}
                </AppText>
              </View>
            </AppCard>
          ))}
        </View>
      ) : (
        /* TAB 2: TODAY'S PILL ROUTINE */
        <View style={{ gap: spacing.md }}>
          <AppCard style={styles.adherenceCard}>
            <View style={styles.adherenceHeader}>
              <View>
                <AppText variant="heading" style={{ color: '#0F172A' }}>Daily Adherence</AppText>
                <AppText variant="caption" muted>
                  {completedCount} of {totalDoses.length} doses taken today
                </AppText>
              </View>
              <View style={styles.percentCircle}>
                <AppText style={styles.percentText}>{adherencePercent}%</AppText>
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${adherencePercent}%` }]} />
            </View>
          </AppCard>

          {['Morning', 'Afternoon', 'Evening', 'Night'].map((slot) => {
            const slotMeds = prescriptions.filter((p) => p.timeSlots.includes(slot as any));
            if (slotMeds.length === 0) return null;

            return (
              <AppCard key={slot}>
                <View style={styles.slotHeader}>
                  <View style={styles.slotIconBox}>
                    <Ionicons
                      name={slot === 'Night' ? 'moon' : slot === 'Evening' ? 'partly-sunny' : 'sunny'}
                      size={16}
                      color="#0284C7"
                    />
                  </View>
                  <AppText style={styles.slotTitle}>{slot} Regimen</AppText>
                </View>

                <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
                  {slotMeds.map((med) => {
                    const key = `${med.id}-${slot.toLowerCase()}`;
                    const isTaken = !!takenDoses[key];

                    return (
                      <Pressable
                        key={key}
                        style={[styles.doseRow, isTaken && styles.doseRowTaken]}
                        onPress={() => toggleDose(key)}
                      >
                        <View style={[styles.checkbox, isTaken && styles.checkboxActive]}>
                          {isTaken && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                        </View>
                        <View style={{ flex: 1 }}>
                          <AppText style={[styles.doseMedName, isTaken && styles.doseMedNameTaken]}>
                            {med.name}
                          </AppText>
                          <AppText variant="caption" muted>{med.dosage}</AppText>
                        </View>
                        <AppText variant="caption" style={isTaken ? styles.statusTaken : styles.statusPending}>
                          {isTaken ? 'Taken' : 'Due'}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </AppCard>
            );
          })}
        </View>
      )}

      {/* Pharmacy QR Modal */}
      <Modal
        visible={showQrModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQrModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <AppText variant="heading" style={{ color: '#0F172A' }}>Pharmacy Rx QR</AppText>
              <Pressable onPress={() => setShowQrModal(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </Pressable>
            </View>

            <DemoNotice>This is not a real prescription code. A pharmacy cannot use it.</DemoNotice>

            <View style={styles.qrPlaceholder}>
              <Ionicons name="qr-code" size={160} color="#0F172A" />
              <AppText style={styles.qrCodeText}>RX-2026-MED-84920</AppText>
              <AppText variant="caption" muted style={{ textAlign: 'center' }}>
                Present this QR code to the pharmacist for instant digital verification & dispensing.
              </AppText>
            </View>

            <AppButton
              label="Close"
              onPress={() => setShowQrModal(false)}
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.xs,
  },
  bannerIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    color: '#0F172A',
    fontWeight: '700',
  },
  qrButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: radius.sm,
    padding: 3,
    marginBottom: spacing.sm,
    gap: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm - 2,
    gap: 6,
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#0284C7',
    fontWeight: '700',
  },
  summaryCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#0284C7',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  doctorName: {
    fontWeight: '700',
    fontSize: 15,
    color: '#0F172A',
  },
  diagnosisBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  diagnosisText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '700',
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    padding: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.xs,
  },
  safetyText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: '600',
  },
  medCard: {
    gap: spacing.sm,
  },
  medHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  numberBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
  },
  medName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  medDose: {
    color: '#0284C7',
    fontWeight: '600',
    fontSize: 12,
  },
  clearedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  clearedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0284C7',
  },
  regimenBox: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: '#F8FAFC',
    padding: spacing.sm,
    borderRadius: 8,
  },
  regimenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  regimenVal: {
    color: '#334155',
    fontWeight: '600',
  },
  instructionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#F8FAFC',
    padding: spacing.sm,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#94A3B8',
  },
  instructionText: {
    color: '#475569',
    fontSize: 11,
    flex: 1,
  },
  citationFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
  },
  citationText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '500',
  },
  adherenceCard: {
    gap: spacing.sm,
  },
  adherenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontWeight: '800',
    color: '#0284C7',
    fontSize: 14,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0284C7',
    borderRadius: 4,
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: spacing.sm,
  },
  slotIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotTitle: {
    fontWeight: '700',
    fontSize: 13,
    color: '#0F172A',
  },
  doseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  doseRowTaken: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  doseMedName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  doseMedNameTaken: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  statusTaken: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  statusPending: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D97706',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qrPlaceholder: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  qrCodeText: {
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#0F172A',
    fontSize: 13,
  },
});
