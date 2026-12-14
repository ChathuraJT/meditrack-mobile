import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { showMessage } from '@/components/ui/AppMessage';
import { AppSwitch } from '@/components/ui/AppSwitch';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import {
  CardHeader,
  IconCircle,
  type IconName,
} from '@/components/ui/CardHeader';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { ListGroup, ListRow } from '@/components/ui/ListGroup';
import { OptionPills } from '@/components/ui/OptionPills';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatTile } from '@/components/ui/StatTile';
import {
  useCanTrack,
  useConsentController,
} from '@/features/consent/ConsentProvider';
import type { TrackingController } from '@/features/tracking/controller';
import {
  useTrackingController,
  useTrackingState,
} from '@/features/tracking/TrackingProvider';
import { layout, useThemeColors, type CareArea } from '@/theme/tokens';
import { communityRisk, districts, riskTone, type Risk } from './demoExposure';
import { ExposureMap } from './ExposureMap';

type Disease = 'dengue' | 'flu';

const outbreaks: {
  id: string;
  type: Disease;
  title: string;
  area: string;
  risk: Risk;
  time: string;
  details: string;
}[] = [
  {
    id: 'alert-1',
    type: 'dengue',
    title: 'Dengue outbreak cluster',
    area: 'Colombo 07 - Cinnamon Gardens',
    risk: 'High',
    time: 'Updated 2h ago',
    details:
      '14 confirmed cases reported within 800m. Vector control fogging scheduled.',
  },
  {
    id: 'alert-2',
    type: 'flu',
    title: 'Seasonal influenza surge',
    area: 'Western Province Transit Hub',
    risk: 'Moderate',
    time: 'Updated 5h ago',
    details:
      'Increased viral shedding observed. N95/Surgical masks advised in crowded spaces.',
  },
];

const places: {
  name: string;
  detail: string;
  distance: string;
  icon: IconName;
  area: CareArea;
}[] = [
  {
    name: 'National Hospital of Sri Lanka (NHSL)',
    detail: 'Emergency, Blood Bank & Dengue High Dependency Unit',
    distance: '1.2 km',
    icon: 'business-outline',
    area: 'doctor',
  },
  {
    name: 'Asiri Central Hospital Laboratory',
    detail: '24/7 FBC, Dengue NS1 & Serum Creatinine Testing',
    distance: '2.4 km',
    icon: 'flask-outline',
    area: 'vitals',
  },
  {
    name: 'State Pharmaceuticals Corporation (Osu Sala)',
    detail: 'Government Essential Medicines & Formulary Drugs',
    distance: '0.8 km',
    icon: 'medkit-outline',
    area: 'medications',
  },
];

export function MapScreen() {
  const controller = useTrackingController();
  const [section, setSection] = useState<'area' | 'outbreaks' | 'places'>(
    'area',
  );
  const [isSyncingLocation, setIsSyncingLocation] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState('just now');
  const [selectedFilter, setSelectedFilter] = useState<'all' | Disease>('all');

  const handleSyncLocation = () => {
    setIsSyncingLocation(true);
    setTimeout(() => {
      setIsSyncingLocation(false);
      setLastSyncedTime(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
      showMessage(
        'Demo only',
        'Your location was not read or sent. To share your real location, use Manage location tracking.',
      );
    }, 1200);
  };

  return (
    <Screen
      footer={
        <AppButton
          label="Manage location tracking"
          onPress={() => router.push('/tracking')}
        />
      }
    >
      <ScreenHeader
        eyebrow="Colombo 07 · example area"
        title="Exposure map"
        subtitle="In an MOH alert zone"
        chips={{
          label: 'Map sections',
          items: [
            { value: 'area', label: 'My area' },
            { value: 'outbreaks', label: 'Outbreaks' },
            { value: 'places', label: 'Places nearby' },
          ],
          selected: section,
          onSelect: setSection,
        }}
      />
      <DemoNotice>
        The area, contacts, outbreaks and distances are examples, not real MOH
        alerts. Only the tracking switches are real.
      </DemoNotice>

      {section === 'area' && (
        <>
          <AppCard style={styles.mapCard}>
            <ExposureMap />
            <View style={styles.sync}>
              <View style={styles.flex}>
                <AppText variant="cardTitle">Colombo 07</AppText>
                <AppText variant="caption" muted>
                  Demo sync: {lastSyncedTime}
                </AppText>
              </View>
              <AppButton
                compact
                variant="tonal"
                label="Sync GPS"
                loading={isSyncingLocation}
                onPress={handleSyncLocation}
              />
            </View>
          </AppCard>
          <View style={styles.tiles}>
            <StatTile
              raised
              label="Direct contacts"
              value="1"
              note="Influenza (45 min)"
            />
            <StatTile raised label="Household" value="0" note="Clear" />
            <StatTile
              raised
              label="Community risk"
              value={communityRisk}
              note="Outdoor"
            />
          </View>
          {controller ? (
            <TrackingSwitches controller={controller} />
          ) : (
            <AppText muted>Preparing location controls…</AppText>
          )}
          <ListGroup
            title="Districts"
            footer="Not a medical device. Ask your doctor or the MOH office about a real alert."
          >
            {districts.map((district) => (
              <ListRow
                key={district.name}
                title={district.name}
                subtitle={district.detail}
                right={
                  <Badge label={district.risk} tone={riskTone[district.risk]} />
                }
              />
            ))}
          </ListGroup>
        </>
      )}

      {section === 'outbreaks' && (
        <>
          <OptionPills
            items={[
              { value: 'all', label: 'All outbreaks' },
              { value: 'dengue', label: 'Dengue (14)' },
              { value: 'flu', label: 'Influenza (32)' },
            ]}
            selected={selectedFilter}
            onSelect={setSelectedFilter}
          />
          {outbreaks
            .filter(
              (item) =>
                selectedFilter === 'all' || item.type === selectedFilter,
            )
            .map((item) => (
              <AppCard key={item.id}>
                <CardHeader
                  icon="alert-circle-outline"
                  area="exposure"
                  title={item.title}
                  subtitle={item.area}
                  right={<Badge label={item.risk} tone={riskTone[item.risk]} />}
                />
                <AppText>{item.details}</AppText>
                <AppText variant="caption" muted>
                  {item.time}
                </AppText>
              </AppCard>
            ))}
        </>
      )}

      {section === 'places' && (
        <ListGroup title="Healthcare and testing centres">
          {places.map((place) => (
            <ListRow
              key={place.name}
              left={<IconCircle icon={place.icon} area={place.area} />}
              title={place.name}
              subtitle={place.detail}
              right={
                <AppText style={styles.distance}>{place.distance}</AppText>
              }
            />
          ))}
        </ListGroup>
      )}
    </Screen>
  );
}

/** Real controls. Nothing starts without the saved tracking consent. */
function TrackingSwitches({ controller }: { controller: TrackingController }) {
  const colors = useThemeColors();
  const canTrack = useCanTrack(useConsentController());
  const state = useTrackingState(controller);

  const changeLocation = (on: boolean) => {
    if (!on) void controller.stop();
    else if (!canTrack) router.push('/consent-settings');
    else if (!state.ready || state.busy || state.pendingOff)
      router.push('/tracking');
    else void controller.start();
  };

  return (
    <ListGroup
      title="Tracking"
      footer="Location records stay on this device and upload only while tracking is on. Bluetooth scans are not saved or uploaded."
    >
      <ListRow
        left={<IconCircle icon="navigate-outline" area="exposure" />}
        title="Location history"
        subtitle={
          state.enabled
            ? 'On while you use MediTrack'
            : canTrack
              ? 'Off'
              : 'Off. Needs your consent first'
        }
        right={
          <AppSwitch
            accessibilityLabel="Location history"
            value={state.enabled}
            onValueChange={changeLocation}
          />
        }
      />
      <ListRow
        left={<IconCircle icon="bluetooth-outline" area="exposure" />}
        title="Nearby contact check"
        subtitle="Off. Opens the Bluetooth scan, which runs only on its own screen"
        right={
          <AppSwitch
            accessibilityLabel="Nearby contact check. Opens the Bluetooth scan"
            value={false}
            onValueChange={() => router.push('/nearby-devices')}
          />
        }
      />
      {state.error && (
        <AppText
          accessibilityRole="alert"
          style={[styles.error, { color: colors.error }]}
        >
          {state.error}
        </AppText>
      )}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  mapCard: { padding: 12, gap: 12 },
  sync: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 8,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: layout.cardGap },
  distance: { fontWeight: '600' },
  error: { paddingVertical: 12 },
});
