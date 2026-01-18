import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import Svg, { Path } from 'react-native-svg';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';
import { Avatar } from '@/components/Avatar';

const { width } = Dimensions.get('window');

// Flame icon for streak
const FlameIcon = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size * 1.1} viewBox="0 0 24 26">
    <Path
      d="M12 2c-2 0-3 1-4 3-1 2-1 4 0 6 0 1 0 2-1 3v1c0 1 0 2 1 3 1 1 2 1 4 1s3 0 4-1c1-1 1-2 1-3v-1c-1-1-1-2-1-3 1-2 1-4 0-6-1-2-2-3-4-3z"
      fill="#FF6B35"
      stroke="#FF6B35"
      strokeWidth="1"
    />
  </Svg>
);

// Play icon for button
const PlayIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M8 5v14l11-7z"
      fill="#000000"
    />
  </Svg>
);

interface UserProfile {
  weekly_goal_km: number;
  total_runs: number;
  total_distance_km: number;
  weight_kg: number;
}

// Generate HTML for OpenStreetMap with Leaflet
const getMapHTML = (lat: number, lng: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body { margin: 0; padding: 0; }
    #map { width: 100vw; height: 100vh; background: #1d2c24; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      center: [${lat}, ${lng}],
      zoom: 15,
      zoomControl: true,
      attributionControl: false
    });
    
    // Use CartoDB Dark Matter tiles for dark theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);
    
    // Custom runner marker
    var runnerIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #ADFF2F; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; border: 3px solid #000; box-shadow: 0 0 20px rgba(173,255,47,0.8);">🏃</div>',
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
    
    // Add marker at user location
    L.marker([${lat}, ${lng}], {icon: runnerIcon}).addTo(map);
    
    // Add accuracy circle
    L.circle([${lat}, ${lng}], {
      color: '#ADFF2F',
      fillColor: '#ADFF2F',
      fillOpacity: 0.15,
      radius: 50
    }).addTo(map);
  </script>
</body>
</html>
`;

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [streak, setStreak] = useState(0);
  const [weeklyProgress, setWeeklyProgress] = useState(0);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [mapLoading, setMapLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    getCurrentLocation();
  }, [user]);

  const loadUserData = async () => {
    if (!user || !isSupabaseConfigured) return;

    try {
      // Fetch user profile
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('weekly_goal_km, total_runs, total_distance_km, weight_kg')
        .eq('user_id', user.id)
        .single();

      if (!profileError && profile) {
        setUserProfile(profile);
      }

      // Fetch run sessions for streak calculation
      const { data: runSessions, error: runsError } = await supabase
        .from('run_sessions')
        .select('id, start_time, status')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('start_time', { ascending: false })
        .limit(30);

      if (!runsError && runSessions) {
        const currentStreak = calculateStreakFromSessions(runSessions);
        setStreak(currentStreak);

        // Calculate weekly progress
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        const { data: weekRuns } = await supabase
          .from('run_sessions')
          .select('distance_km')
          .eq('user_id', user.id)
          .eq('status', 'completed')
          .gte('start_time', weekAgo.toISOString());

        if (weekRuns) {
          const weeklyDistance = weekRuns.reduce((sum, run) => sum + (run.distance_km || 0), 0);
          setWeeklyProgress(weeklyDistance);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const calculateStreakFromSessions = (sessions: any[]): number => {
    if (sessions.length === 0) return 0;

    let currentStreak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    const sessionDates = new Set(
      sessions.map(s => new Date(s.start_time).toDateString())
    );

    while (sessionDates.has(checkDate.toDateString())) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    return currentStreak;
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const handleStartRun = () => {
    router.push('/run-session');
  };

  const handleRetryGPS = () => {
    getCurrentLocation();
  };

  const weeklyGoal = userProfile?.weekly_goal_km || 98;
  const progressPercentage = Math.min((weeklyProgress / weeklyGoal) * 100, 100);
  const remainingKm = Math.max(weeklyGoal - weeklyProgress, 0);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header with Streak */}
        <View style={styles.header}>
          <View style={styles.streakBadge}>
            <FlameIcon size={20} />
            <Text style={styles.streakText}>{streak} Day Streak</Text>
          </View>
          <TouchableOpacity style={styles.gpsButton} onPress={handleRetryGPS}>
            <Text style={styles.gpsIcon}>📍</Text>
            <Text style={styles.gpsText}>Retry GPS</Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Weekly Progress</Text>
            <Text style={styles.progressStats}>
              {weeklyProgress.toFixed(1)} / {weeklyGoal} km
            </Text>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
          </View>

          <View style={styles.progressFooter}>
            <Text style={styles.progressLeft}>{remainingKm.toFixed(1)} km left</Text>
            <Text style={styles.progressGoal}>100 km to evolve</Text>
          </View>
        </View>

        {/* Map Section */}
        <View style={styles.mapSection}>
          <Text style={styles.mapTitle}>YOUR LOCATION</Text>
          <View style={styles.mapContainer}>
            {location ? (
              <>
                <WebView
                  style={styles.webview}
                  source={{ 
                    html: getMapHTML(
                      location.coords.latitude, 
                      location.coords.longitude
                    ) 
                  }}
                  onLoadStart={() => setMapLoading(true)}
                  onLoadEnd={() => setMapLoading(false)}
                  scrollEnabled={false}
                  bounces={false}
                />
                {mapLoading && (
                  <View style={styles.mapLoadingOverlay}>
                    <ActivityIndicator size="large" color="#ADFF2F" />
                    <Text style={styles.mapLoadingText}>Loading map...</Text>
                  </View>
                )}
                {/* Location Info Overlay */}
                <View style={styles.mapInfoOverlay}>
                  <Text style={styles.locationLabel}>GPS Ready</Text>
                  <Text style={styles.locationCoords}>
                    {location.coords.latitude.toFixed(4)}°, {location.coords.longitude.toFixed(4)}°
                  </Text>
                  <Text style={styles.locationAccuracy}>
                    Accuracy: ±{Math.round(location.coords.accuracy || 0)}m
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.mapPlaceholder}>
                <Text style={styles.mapErrorIcon}>📍</Text>
                <Text style={styles.locationLabel}>Waiting for GPS...</Text>
                <Text style={styles.locationCoords}>
                  Tap "Retry GPS" to enable location
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Start Run Button - Fixed at bottom */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartRun}
          activeOpacity={0.8}
        >
          <PlayIcon size={24} />
          <Text style={styles.startButtonText}>START RUN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    paddingBottom: 100, // Space for fixed button
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
  },
  streakText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  gpsIcon: {
    fontSize: 16,
  },
  gpsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  progressSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  progressStats: {
    color: '#ADFF2F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#ADFF2F',
    borderRadius: 4,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLeft: {
    color: '#FF6B35',
    fontSize: 13,
    fontWeight: '600',
  },
  progressGoal: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
  },
  mapSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  mapTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: 1,
  },
  mapContainer: {
    width: '100%',
    height: 400,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1d2c24',
    borderWidth: 1,
    borderColor: 'rgba(173, 255, 47, 0.2)',
    position: 'relative',
  },
  webview: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  mapLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1d2c24',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  mapLoadingText: {
    color: '#ADFF2F',
    fontSize: 14,
    marginTop: 12,
    fontWeight: '500',
  },
  mapInfoOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.85)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(173, 255, 47, 0.4)',
  },
  mapPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1d2c24',
    paddingHorizontal: 20,
  },
  mapErrorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  locationLabel: {
    color: '#ADFF2F',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  locationCoords: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 4,
    textAlign: 'center',
  },
  locationAccuracy: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    textAlign: 'center',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 30,
    backgroundColor: '#000000',
  },
  startButton: {
    flexDirection: 'row',
    backgroundColor: '#ADFF2F',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  startButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
