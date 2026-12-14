import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { layout, radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

type ChipsProps<T extends string> = {
  label: string;
  items: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
};

/** Large title for reading, with the section chips under it. */
export function ScreenHeader<T extends string>({
  eyebrow,
  title,
  subtitle,
  chips,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  chips?: ChipsProps<T>;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        {eyebrow && <AppText muted>{eyebrow}</AppText>}
        <AppText
          variant="title"
          accessibilityRole="header"
          style={styles.title}
        >
          {title}
        </AppText>
        {subtitle && <AppText muted>{subtitle}</AppText>}
      </View>
      {chips && <Chips {...chips} />}
    </View>
  );
}

export function Chips<T extends string>({
  label,
  items,
  selected,
  onSelect,
}: ChipsProps<T>) {
  const colors = useThemeColors();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={label}
      style={styles.chips}
      contentContainerStyle={styles.chipRow}
    >
      {items.map((item) => {
        const on = item.value === selected;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(item.value)}
            style={({ pressed }) => [styles.target, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.chip,
                { backgroundColor: on ? colors.chip : colors.subtle },
              ]}
            >
              <AppText
                style={[
                  styles.chipText,
                  {
                    color: on ? colors.onChip : colors.text,
                    fontWeight: on ? '600' : '500',
                  },
                ]}
              >
                {item.label}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 20, gap: 16 },
  titles: { gap: 6 },
  title: { letterSpacing: -0.5 },
  // The chips scroll to the screen edge instead of stopping at the margin.
  chips: { marginHorizontal: -layout.edge, flexGrow: 0 },
  chipRow: { paddingHorizontal: layout.edge, gap: 8 },
  target: { minHeight: 48, justifyContent: 'center' },
  chip: {
    minHeight: 38,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  chipText: { fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.6 },
});
