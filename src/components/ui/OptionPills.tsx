import { Pressable, StyleSheet, View } from 'react-native';
import { radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** One choice from a few. The pills wrap, so every option stays visible. */
export function OptionPills<T extends string>({
  items,
  selected,
  onSelect,
}: {
  items: readonly { value: T; label: string; live?: boolean }[];
  selected: T | undefined;
  onSelect: (value: T) => void;
}) {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      {items.map((item) => {
        const on = item.value === selected;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onSelect(item.value)}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: on ? colors.button : colors.subtle },
              pressed && styles.pressed,
            ]}
          >
            {item.live && (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: on ? colors.onButton : colors.success },
                ]}
              />
            )}
            <AppText
              variant="caption"
              style={[
                styles.label,
                {
                  color: on ? colors.onButton : colors.text,
                  fontWeight: on ? '600' : '500',
                },
              ]}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    minHeight: 48,
    maxWidth: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: { flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pressed: { opacity: 0.6 },
});
