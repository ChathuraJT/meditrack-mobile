import { useSyncExternalStore } from 'react';
import { Alert, Modal, Platform, StyleSheet, View } from 'react-native';

import { radius, spacing, useThemeColors } from '@/theme/tokens';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

type Message = {
  title: string;
  body: string;
  button: { text: string; onPress?: () => void };
};

let current: Message | null = null;
const listeners = new Set<() => void>();

function setCurrent(message: Message | null) {
  current = message;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Shows a message on every platform. Alert.alert does nothing in a browser. */
export function showMessage(
  title: string,
  body: string,
  button: Message['button'] = { text: 'OK' },
) {
  if (Platform.OS === 'web') setCurrent({ title, body, button });
  else Alert.alert(title, body, [button]);
}

/** Draws browser messages. Mounted once, in the root layout. */
export function MessageHost() {
  const message = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  const colors = useThemeColors();
  // Mounting the Modal only when needed puts it above any dialog already open.
  if (!message) return null;
  const close = () => setCurrent(null);
  return (
    <Modal visible transparent onRequestClose={close}>
      <View style={styles.overlay}>
        <View
          accessibilityRole="alert"
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <AppText variant="heading" style={{ color: colors.text }}>
            {message.title}
          </AppText>
          <AppText style={{ color: colors.text }}>{message.body}</AppText>
          <AppButton
            label={message.button.text}
            onPress={() => {
              close();
              message.button.onPress?.();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(8, 25, 48, 0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.md,
  },
});
