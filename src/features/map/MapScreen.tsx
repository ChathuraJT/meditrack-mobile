import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Screen } from '@/components/ui/Screen';
import { showMessage } from '@/components/ui/AppMessage';
import { AppText } from '@/components/ui/AppText';
import { DemoNotice } from '@/components/ui/DemoNotice';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { router } from 'expo-router';
import { colors, spacing, radius } from '@/theme/tokens';
import { useAuth } from '@/features/auth/AuthProvider';

export function MapScreen() {
  const { session } = useAuth();
  const [isSyncingLocation, setIsSyncingLocation] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Just now');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'dengue' | 'flu'>('all');

  const handleSyncLocation = () => {
    setIsSyncingLocation(true);
    setTimeout(() => {
      setIsSyncingLocation(false);
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      showMessage(
        'Demo only',
        'Your location was not read or sent. To share your real location, use Manage location tracking.'
      );
    }, 1200);
  };

  const diseaseAlerts = [
    {
      id: 'alert-1',
      type: 'dengue',
      title: 'Dengue Outbreak Cluster',
      area: 'Colombo 07 - Cinnamon Gardens',
      severity: 'High Warning',
      time: 'Updated 2h ago',
      color: '#E11D48',
      bgColor: '#FFE4E6',
      icon: 'alert-circle',
      details: '14 confirmed cases reported within 800m. Vector control fogging scheduled.',
    },
    {
      id: 'alert-2',
      type: 'flu',
      title: 'Seasonal Influenza Surge',
      area: 'Western Province Transit Hub',
      severity: 'Moderate',
      time: 'Updated 5h ago',
      color: '#D97706',
      bgColor: '#FEF3C7',
      icon: 'warning',
      details: 'Increased viral shedding observed. N95/Surgical masks advised in crowded spaces.',
    },
  ];

  return (
    <Screen>
      <DemoNotice>
        The area, contacts, outbreaks and distances on this screen are examples, not real alerts.
      </DemoNotice>

      {/* Top GPS / Mobility Status Banner */}
      <View style={styles.topStatusBanner}>
        <View style={styles.gpsIconBox}>
          <Ionicons name="navigate" size={22} color="#0284C7" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <AppText style={styles.currentAreaText}>Colombo 07</AppText>
            <View style={styles.hotspotBadge}>
              <AppText style={styles.hotspotBadgeText}>MOH Alert Zone</AppText>
            </View>
          </View>
          <AppText variant="caption" muted>
            GPS Mobility synced: {lastSyncedTime}
          </AppText>
        </View>
        <Pressable
          style={styles.syncLocationBtn}
          onPress={handleSyncLocation}
          disabled={isSyncingLocation}
        >
          {isSyncingLocation ? (
            <ActivityIndicator size="small" color="#0284C7" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="refresh" size={14} color="#0284C7" />
              <AppText style={styles.syncBtnText}>Sync GPS</AppText>
            </View>
          )}
        </Pressable>
      </View>

      {/* Real consent, GPS and upload controls */}
      <AppCard>
        <AppText variant="heading">Location tracking</AppText>
        <AppText muted>
          Manage consent, GPS permission and locations saved on your device.
        </AppText>
        <AppButton
          label="Manage location tracking"
          onPress={() => router.push('/tracking')}
        />
      </AppCard>

      {/* Contact Tracing & Proximity Card */}
      <AppCard style={styles.contactCard}>
        <View style={styles.contactHeader}>
          <View style={styles.contactIconBox}>
            <Ionicons name="radio" size={20} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.contactTitle}>Bluetooth Contact Tracing</AppText>
            <AppText variant="caption" muted>Proximity exposure to confirmed patients</AppText>
          </View>
          <View style={styles.bleActivePill}>
            <View style={styles.pulsingGreenDot} />
            <AppText style={styles.bleActiveText}>Active</AppText>
          </View>
        </View>

        <DemoNotice>No contact tracing is running. These are not your contacts.</DemoNotice>

        <View style={styles.contactStatsGrid}>
          <View style={styles.contactStatTile}>
            <AppText variant="caption" muted>Direct Contacts</AppText>
            <AppText style={styles.contactStatNum}>1</AppText>
            <AppText variant="caption" style={{ color: '#D97706', fontWeight: '700' }}>
              Influenza (45 min)
            </AppText>
          </View>

          <View style={styles.contactStatTile}>
            <AppText variant="caption" muted>Household Exposure</AppText>
            <AppText style={styles.contactStatNum}>0</AppText>
            <AppText variant="caption" style={{ color: '#059669', fontWeight: '700' }}>
              Clear
            </AppText>
          </View>

          <View style={styles.contactStatTile}>
            <AppText variant="caption" muted>Community Risk</AppText>
            <AppText style={styles.contactStatNum}>Low</AppText>
            <AppText variant="caption" style={{ color: '#0284C7', fontWeight: '700' }}>
              Outdoor
            </AppText>
          </View>
        </View>

        <View style={styles.contactNotice}>
          <Ionicons name="information-circle" size={15} color="#0284C7" />
          <AppText variant="caption" style={styles.contactNoticeText}>
            BLE keys are anonymized and stored locally on your device for clinical triage.
          </AppText>
        </View>
      </AppCard>

      {/* Disease Surveillance & Hotspot Radar */}
      <AppCard>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="flame-outline" size={20} color="#E11D48" />
          <AppText variant="heading" style={{ color: '#0F172A', fontSize: 16 }}>
            Active Disease Hotspots (MOH)
          </AppText>
        </View>

        <DemoNotice>These outbreaks are not from the MOH.</DemoNotice>

        {/* Filter Pills */}
        <View style={styles.filterPillsRow}>
          <Pressable
            style={[styles.filterPill, selectedFilter === 'all' && styles.filterPillActive]}
            onPress={() => setSelectedFilter('all')}
          >
            <AppText style={[styles.filterPillText, selectedFilter === 'all' && styles.filterPillTextActive]}>
              All Outbreaks
            </AppText>
          </Pressable>
          <Pressable
            style={[styles.filterPill, selectedFilter === 'dengue' && styles.filterPillActive]}
            onPress={() => setSelectedFilter('dengue')}
          >
            <AppText style={[styles.filterPillText, selectedFilter === 'dengue' && styles.filterPillTextActive]}>
              🦟 Dengue (14)
            </AppText>
          </Pressable>
          <Pressable
            style={[styles.filterPill, selectedFilter === 'flu' && styles.filterPillActive]}
            onPress={() => setSelectedFilter('flu')}
          >
            <AppText style={[styles.filterPillText, selectedFilter === 'flu' && styles.filterPillTextActive]}>
              🤧 Influenza (32)
            </AppText>
          </Pressable>
        </View>

        {/* Alerts List */}
        <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
          {diseaseAlerts
            .filter((a) => selectedFilter === 'all' || a.type === selectedFilter)
            .map((alert) => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={styles.alertHeader}>
                  <View style={[styles.alertIconBox, { backgroundColor: alert.bgColor }]}>
                    <Ionicons name={alert.icon as any} size={16} color={alert.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText style={styles.alertTitle}>{alert.title}</AppText>
                    <AppText variant="caption" muted>{alert.area}</AppText>
                  </View>
                  <View style={[styles.severityBadge, { backgroundColor: alert.bgColor }]}>
                    <AppText style={[styles.severityBadgeText, { color: alert.color }]}>
                      {alert.severity}
                    </AppText>
                  </View>
                </View>
                <AppText variant="caption" style={styles.alertDetailsText}>
                  {alert.details}
                </AppText>
              </View>
            ))}
        </View>
      </AppCard>

      {/* Emergency & Laboratory Testing Centers Nearby */}
      <AppCard>
        <AppText variant="heading" style={{ color: '#0F172A', fontSize: 16 }}>
          Nearby Healthcare & Testing Centers
        </AppText>

        <View style={styles.facilityItem}>
          <View style={styles.facilityIconBox}>
            <Ionicons name="business" size={20} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.facilityName}>National Hospital of Sri Lanka (NHSL)</AppText>
            <AppText variant="caption" muted>Emergency, Blood Bank & Dengue High Dependency Unit</AppText>
          </View>
          <AppText variant="caption" style={styles.facilityDist}>1.2 km</AppText>
        </View>

        <View style={styles.facilityItem}>
          <View style={[styles.facilityIconBox, { backgroundColor: '#F0FDF4' }]}>
            <Ionicons name="flask" size={20} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.facilityName}>Asiri Central Hospital Laboratory</AppText>
            <AppText variant="caption" muted>24/7 FBC, Dengue NS1 & Serum Creatinine Testing</AppText>
          </View>
          <AppText variant="caption" style={styles.facilityDist}>2.4 km</AppText>
        </View>

        <View style={styles.facilityItem}>
          <View style={[styles.facilityIconBox, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="medkit" size={20} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.facilityName}>State Pharmaceuticals Corporation (Osu Sala)</AppText>
            <AppText variant="caption" muted>Government Essential Medicines & Formulary Drugs</AppText>
          </View>
          <AppText variant="caption" style={styles.facilityDist}>0.8 km</AppText>
        </View>
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topStatusBanner: {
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
  gpsIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentAreaText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  hotspotBadge: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hotspotBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E11D48',
  },
  syncLocationBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  syncBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  contactCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#0284C7',
    gap: spacing.sm,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  contactIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  bleActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  pulsingGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  bleActiveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },
  contactStatsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  contactStatTile: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: radius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 2,
  },
  contactStatNum: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  contactNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0F9FF',
    padding: spacing.sm,
    borderRadius: 8,
  },
  contactNoticeText: {
    color: '#0369A1',
    fontSize: 11,
    flex: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.xs,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  filterPillActive: {
    backgroundColor: '#0F172A',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  alertCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: radius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  alertIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  severityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  severityBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  alertDetailsText: {
    color: '#475569',
    fontSize: 11,
    lineHeight: 16,
  },
  facilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  facilityIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  facilityName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  facilityDist: {
    color: '#64748B',
    fontWeight: '600',
    fontSize: 11,
  },
});
