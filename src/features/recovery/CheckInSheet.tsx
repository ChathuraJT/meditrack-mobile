import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { OptionPills } from '@/components/ui/OptionPills';
import { Sheet } from '@/components/ui/Sheet';
import type {
  ActivityLevel,
  CheckInFeeling,
  RecoveryCheckIn,
} from '@/features/care/demoData';
import { radius, useThemeColors } from '@/theme/tokens';

export type CheckInAnswers = Pick<
  RecoveryCheckIn,
  'feeling' | 'severity' | 'activity' | 'sideEffects' | 'notes'
>;

const feelings: { value: CheckInFeeling; label: string }[] = [
  { value: 'Better', label: 'Better' },
  { value: 'Same', label: 'Same' },
  { value: 'Worse', label: 'Worse' },
];
const activities: { value: ActivityLevel; label: string }[] = [
  { value: 'Normal', label: 'Normal' },
  { value: 'Some difficulty', label: 'Some difficulty' },
  { value: 'Significant difficulty', label: 'Significant difficulty' },
];

/** Mount it when the form opens, so it starts from the given answers. */
export function CheckInSheet({
  start,
  editing,
  onClose,
  onSave,
}: {
  start: CheckInAnswers;
  editing: boolean;
  onClose: () => void;
  onSave: (answers: CheckInAnswers) => void;
}) {
  const colors = useThemeColors();
  const [answers, setAnswers] = useState(start);
  const set = (change: Partial<CheckInAnswers>) =>
    setAnswers((current) => ({ ...current, ...change }));
  return (
    <Sheet
      visible
      title={editing ? 'Edit today’s check-in' : 'Daily check-in'}
      onClose={onClose}
      footer={
        <AppButton label="Save check-in" onPress={() => onSave(answers)} />
      }
    >
      <AppText style={styles.label}>How do you feel today?</AppText>
      <OptionPills
        items={feelings}
        selected={answers.feeling}
        onSelect={(feeling) => set({ feeling })}
      />
      <AppText style={styles.label}>
        Main symptom severity: {answers.severity}/10
      </AppText>
      <View style={styles.numbers}>
        {Array.from({ length: 11 }, (_, value) => {
          const on = value === answers.severity;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={`Severity ${value} of 10`}
              accessibilityState={{ checked: on }}
              onPress={() => set({ severity: value })}
              style={[
                styles.number,
                { backgroundColor: on ? colors.button : colors.subtle },
              ]}
            >
              <AppText
                style={[
                  styles.label,
                  { color: on ? colors.onButton : colors.text },
                ]}
              >
                {value}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" muted>
        0 = no symptoms · 10 = most severe
      </AppText>
      <AppText style={styles.label}>Ability to do daily activities</AppText>
      <OptionPills
        items={activities}
        selected={answers.activity}
        onSelect={(activity) => set({ activity })}
      />
      <AppInput
        label="Side effects"
        value={answers.sideEffects}
        onChangeText={(sideEffects) => set({ sideEffects })}
        placeholder="None reported / add details"
      />
      <AppInput
        label="Notes (optional)"
        value={answers.notes}
        onChangeText={(notes) => set({ notes })}
        placeholder="Anything your doctor should know"
        multiline
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '600' },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  number: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
