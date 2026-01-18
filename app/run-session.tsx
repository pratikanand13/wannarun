import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import {
    formatDuration,
    formatPace,
    calculatePace,
    calculateCalories,
} from '@/utils/runCalculations';
import { generateRouteMapHTML } from '@/utils/mapHelpers';
import Svg, { Path, Rect } from 'react-native-svg';
import { WebView } from 'react-native-webview';

// Stop icon
const StopIcon = ({ size = 24 }: { size?: number }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect
            x="6"
            y="6"
            width="12"
            height="12"
            fill="#FFFFFF"
            rx="2"
        />
    </Svg>
);

export default function RunSessionScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [duration, setDuration] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [holdProgress, setHoldProgress] = useState(0);
    const [userWeight, setUserWeight] = useState(70); // Default weight
    const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(Date.now());
    const webViewRef = useRef<WebView>(null);
    const [mapHTML, setMapHTML] = useState('');
    const [mapReady, setMapReady] = useState(false);

    const {
        distance,
        routeCoordinates,
        tracking,
        startTracking,
        stopTracking,
        currentPace,
        averagePace,
    } = useLocationTracking();

    useEffect(() => {
        loadUserWeight();
        initializeRun();

        return () => {
            stopTracking();
        };
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        
        if (isRunning) {
            interval = setInterval(() => {
                setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
            }, 1000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isRunning]);

    // Generate map HTML when coordinates change
    useEffect(() => {
        if (routeCoordinates.length > 0) {
            const html = generateRouteMapHTML(routeCoordinates, {
                showCurrentPosition: true,
                showStartMarker: true,
                showEndMarker: false,
                interactive: false,
                zoomControl: false,
            });
            setMapHTML(html);
        }
    }, [routeCoordinates]);

    // Update map via JavaScript injection when map is ready
    useEffect(() => {
        if (routeCoordinates.length > 1 && webViewRef.current && mapReady) {
            const coords = routeCoordinates.map(c => `[${c.latitude}, ${c.longitude}]`).join(',');
            const lastCoord = routeCoordinates[routeCoordinates.length - 1];
            
            // Update route polyline and current position
            webViewRef.current.injectJavaScript(`
                try {
                    if (typeof window.updateRoute !== 'undefined') {
                        window.updateRoute([${coords}]);
                    }
                    if (typeof window.updateCurrentPosition !== 'undefined') {
                        window.updateCurrentPosition(${lastCoord.latitude}, ${lastCoord.longitude});
                    }
                } catch (e) {
                    console.log('Map update error:', e);
                }
                true;
            `);
        }
    }, [routeCoordinates, mapReady]);

    const loadUserWeight = async () => {
        if (!user || !isSupabaseConfigured) return;

        try {
            const { data } = await supabase
                .from('user_profiles')
                .select('weight_kg')
                .eq('user_id', user.id)
                .single();

            if (data?.weight_kg) {
                setUserWeight(data.weight_kg);
            }
        } catch (error) {
            console.error('Error loading user weight:', error);
        }
    };

    const initializeRun = async () => {
        // Start the timer immediately so the user sees it running, even while GPS starts
        startTimeRef.current = Date.now();
        setIsRunning(true);

        const started = await startTracking();
        if (!started) {
            setIsRunning(false);
            Alert.alert(
                'Location needed',
                'Please enable location permission to start tracking your run.'
            );
        }
    };

    const handleStopPress = () => {
        if (!isRunning) {
            return;
        }

        // Start hold timer
        const startTime = Date.now();
        const holdDuration = 2000; // 2 seconds

        const updateProgress = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / holdDuration) * 100, 100);
            setHoldProgress(progress);

            if (progress >= 100) {
                completeRun();
                return;
            } else {
                holdTimerRef.current = setTimeout(updateProgress, 50);
            }
        };

        updateProgress();
    };

    const handleStopRelease = () => {
        // Cancel hold if released early
        if (holdTimerRef.current) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }
        setHoldProgress(0);
    };

    const completeRun = async () => {
        setIsRunning(false);
        stopTracking();

        if (duration < 10) {
            Alert.alert(
                'Run too short',
                'Run for at least 10 seconds to save the session.',
                [{ text: 'OK', onPress: () => router.back() }]
            );
            return;
        }

        // Calculate final stats
        const pace = calculatePace(distance, duration);
        const calories = calculateCalories(userWeight, duration);

        // Navigate to completion screen with stats
        router.push({
            pathname: '/run-complete',
            params: {
                duration: duration.toString(),
                distance: distance.toFixed(3),
                pace: pace.toFixed(2),
                calories: calories.toString(),
                routeCoordinates: JSON.stringify(routeCoordinates),
            },
        });
    };

    const calories = calculateCalories(userWeight, duration);
    const displayPace = currentPace > 0 ? currentPace : averagePace;

    return (
        <View style={styles.container}>
            {/* Map Section */}
            <View style={styles.mapSection}>
                <WebView
                    ref={webViewRef}
                    key={`map-${Math.floor(routeCoordinates.length / 5)}`}
                    style={styles.map}
                    source={{ 
                        html: mapHTML || generateRouteMapHTML([], {
                            showCurrentPosition: false,
                            showStartMarker: false,
                            showEndMarker: false,
                            interactive: false,
                            zoomControl: false,
                        })
                    }}
                    scrollEnabled={false}
                    bounces={false}
                    onLoadEnd={() => setMapReady(true)}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    originWhitelist={['*']}
                />
                
                {/* Timer Overlay on Map */}
                <View style={styles.mapOverlay}>
                    <View style={styles.timerCard}>
                        <Text style={styles.timerLabel}>TIME</Text>
                        <Text style={styles.timerValue}>{formatDuration(duration)}</Text>
                    </View>
                </View>
            </View>

            {/* Stats Cards */}
            <View style={styles.statsSection}>
                <View style={styles.statsContainer}>
                    {/* Distance */}
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>DISTANCE</Text>
                        <Text style={[styles.statValue, styles.distanceValue]}>
                            {distance.toFixed(2)}
                        </Text>
                        <Text style={styles.statUnit}>km</Text>
                    </View>

                    {/* Current Pace */}
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>CURRENT PACE</Text>
                        <Text style={[styles.statValue, styles.paceValue]}>
                            {displayPace > 0 ? displayPace.toFixed(1) : '0.0'}
                        </Text>
                        <Text style={styles.statUnit}>min/km</Text>
                    </View>

                    {/* Calories */}
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>CALORIES</Text>
                        <Text style={[styles.statValue, styles.caloriesValue]}>
                            {calories}
                        </Text>
                        <Text style={styles.statUnit}>kcal</Text>
                    </View>
                </View>

                {/* Recording Indicator */}
                <Text style={styles.recordingText}>Recording...</Text>

                {/* Stop Button */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.stopButton}
                        onPressIn={handleStopPress}
                        onPressOut={handleStopRelease}
                        activeOpacity={0.8}
                    >
                        <View style={styles.stopButtonContent}>
                            <StopIcon size={24} />
                            <Text style={styles.stopButtonText}>STOP RUN</Text>
                        </View>
                        {holdProgress > 0 && (
                            <View style={styles.holdProgressBar}>
                                <View
                                    style={[
                                        styles.holdProgressFill,
                                        { width: `${holdProgress}%` },
                                    ]}
                                />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.holdHint}>Hold to stop</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A1628',
    },
    mapSection: {
        height: '50%',
        position: 'relative',
    },
    map: {
        flex: 1,
    },
    mapOverlay: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
    },
    timerCard: {
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(173, 255, 47, 0.3)',
    },
    timerLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 8,
        letterSpacing: 2,
    },
    timerValue: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#ADFF2F',
        fontVariant: ['tabular-nums'],
    },
    statsSection: {
        flex: 1,
        paddingTop: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    statLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 8,
        letterSpacing: 1,
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    distanceValue: {
        color: '#ADFF2F',
    },
    paceValue: {
        color: '#FFFFFF',
    },
    caloriesValue: {
        color: '#FF6B35',
    },
    statUnit: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.4)',
    },
    recordingText: {
        textAlign: 'center',
        color: 'rgba(255,255,255,0.3)',
        fontSize: 14,
        marginBottom: 20,
    },
    buttonContainer: {
        paddingHorizontal: 40,
        paddingBottom: 40,
        alignItems: 'center',
    },
    stopButton: {
        width: '100%',
        backgroundColor: '#E74C3C',
        borderRadius: 30,
        overflow: 'hidden',
        marginBottom: 12,
    },
    stopButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        gap: 12,
    },
    stopButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 1,
    },
    holdProgressBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    holdProgressFill: {
        height: '100%',
        backgroundColor: '#FFFFFF',
    },
    holdHint: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 13,
    },
});
