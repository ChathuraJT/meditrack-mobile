import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@/components/ui/AppText';
import { useAuth } from '@/features/auth/AuthProvider';
import { radius, useThemeColors } from '@/theme/tokens';

// Screens opened from another screen. They show a back button.
const detailScreens = [
  '/heart-rate',
  '/channel-doctor',
  '/profile',
  '/consent-settings',
  '/email-link',
  '/tracking',
  '/location-history',
  '/exposure-analysis',
  '/nearby-devices',
];

export function AppHeader() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const showBack = detailScreens.includes(pathname);
  const { session, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const username = session?.user?.username || 'User';
  const top = Math.max(insets.top, 8);

  async function handleSignOut() {
    setMenuOpen(false);
    try {
      await signOut();
    } catch (e) {
      console.warn('Sign out failed:', e);
    }
  }

  function handleProfileClick() {
    setMenuOpen(false);
    router.navigate('/more');
  }

  return (
    <View
      style={[
        styles.container,
        { paddingTop: top, backgroundColor: colors.background },
      ]}
    >
      {showBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.iconButton}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/')
          }
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      )}
      <Pressable
        style={[styles.brand, !showBack && styles.brandEdge]}
        onPress={() => router.navigate('/')}
        accessibilityRole="button"
        accessibilityLabel="Go to Home"
      >
        <View style={[styles.logo, { backgroundColor: colors.button }]}>
          <Ionicons
            name="medical"
            size={18}
            color={colors.onButton}
            accessible={false}
          />
        </View>
        <AppText style={styles.brandTitle}>MediTrack</AppText>
      </Pressable>
      <ThemeToggle />
      <Pressable
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        onPress={() => setMenuOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Open user profile menu"
      >
        <Avatar name={username} size={34} />
      </Pressable>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          accessible={false}
          tabIndex={-1}
          onPress={() => setMenuOpen(false)}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
        />
        <View
          style={[
            styles.menu,
            { top: top + 52, backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.menuHeader}>
            <Avatar name={username} size={40} />
            <View style={styles.userInfo}>
              <AppText variant="cardTitle">{username}</AppText>
              <AppText variant="caption" muted>
                {session?.user?.role || 'Patient'}
              </AppText>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <MenuItem
            icon="person-outline"
            label="View Profile"
            color={colors.text}
            onPress={handleProfileClick}
          />
          <MenuItem
            icon="log-out-outline"
            label="Sign Out"
            color={colors.error}
            onPress={handleSignOut}
          />
        </View>
      </Modal>
    </View>
  );
}

export function Avatar({ name, size }: { name: string; size: number }) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.selected,
        },
      ]}
    >
      <AppText
        maxFontSizeMultiplier={1.2}
        style={{
          color: colors.primary,
          fontSize: size * 0.4,
          fontWeight: '700',
        }}
      >
        {name.charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  color,
  onPress,
}: {
  icon: 'person-outline' | 'log-out-outline';
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={20} color={color} />
      <AppText style={[styles.menuLabel, { color }]}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Lines the logo up with the 24 px screen edge.
  brandEdge: { paddingLeft: 12 },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontWeight: '700' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  menu: {
    position: 'absolute',
    right: 16,
    width: 240,
    borderRadius: radius.list,
    padding: 12,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 4,
  },
  userInfo: { flex: 1 },
  divider: { height: 1, marginVertical: 8 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 8,
  },
  menuLabel: { fontWeight: '500' },
});
