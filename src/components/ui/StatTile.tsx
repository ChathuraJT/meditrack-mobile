import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** A label over a number. `raised` tiles sit on the page, others in a card. */
export function StatTile({
  label,
  value,
  unit,
  note,
  raised = false,
}: {
  label: string;
  value: string;
  unit?: string;
  note?: string;
  raised?: boolean;
}) {
  const colors = useThemeColors();
  const { fontScale } = useWindowDimensions();
  return (
    <View
      accessible
      style={[
        styles.tile,
        // Larger text needs wider tiles, so a word never breaks in two.
        { minWidth: 84 * fontScale },
        raised
          ? { backgroundColor: colors.surface, boxShadow: colors.cardShadow }
          : { backgroundColor: colors.background },
      ]}
    >
      <AppText variant="caption" muted style={styles.small}>
        {label}
      </AppText>
      <AppText style={styles.value}>
        {value}
        {unit ? (
          <AppText variant="caption" muted style={styles.small}>
            {' '}
            {unit}
          </AppText>
        ) : null}
      </AppText>
      {note && (
        <AppText variant="caption" muted style={styles.small}>
          {note}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: radius.tile,
    padding: 12,
    gap: 2,
  },
  small: { fontSize: 12, lineHeight: 16 },
  value: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
});
