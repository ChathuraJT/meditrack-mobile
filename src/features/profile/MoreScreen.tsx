import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Avatar } from '@/components/AppHeader';
import { AppSwitch } from '@/components/ui/AppSwitch';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { IconCircle } from '@/components/ui/CardHeader';
import { ListGroup, ListRow } from '@/components/ui/ListGroup';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { useAppearance } from '@/theme/ThemeProvider';
import { useThemeColors } from '@/theme/tokens';
import { FamilyTreeCard } from './FamilyTreeCard';

const links = [
  {
    title: 'Terms & consent',
    subtitle: 'What you agreed to, and your choices',
    icon: 'document-text-outline',
    area: 'medications',
    href: '/consent-settings',
  },
  {
    title: 'Location & privacy',
    subtitle: 'Tracking, saved locations and uploads',
    icon: 'navigate-outline',
    area: 'exposure',
    href: '/tracking',
  },
  {
    title: 'Nearby BLE devices',
    subtitle: 'Scan for Bluetooth devices around you',
    icon: 'bluetooth-outline',
    area: 'exposure',
    href: '/nearby-devices',
  },
] as const;

export function MoreScreen() {
  const colors = useThemeColors();
  const appearance = useAppearance();
  const { session } = useAuth();
  const username = session?.user.username ?? '';

  return (
    <Screen>
      <ScreenHeader title="More" subtitle="Your profile and settings" />

      <ListGroup>
        <ListRow
          left={<Avatar name={username} size={48} />}
          title={username}
          subtitle={session?.user.email}
          right={
            <Badge label={session?.user.role ?? 'patient'} tone="success" />
          }
        />
      </ListGroup>

      <ListGroup title="Settings">
        <ListRow
          left={<IconCircle icon="moon-outline" area="doctor" />}
          title="Dark mode"
          subtitle="Your choice is saved on this device"
          right={
            <AppSwitch
              accessibilityLabel="Dark mode"
              value={appearance.mode === 'dark'}
              disabled={!appearance.ready || appearance.saving}
              onValueChange={() => void appearance.toggle()}
            />
          }
        />
        {appearance.error && (
          <AppText accessibilityRole="alert" style={{ color: colors.error }}>
            {appearance.error}
          </AppText>
        )}
        {links.map(({ title, subtitle, icon, area, href }) => (
          <ListRow
            key={href}
            left={<IconCircle icon={icon} area={area} />}
            title={title}
            subtitle={subtitle}
            right={
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.secondary}
                accessible={false}
              />
            }
            onPress={() => router.push(href)}
          />
        ))}
      </ListGroup>

      <FamilyTreeCard />

      <ListGroup title="Account details">
        <ListRow
          title="User ID"
          right={<AppText muted>#{session?.user.id}</AppText>}
        />
        <ListRow title="Username" right={<AppText muted>{username}</AppText>} />
        <ListRow
          title="Healthcare system"
          right={<AppText muted>MediTrack Cloud EHR</AppText>}
        />
      </ListGroup>

      <SignOutButton />
    </Screen>
  );
}
