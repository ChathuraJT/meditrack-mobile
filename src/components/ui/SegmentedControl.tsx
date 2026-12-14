import { Pressable, StyleSheet, View } from 'react-native';
import { radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

export function SegmentedControl<T extends string>({
  items,
  selected,
  onSelect,
}: {
  items: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  const colors = useThemeColors();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.track, { backgroundColor: colors.subtle }]}
    >
      {items.map((item) => {
        const on = item === selected;
        return (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(item)}
            style={[
              styles.segment,
              on && {
                backgroundColor: colors.surface,
                boxShadow: colors.cardShadow,
              },
            ]}
          >
            <AppText
              variant="caption"
              style={{
                color: on ? colors.text : colors.secondary,
                fontWeight: on ? '600' : '500',
              }}
            >
              {item}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 2, borderRadius: radius.pill },
  segment: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
