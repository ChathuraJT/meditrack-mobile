import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { showMessage } from '@/components/ui/AppMessage';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { Sheet } from '@/components/ui/Sheet';
import { radius, useThemeColors } from '@/theme/tokens';

const familyUnitId = 'FAM-2BFE3A5D8BD2';
const siblings = [
  { name: 'Nimal Perera', relation: 'Brother', age: 26, isPatient: true },
  { name: 'Chamari Perera', relation: 'Sister', age: 22, isPatient: false },
];

export function FamilyTreeCard() {
  const colors = useThemeColors();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [motherName, setMotherName] = useState('Kanthi Silva');
  const [fatherName, setFatherName] = useState('Sunil Perera');

  const handleSaveFamily = () => {
    if (!motherName.trim() || !fatherName.trim()) {
      showMessage(
        'Required Fields',
        'Please enter both Mother and Father full names.',
      );
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setModalOpen(false);
      showMessage('Demo only', 'The names were not saved or linked to anyone.');
    }, 1000);
  };

  return (
    <AppCard>
      <CardHeader
        icon="git-network-outline"
        area="doctor"
        title="Family tree & genetics"
        subtitle={familyUnitId}
      />
      <DemoNotice>
        This is not your family. Tell your doctor about real family conditions.
      </DemoNotice>

      <AppText variant="caption" muted style={styles.section}>
        Parents
      </AppText>
      <Person
        name={fatherName}
        detail="Father · Type 2 Diabetes"
        badge={<Badge label="Condition" tone="warning" />}
      />
      <Person
        name={motherName}
        detail="Mother · Penicillin allergy"
        badge={<Badge label="Allergy" tone="error" />}
      />
      <AppText variant="caption" muted style={styles.section}>
        Siblings and household contacts
      </AppText>
      {siblings.map((person) => (
        <Person
          key={person.name}
          name={person.name}
          detail={`${person.relation} · ${person.age}y`}
          badge={person.isPatient && <Badge label="Linked" tone="success" />}
        />
      ))}

      <View style={[styles.note, { backgroundColor: colors.errorSurface }]}>
        <AppText style={[styles.bold, { color: colors.errorText }]}>
          Allergy warning
        </AppText>
        <AppText variant="caption" style={{ color: colors.errorText }}>
          Mother’s Penicillin allergy: auto-excludes Penicillins in Doctor Rx.
        </AppText>
      </View>
      <View style={[styles.note, { backgroundColor: colors.warningSurface }]}>
        <AppText style={[styles.bold, { color: colors.warningText }]}>
          Household contact
        </AppText>
        <AppText variant="caption" style={{ color: colors.warningText }}>
          Brother: confirmed Dengue Fever on 2026-11-24 (transmission
          monitored).
        </AppText>
      </View>
      <AppButton
        variant="tonal"
        icon="pencil-outline"
        label="Edit family tree"
        onPress={() => setModalOpen(true)}
      />

      <Sheet
        visible={modalOpen}
        title="Edit family tree"
        subtitle="Your parents’ full names link brothers and sisters in the same family."
        onClose={() => setModalOpen(false)}
        footer={
          <AppButton
            label={saving ? 'Linking...' : 'Save & Link Family Tree'}
            loading={saving}
            onPress={handleSaveFamily}
          />
        }
      >
        <AppInput
          label="Mother’s full legal name"
          value={motherName}
          onChangeText={setMotherName}
          placeholder="e.g. Kanthi Silva"
        />
        <AppInput
          label="Father’s full legal name"
          value={fatherName}
          onChangeText={setFatherName}
          placeholder="e.g. Sunil Perera"
        />
      </Sheet>
    </AppCard>
  );
}

function Person({
  name,
  detail,
  badge,
}: {
  name: string;
  detail: string;
  badge: React.ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <View style={[styles.person, { backgroundColor: colors.background }]}>
      <View style={styles.flex}>
        <AppText style={styles.bold}>{name}</AppText>
        <AppText variant="caption" muted>
          {detail}
        </AppText>
      </View>
      {badge}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '600' },
  section: { fontWeight: '700' },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.tile,
  },
  note: { padding: 14, gap: 2, borderRadius: radius.tile },
});
