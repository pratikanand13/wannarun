import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { formatDuration, formatDistance } from '@/utils/runCalculations';
import RunHistoryMap from '@/components/RunHistoryMap';
import { Avatar } from '@/components/Avatar';

interface RunSession {
  id: string;
  start_time: string;
  duration_seconds: number;
  distance_km: number;
  avg_pace_min_per_km: number;
  calories_burned: number;
  route_coordinates: any[];
}

interface UserProfile {
  total_runs: number;
  total_distance_km: number;
  total_points: number;
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [runSessions, setRunSessions] = useState<RunSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<RunSession | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      // Load user profile stats
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('total_runs, total_distance_km, total_points')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        setUserProfile(profile);
      }

      // Load recent run sessions
      const { data: runs } = await supabase
        .from('run_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('start_time', { ascending: false })
        .limit(20);

      if (runs) {
        setRunSessions(runs);
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleViewRun = (run: RunSession) => {
    setSelectedRun(run);
    setShowMapModal(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <Avatar variant="user" size={100} />
        <Text style={styles.userName}>
          {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Runner'}
        </Text>
        <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userProfile?.total_runs || 0}</Text>
          <Text style={styles.statLabel}>Runs</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userProfile?.total_distance_km?.toFixed(1) || 0} km</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userProfile?.total_points || 0}</Text>
          <Text style={styles.statLabel}>Points</Text>
        </View>
      </View>

      {/* Run History */}
      {runSessions.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Recent Runs</Text>
          {runSessions.map((run) => (
            <TouchableOpacity
              key={run.id}
              style={styles.runCard}
              onPress={() => handleViewRun(run)}
              activeOpacity={0.7}
            >
              <View style={styles.runCardLeft}>
                <Text style={styles.runDate}>
                  {new Date(run.start_time).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </Text>
                <View style={styles.runStats}>
                  <Text style={styles.runStat}>
                    📏 {run.distance_km.toFixed(2)} km
                  </Text>
                  <Text style={styles.runStat}>
                    ⏱️ {formatDuration(run.duration_seconds)}
                  </Text>
                  <Text style={styles.runStat}>
                    ⚡ {run.avg_pace_min_per_km?.toFixed(1) || '0.0'} min/km
                  </Text>
                </View>
              </View>
              <View style={styles.runCardRight}>
                <View style={styles.mapThumbnail}>
                  <Text style={styles.mapIcon}>🗺️</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ADFF2F" />
          <Text style={styles.loadingText}>Loading runs...</Text>
        </View>
      )}

      {/* Menu Items */}
      <View style={styles.menuSection}>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuItemText}>⚙️ Settings</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuItemText}>🏆 Achievements</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuItemText}>📊 History</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuItemText}>❓ Help & Support</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out Button */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={handleSignOut}
        activeOpacity={0.8}
      >
        <Text style={styles.signOutButtonText}>Sign Out</Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text style={styles.version}>Version 1.0.0</Text>

      {/* Map Modal */}
      <Modal
        visible={showMapModal}
        animationType="slide"
        onRequestClose={() => setShowMapModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Run Details</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowMapModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {selectedRun && (
            <>
              <View style={styles.modalStats}>
                <View style={styles.modalStatItem}>
                  <Text style={styles.modalStatLabel}>Distance</Text>
                  <Text style={styles.modalStatValue}>{selectedRun.distance_km.toFixed(2)} km</Text>
                </View>
                <View style={styles.modalStatItem}>
                  <Text style={styles.modalStatLabel}>Duration</Text>
                  <Text style={styles.modalStatValue}>{formatDuration(selectedRun.duration_seconds)}</Text>
                </View>
                <View style={styles.modalStatItem}>
                  <Text style={styles.modalStatLabel}>Avg Pace</Text>
                  <Text style={styles.modalStatValue}>{selectedRun.avg_pace_min_per_km?.toFixed(1) || '0.0'} min/km</Text>
                </View>
              </View>

              <View style={styles.mapContainer}>
                <RunHistoryMap
                  coordinates={selectedRun.route_coordinates || []}
                  distance={selectedRun.distance_km}
                  duration={selectedRun.duration_seconds}
                  avgPace={selectedRun.avg_pace_min_per_km}
                />
              </View>
            </>
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ADFF2F',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  menuSection: {
    marginBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuItemText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  menuItemArrow: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.3)',
  },
  signOutButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
  },
  version: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
    marginTop: 20,
  },
  historySection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  runCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  runCardLeft: {
    flex: 1,
  },
  runDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ADFF2F',
    marginBottom: 8,
  },
  runStats: {
    gap: 4,
  },
  runStat: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  runCardRight: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapThumbnail: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(173, 255, 47, 0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(173, 255, 47, 0.3)',
  },
  mapIcon: {
    fontSize: 28,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255,255,255,0.5)',
    marginTop: 12,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  modalStats: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
  },
  modalStatItem: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 4,
  },
  modalStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ADFF2F',
  },
  mapContainer: {
    flex: 1,
    margin: 20,
  },
});
