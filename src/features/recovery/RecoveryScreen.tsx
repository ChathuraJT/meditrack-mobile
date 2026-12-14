import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { CardHeader } from '@/components/ui/CardHeader';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { ListGroup, ListRow } from '@/components/ui/ListGroup';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  dateKey,
  formatDate,
  type CheckInFeeling,
  type DemoScenario,
  type DemoState,
  type RecoveryCheckIn,
} from '@/features/care/demoData';
import {
  loadDemoState,
  resetDemoState,
  saveDemoState,
} from '@/features/care/demoService';
import { radius, useThemeColors } from '@/theme/tokens';
import { CheckInSheet, type CheckInAnswers } from './CheckInSheet';
import { FeelingCard, PlanCard, SeverityCard } from './RecoveryCards';

const newCheckIn: CheckInAnswers = {
  feeling: 'Better',
  severity: 4,
  activity: 'Normal',
  sideEffects: 'None reported',
  notes: '',
};

function getDemoScenario(): DemoScenario {
  return 'approved';
}

export function RecoveryScreen() {
  const colors = useThemeColors();
  const scenario = getDemoScenario();
  const [state, setState] = useState<DemoState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [section, setSection] = useState<'overview' | 'check-ins' | 'plan'>(
    'overview',
  );
  const [form, setForm] = useState<CheckInAnswers | null>(null);
  const [followUpDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return date.toISOString().slice(0, 10);
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    if (scenario === 'error') {
      setLoading(false);
      setError(true);
      return;
    }
    const next = await loadDemoState(scenario);
    setState(next);
    setLoading(false);
  }, [scenario]);
  // Loading is an external-storage synchronization, not derived render state.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const todayCheckIn = state?.checkIns.find(
    (item) => item.date === dateKey(new Date()),
  );
  const openCheckIn = (feeling?: CheckInFeeling) => {
    const start = todayCheckIn ?? newCheckIn;
    setForm({ ...start, feeling: feeling ?? start.feeling });
  };
  const saveCheckIn = async ({
    feeling,
    severity,
    activity,
    sideEffects,
    notes,
  }: CheckInAnswers) => {
    if (!state) return;
    const today = dateKey(new Date());
    const nextCheckIn: RecoveryCheckIn = {
      id: todayCheckIn?.id ?? `check-in-${today}`,
      date: today,
      savedAt: new Date().toISOString(),
      feeling,
      severity,
      activity,
      sideEffects,
      notes,
      status: 'Awaiting review',
    };
    const remaining = state.checkIns.filter(
      (item) => item.id !== nextCheckIn.id,
    );
    const next = {
      ...state,
      checkIns: [...remaining, nextCheckIn].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    };
    setState(next);
    await saveDemoState(next);
    setForm(null);
  };

  if (loading)
    return (
      <Screen>
        <ScreenHeader title="Recovery" />
        <ActivityIndicator
          color={colors.care.recovery.solid}
          accessibilityLabel="Loading recovery plan"
        />
      </Screen>
    );
  if (error)
    return (
      <Screen footer={<AppButton label="Retry" onPress={() => void load()} />}>
        <ScreenHeader title="Recovery" />
        <AppCard>
          <AppText variant="heading">Could not load demo plan</AppText>
          <AppText muted>This is a simulated fetch error.</AppText>
        </AppCard>
      </Screen>
    );
  if (!state?.prescription)
    return (
      <Screen>
        <ScreenHeader title="Recovery" />
        <AppCard>
          <AppText variant="heading">No doctor-reviewed recovery plan</AppText>
          <AppText muted>
            {scenario === 'pending'
              ? 'The plan is pending doctor approval. Pending content is not shown as active.'
              : 'There is no approved plan available in this demo state.'}
          </AppText>
        </AppCard>
      </Screen>
    );

  const plan = state.prescription;
  const dueDoses = state.doses.filter(
    (dose) => new Date(`${dose.date}T${dose.time}:00+05:30`) <= new Date(),
  ).length;
  const takenDoses = state.records.filter(
    (record) => record.status === 'taken',
  ).length;
  const adherence = dueDoses
    ? `${Math.round((takenDoses / dueDoses) * 100)}%`
    : '—';

  return (
    <Screen
      footer={
        <AppButton
          label={
            todayCheckIn ? 'Edit today’s check-in' : 'Log today’s check-in'
          }
          onPress={() => openCheckIn()}
        />
      }
    >
      <ScreenHeader
        eyebrow={`Doctor-reviewed plan · Version ${plan.version}`}
        title="Recovery"
        subtitle="Reported symptoms improving"
        chips={{
          label: 'Recovery sections',
          items: [
            { value: 'overview', label: 'Overview' },
            { value: 'check-ins', label: 'Check-ins' },
            { value: 'plan', label: 'Plan' },
          ],
          selected: section,
          onSelect: setSection,
        }}
      />
      <DemoNotice>
        The plan and the first check-ins are examples, not your health
        information.
      </DemoNotice>
      {scenario === 'offline' && (
        <AppText variant="caption" muted>
          Offline demo data · locally saved check-ins remain available.
        </AppText>
      )}
      {scenario === 'update-pending' && (
        <View
          style={[styles.banner, { backgroundColor: colors.warningSurface }]}
        >
          <AppText variant="caption" style={{ color: colors.warningText }}>
            A newer recovery plan version is awaiting review. This screen
            remains on approved version {plan.version}.
          </AppText>
        </View>
      )}

      {section !== 'plan' && state.checkIns.length > 0 && (
        <SeverityCard checkIns={state.checkIns.slice(-7)} />
      )}
      {section === 'overview' && (
        <FeelingCard selected={todayCheckIn?.feeling} onSelect={openCheckIn} />
      )}
      {section !== 'check-ins' && <PlanCard plan={plan} />}
      {section === 'plan' && (
        <>
          <AppCard>
            <CardHeader
              icon="medical-outline"
              area="medications"
              title="Medication adherence"
              subtitle="Separate from clinical recovery"
              right={<AppText variant="heading">{adherence}</AppText>}
            />
            <AppText variant="caption" muted>
              Recording medication intake does not confirm clinical recovery.
            </AppText>
          </AppCard>
          <AppCard>
            <CardHeader
              icon="chatbox-ellipses-outline"
              area="doctor"
              title="Doctor notes"
              subtitle={`Next follow-up: ${formatDate(followUpDate)}`}
            />
            <AppText>
              Continue observing the reported symptom pattern and bring
              questions to your follow-up.
            </AppText>
          </AppCard>
        </>
      )}
      {section !== 'plan' && (
        <ListGroup title="Recent check-ins">
          {[...state.checkIns]
            .reverse()
            .slice(0, section === 'overview' ? 3 : undefined)
            .map((checkIn) => (
              <ListRow
                key={checkIn.id}
                left={
                  <View
                    style={[
                      styles.severity,
                      { backgroundColor: colors.care.recovery.tint },
                    ]}
                  >
                    <AppText
                      maxFontSizeMultiplier={1.3}
                      style={[
                        styles.number,
                        { color: colors.care.recovery.text },
                      ]}
                    >
                      {checkIn.severity}
                    </AppText>
                  </View>
                }
                title={`${formatDate(checkIn.date)} · ${checkIn.feeling}`}
                subtitle={[checkIn.activity, checkIn.notes]
                  .filter(Boolean)
                  .join(' · ')}
                right={
                  <Badge
                    label={checkIn.status}
                    tone={
                      checkIn.status === 'Awaiting review'
                        ? 'warning'
                        : 'success'
                    }
                  />
                }
                onPress={
                  checkIn.id === todayCheckIn?.id
                    ? () => openCheckIn()
                    : undefined
                }
              />
            ))}
        </ListGroup>
      )}
      <AppText variant="caption" muted style={styles.center}>
        Not a medical device. Call your doctor if symptoms get worse.
      </AppText>
      {__DEV__ && (
        <AppButton
          compact
          variant="plain"
          label="Reset demo data"
          onPress={() => void resetDemoState(scenario).then(setState)}
        />
      )}

      {form && (
        <CheckInSheet
          start={form}
          editing={!!todayCheckIn}
          onClose={() => setForm(null)}
          onSave={(answers) => void saveCheckIn(answers)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  banner: { padding: 14, borderRadius: radius.tile },
  severity: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
});
