import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { showMessage } from '@/components/ui/AppMessage';
import { AppText } from '@/components/ui/AppText';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { colors, spacing, radius } from '@/theme/tokens';
import { useAuth } from '@/features/auth/AuthProvider';

export function FamilyTreeCard() {
  const { session } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [motherName, setMotherName] = useState('Kanthi Silva');
  const [fatherName, setFatherName] = useState('Sunil Perera');
  const [familyUnitId, setFamilyUnitId] = useState('FAM-2BFE3A5D8BD2');

  const siblings = [
    { id: 'sib-1', name: 'Nimal Perera', relation: 'Brother', age: 26, isPatient: true },
    { id: 'sib-2', name: 'Chamari Perera', relation: 'Sister', age: 22, isPatient: false },
  ];

  const hereditaryRisks = [
    { id: 'hr-1', name: 'Type 2 Diabetes', relative: 'Father', severity: 'High' },
    { id: 'hr-2', name: 'Essential Hypertension', relative: 'Mother', severity: 'Moderate' },
  ];

  const familyAllergies = [
    { id: 'fa-1', allergen: 'Penicillin', relative: 'Mother', severity: 'Severe Anaphylaxis' },
  ];

  const householdExposures = [
    { id: 'he-1', disease: 'Dengue Fever', relative: 'Brother', date: '2026-11-24', status: 'Monitored' },
  ];

  const handleSaveFamily = () => {
    if (!motherName.trim() || !fatherName.trim()) {
      showMessage('Required Fields', 'Please enter both Mother and Father full names.');
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setModalOpen(false);
      showMessage(
        'Demo only',
        'The names were not saved or linked to anyone.'
      );
    }, 1000);
  };

  return (
    <>
      <AppCard style={styles.containerCard}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.iconBox}>
            <Ionicons name="git-network-outline" size={22} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <AppText style={styles.title}>Family Tree & Genetics</AppText>
              <View style={styles.unitBadge}>
                <AppText style={styles.unitBadgeText}>{familyUnitId}</AppText>
              </View>
            </View>
            <AppText variant="caption" muted>
              Hereditary health & allergy lineage
            </AppText>
          </View>
          <Pressable
            style={styles.editBtn}
            onPress={() => setModalOpen(true)}
          >
            <Ionicons name="pencil" size={14} color="#0284C7" />
            <AppText style={styles.editBtnText}>Edit</AppText>
          </Pressable>
        </View>

        <DemoNotice>This is not your family. Tell your doctor about real family conditions.</DemoNotice>

        {/* Visual Pedigree Tree Nodes */}
        <View style={styles.pedigreeSection}>
          <AppText variant="caption" style={styles.sectionSubhead}>PARENTS (LINEAGE ANCHOR)</AppText>
          <View style={styles.parentsRow}>
            {/* Father Node */}
            <View style={styles.parentTile}>
              <View style={[styles.avatarCircle, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="person" size={16} color="#0284C7" />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="caption" muted>Father</AppText>
                <AppText style={styles.parentName}>{fatherName}</AppText>
                <AppText variant="caption" style={{ color: '#D97706', fontSize: 10 }}>
                  • Type 2 Diabetes
                </AppText>
              </View>
            </View>

            {/* Mother Node */}
            <View style={styles.parentTile}>
              <View style={[styles.avatarCircle, { backgroundColor: '#FCE7F3' }]}>
                <Ionicons name="person" size={16} color="#DB2777" />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="caption" muted>Mother</AppText>
                <AppText style={styles.parentName}>{motherName}</AppText>
                <AppText variant="caption" style={{ color: '#E11D48', fontSize: 10 }}>
                  • Penicillin Allergy
                </AppText>
              </View>
            </View>
          </View>

          {/* Linking Branch Line */}
          <View style={styles.branchContainer}>
            <View style={styles.verticalBranchLine} />
            <View style={styles.horizontalBranchLine} />
          </View>

          {/* Sibling Nodes */}
          <AppText variant="caption" style={styles.sectionSubhead}>SIBLINGS & HOUSEHOLD CONTACTS</AppText>
          <View style={styles.siblingsRow}>
            {siblings.map((sib) => (
              <View key={sib.id} style={styles.siblingTile}>
                <View style={styles.siblingAvatar}>
                  <Ionicons name="people" size={14} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.siblingName}>{sib.name}</AppText>
                  <AppText variant="caption" muted>{sib.relation} · {sib.age}y</AppText>
                </View>
                {sib.isPatient && (
                  <View style={styles.patientTag}>
                    <AppText style={styles.patientTagText}>Linked</AppText>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Hereditary Risk Shields */}
        <View style={styles.riskShieldSection}>
          <View style={styles.riskShieldHeader}>
            <Ionicons name="alert-circle" size={16} color="#E11D48" />
            <AppText style={styles.riskShieldTitle}>Familial Genetic Risk Flags (AI Clinical Shield)</AppText>
          </View>

          <View style={{ gap: 6 }}>
            {familyAllergies.map((al) => (
              <View key={al.id} style={styles.allergyItem}>
                <AppText style={styles.allergyBadge}>Allergy Warning</AppText>
                <AppText variant="caption" style={{ color: '#9F1239', flex: 1 }}>
                  <AppText style={{ fontWeight: '700' }}>{al.relative}&apos;s {al.allergen} Allergy:</AppText> Auto-excludes Penicillins in Doctor Rx.
                </AppText>
              </View>
            ))}

            {householdExposures.map((he) => (
              <View key={he.id} style={styles.exposureItem}>
                <AppText style={styles.exposureBadge}>Household Contact</AppText>
                <AppText variant="caption" style={{ color: '#047857', flex: 1 }}>
                  <AppText style={{ fontWeight: '700' }}>{he.relative}:</AppText> Confirmed {he.disease} on {he.date} (Transmission monitored).
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </AppCard>

      {/* Edit Parents & Family Tree Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="git-network" size={20} color="#0284C7" />
                <AppText style={styles.modalTitle}>Configure Family Tree</AppText>
              </View>
              <Pressable onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </Pressable>
            </View>

            <AppText variant="caption" muted>
              Entering your Mother and Father&apos;s full legal names automatically anchors your medical pedigree and links siblings sharing your lineage.
            </AppText>

            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              <View>
                <AppText variant="caption" style={styles.inputLabel}>Mother&apos;s Full Legal Name *</AppText>
                <TextInput
                  style={styles.textInput}
                  value={motherName}
                  onChangeText={setMotherName}
                  placeholder="e.g. Kanthi Silva"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View>
                <AppText variant="caption" style={styles.inputLabel}>Father&apos;s Full Legal Name *</AppText>
                <TextInput
                  style={styles.textInput}
                  value={fatherName}
                  onChangeText={setFatherName}
                  placeholder="e.g. Sunil Perera"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <AppButton
                label={saving ? 'Linking...' : 'Save & Link Family Tree'}
                onPress={handleSaveFamily}
                disabled={saving}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  containerCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#0284C7',
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  unitBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unitBadgeText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#0369A1',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  editBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  sectionSubhead: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  pedigreeSection: {
    backgroundColor: '#F8FAFC',
    borderRadius: radius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: spacing.xs,
  },
  parentsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  parentTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FFFFFF',
    padding: spacing.xs + 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  branchContainer: {
    alignItems: 'center',
    marginVertical: 2,
  },
  verticalBranchLine: {
    width: 2,
    height: 8,
    backgroundColor: '#CBD5E1',
  },
  horizontalBranchLine: {
    width: '60%',
    height: 2,
    backgroundColor: '#CBD5E1',
  },
  siblingsRow: {
    gap: spacing.xs,
  },
  siblingTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FFFFFF',
    padding: spacing.xs + 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  siblingAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  siblingName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  patientTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  patientTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#059669',
  },
  riskShieldSection: {
    backgroundColor: '#FFF1F2',
    borderRadius: radius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#FECDD3',
    gap: 6,
  },
  riskShieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  riskShieldTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9F1239',
  },
  allergyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#E11D48',
  },
  allergyBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: '#E11D48',
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  exposureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#059669',
  },
  exposureBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: '#047857',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  inputLabel: {
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  modalActions: {
    marginTop: spacing.xs,
  },
});
