import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { FamilyTreeCard } from './FamilyTreeCard';
import { View, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useAppearance } from '@/theme/ThemeProvider';
import { spacing, radius } from '@/theme/tokens';

export function MoreScreen() {
  const appearance = useAppearance();
  const { session } = useAuth();

  return (
    <Screen>
      {/* Top Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={28} color="#0284C7" />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading" style={{ color: '#0F172A' }}>
            {session?.user.username || 'Patient Profile'}
          </AppText>
          <AppText variant="caption" muted>
            {session?.user.email || 'MediTrack Verified Account'}
          </AppText>
        </View>
        <View style={styles.roleBadge}>
          <AppText style={styles.roleBadgeText}>
            {session?.user.role?.toUpperCase() || 'PATIENT'}
          </AppText>
        </View>
      </View>

      {/* 1. FAMILY TREE & GENETICS CARD */}
      <FamilyTreeCard />

      {/* 2. ACCOUNT & SECURITY CARD */}
      <AppCard>
        <AppText variant="heading" style={{ fontSize: 16, color: '#0F172A' }}>
          Account Details
        </AppText>
        <View style={styles.detailRow}>
          <AppText variant="caption" muted>User ID</AppText>
          <AppText variant="caption" style={styles.detailVal}>#{session?.user.id || '12'}</AppText>
        </View>
        <View style={styles.detailRow}>
          <AppText variant="caption" muted>Username</AppText>
          <AppText variant="caption" style={styles.detailVal}>{session?.user.username}</AppText>
        </View>
        <View style={styles.detailRow}>
          <AppText variant="caption" muted>Healthcare System</AppText>
          <AppText variant="caption" style={styles.detailVal}>MediTrack Cloud EHR</AppText>
        </View>
      </AppCard>

      {/* 3. PRIVACY, APPEARANCE & TRACKING */}
      <AppCard>
        <AppText variant="heading">Privacy & consent</AppText>
        <AppButton
          label="Terms & consent settings"
          onPress={() => router.push('/consent-settings')}
        />
      </AppCard>
      <AppCard>
        <AppText variant="heading">Appearance</AppText>
        <AppText muted>
          Current mode: {appearance.mode}. Your choice is saved on this device.
        </AppText>
        <AppButton
          label={`Switch to ${appearance.mode === 'dark' ? 'light' : 'dark'} mode`}
          disabled={!appearance.ready}
          loading={appearance.saving}
          onPress={() => void appearance.toggle()}
        />
        {appearance.error && (
          <AppText accessibilityRole="alert">{appearance.error}</AppText>
        )}
      </AppCard>
      <AppButton
        label="Location & privacy"
        onPress={() => router.push('/tracking')}
      />
      <AppButton
        label="Nearby BLE devices"
        onPress={() => router.push('/nearby-devices')}
      />

      {/* Sign Out Button */}
      <SignOutButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.xs,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailVal: {
    fontWeight: '700',
    color: '#0F172A',
  },
});
