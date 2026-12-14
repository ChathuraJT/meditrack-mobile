import { AppText } from '@/components/ui/AppText';
import { radius, useThemeColors } from '@/theme/tokens';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// `also` lists the detail screens that belong to a tab.
const destinations = [
  {
    href: '/',
    label: 'Home',
    icon: 'home',
    also: ['/channel-doctor', '/heart-rate'],
  },
  { href: '/medications', label: 'Meds', icon: 'medical', also: [] },
  { href: '/recovery', label: 'Recovery', icon: 'heart', also: [] },
  {
    href: '/map',
    label: 'Map',
    icon: 'map',
    also: [
      '/tracking',
      '/nearby-devices',
      '/location-history',
      '/exposure-analysis',
    ],
  },
  {
    href: '/more',
    label: 'More',
    icon: 'grid',
    also: ['/profile', '/consent-settings', '/email-link'],
  },
] as const;

export function AppBottomNav() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.list,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingLeft: Math.max(insets.left, 8),
          paddingRight: Math.max(insets.right, 8),
        },
      ]}
    >
      {destinations.map(({ href, label, icon, also }) => {
        const selected =
          pathname === href || (also as readonly string[]).includes(pathname);
        const color = selected ? colors.primary : colors.secondary;
        return (
          <Pressable
            key={href}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => router.navigate(href)}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.pill,
                selected && { backgroundColor: colors.selected },
              ]}
            >
              <Ionicons
                name={selected ? icon : `${icon}-outline`}
                size={22}
                color={color}
              />
            </View>
            <AppText
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[
                styles.label,
                { color, fontWeight: selected ? '700' : '500' },
              ]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 6 },
  button: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pill: {
    width: 56,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, lineHeight: 16 },
  pressed: { opacity: 0.6 },
});
