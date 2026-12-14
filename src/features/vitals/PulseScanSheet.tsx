import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { Sheet } from '@/components/ui/Sheet';
import { useThemeColors } from '@/theme/tokens';
import { addSimulatedReading, usePulseReadings } from './pulse';

const SECONDS = 8;

export function PulseScanSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colors = useThemeColors();
  const { solid, tint } = colors.care.vitals;
  const latest = usePulseReadings().at(-1);
  const [seconds, setSeconds] = useState<number | null>(null);
  const scanning = seconds !== null;

  useEffect(() => {
    if (seconds === null) return;
    const timer = setTimeout(() => {
      if (seconds + 1 < SECONDS) return setSeconds(seconds + 1);
      setSeconds(null);
      addSimulatedReading();
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const close = () => {
    setSeconds(null);
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      title="Fingertip pulse scan"
      onClose={close}
      footer={
        <AppButton
          label={scanning ? 'Scanning in progress…' : 'Start 8s pulse scan'}
          disabled={scanning}
          onPress={() => setSeconds(0)}
        />
      }
    >
      <DemoNotice>
        The camera is not used. The result is a random number.
      </DemoNotice>
      <View style={styles.center}>
        <View
          style={[
            styles.ring,
            {
              backgroundColor: tint,
              borderColor: scanning ? solid : colors.divider,
            },
          ]}
        >
          <Ionicons name="heart" size={56} color={solid} accessible={false} />
        </View>
        {scanning ? (
          <AppText accessibilityLiveRegion="polite">
            Simulating a scan… {seconds}s / {SECONDS}s
          </AppText>
        ) : (
          <>
            <AppText variant="caption" muted>
              Latest simulated reading
            </AppText>
            <AppText variant="value">
              {latest?.bpm} <AppText muted>bpm</AppText>
            </AppText>
          </>
        )}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  ring: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
