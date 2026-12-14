import {
  Children,
  Fragment,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { layout, radius, useThemeColors } from '@/theme/tokens';
import { AppText } from './AppText';

/** Related rows in one rounded block, with a small heading above. */
export function ListGroup({
  title,
  footer,
  children,
}: PropsWithChildren<{ title?: string; footer?: string }>) {
  const colors = useThemeColors();
  return (
    <View style={styles.section}>
      {title && (
        <AppText
          variant="caption"
          muted
          accessibilityRole="header"
          style={styles.title}
        >
          {title}
        </AppText>
      )}
      <View
        style={[
          styles.group,
          { backgroundColor: colors.surface, boxShadow: colors.cardShadow },
        ]}
      >
        {Children.toArray(children).map((row, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <View
                style={[styles.divider, { backgroundColor: colors.divider }]}
              />
            )}
            {row}
          </Fragment>
        ))}
      </View>
      {footer && (
        <AppText variant="caption" muted style={styles.footer}>
          {footer}
        </AppText>
      )}
    </View>
  );
}

export function ListRow({
  left,
  title,
  subtitle,
  right,
  onPress,
}: {
  left?: ReactNode;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  const { fontScale } = useWindowDimensions();
  const content = (
    <>
      {left}
      <View style={[styles.text, { flexBasis: 110 * fontScale }]}>
        <AppText style={styles.rowTitle}>{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  title: { paddingLeft: 8, fontWeight: '700', textTransform: 'uppercase' },
  footer: { paddingHorizontal: 8 },
  group: {
    borderRadius: radius.list,
    paddingHorizontal: layout.cardPadding - 2,
    paddingVertical: 4,
  },
  divider: { height: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    // When the text has no room, the right side moves below it.
    flexWrap: 'wrap',
    alignContent: 'center',
    minHeight: 64,
    paddingVertical: 10,
  },
  text: { flexGrow: 1, flexShrink: 1, gap: 2 },
  rowTitle: { fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
