import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { formatDuration } from '@/utils/runCalculations';
import RunHistoryMap from '@/components/RunHistoryMap';
import { Avatar } from '@/components/Avatar';
import { StatCard } from '@/components/StatCard';
import { Button } from '@/components/Button';
import { LoadingState } from '@/components/LoadingState';
import { saveRun } from '@/services/runService';
import { Theme } from '@/constants/Theme';

export default function RunCompleteScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const [saving, setSaving] = useState(true);

    const duration = parseInt(params.duration as string) || 0;
    const distance = parseFloat(params.distance as string) || 0;
    const calories = parseInt(params.calories as string) || 0;
    const pace = parseFloat(params.pace as string) || 0;
    const routeCoordinates = params.routeCoordinates ? JSON.parse(params.routeCoordinates as string) : [];
    
    const nextAvatarProgress = (distance % 100).toFixed(2);
    const progressPercentage = ((distance % 100) / 100) * 100;

    useEffect(() => {
        saveRunSession();
    }, []);

    const saveRunSession = async () => {
        if (!user) {
            console.log('Skipping save - no user');
            setSaving(false);
            return;
        }

        const result = await saveRun({
            userId: user.id,
            duration,
            distance,
            pace,
            calories,
            routeCoordinates,
        });

        setSaving(false);
        
        if (!result.success) {
            console.log('Save completed with errors:', result.error);
        }
    };

    const handleContinue = () => {
        router.replace('/(tabs)');
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Just completed a ${distance.toFixed(2)}km run in ${formatDuration(duration)}! 🏃‍♂️💪 #WannaRun`,
            });
        } catch (error) {
            console.log('Error sharing:', error);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {saving ? (
                    <LoadingState message="Saving run..." />
                ) : (
                    <>
                        {/* Header */}
                        <View style={styles.header}>
                            <Avatar variant="runner" size={80} style={styles.avatar} />
                            <Text style={styles.completedTitle}>Run Completed!</Text>
                            <Text style={styles.completedSubtitle}>You're becoming unstoppable!</Text>
                        </View>

                        {/* Stats Cards */}
                        <View style={styles.statsContainer}>
                            <StatCard
                                icon="🏆"
                                value={distance.toFixed(2)}
                                label="km"
                                variant="distance"
                            />
                            <StatCard
                                icon="⏱️"
                                value={formatDuration(duration).substring(0, 5)}
                                label="time"
                                variant="time"
                            />
                            <StatCard
                                icon="🔥"
                                value={calories}
                                label="calories burned"
                                variant="calories"
                            />
                        </View>

                        {/* Route Map */}
                        <View style={styles.mapSection}>
                            <Text style={styles.mapTitle}>Your Route</Text>
                            <View style={styles.mapContainer}>
                                <RunHistoryMap
                                    coordinates={routeCoordinates}
                                    loading={false}
                                />
                            </View>
                        </View>

                        {/* Avatar Evolution Card */}
                        <View style={styles.evolutionCard}>
                            <View style={styles.evolutionHeader}>
                                <View style={styles.evolutionIcon}>
                                    <Text style={styles.evolutionEmoji}>⚡</Text>
                                </View>
                                <View style={styles.evolutionText}>
                                    <Text style={styles.evolutionTitle}>Avatar Evolving</Text>
                                    <Text style={styles.evolutionSubtitle}>Your body is transforming</Text>
                                </View>
                            </View>
                            <View style={styles.evolutionProgress}>
                                <View style={styles.evolutionStat}>
                                    <Text style={styles.evolutionStatValue}>+{distance.toFixed(2)} km</Text>
                                </View>
                                <View style={styles.evolutionStat}>
                                    <Text style={styles.evolutionBadge}>🔥 Getting Stronger</Text>
                                </View>
                            </View>
                            <View style={styles.progressBarContainer}>
                                <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
                            </View>
                            <Text style={styles.progressText}>
                                {nextAvatarProgress} / 100 km to next evolution
                            </Text>
                        </View>

                        {/* Action Buttons */}
                        <Button
                            title="🚀 Share Achievement"
                            onPress={handleShare}
                            variant="secondary"
                            style={styles.shareButton}
                        />

                        <Button
                            title="Continue"
                            onPress={handleContinue}
                            variant="primary"
                        />
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Theme.colors.bgPrimary,
    },
    content: {
        padding: Theme.spacing.xl,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: Theme.spacing.xxl,
    },
    avatar: {
        marginBottom: Theme.spacing.lg,
    },
    completedTitle: {
        fontSize: Theme.fontSize.huge,
        fontWeight: Theme.fontWeight.bold,
        color: Theme.colors.warning,
        marginBottom: 4,
    },
    completedSubtitle: {
        fontSize: Theme.fontSize.md,
        color: Theme.colors.textSecondary,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: Theme.spacing.md,
        marginBottom: Theme.spacing.xxl,
    },
    mapSection: {
        marginBottom: Theme.spacing.xxl,
    },
    mapTitle: {
        fontSize: Theme.fontSize.lg,
        fontWeight: Theme.fontWeight.semibold,
        color: Theme.colors.textPrimary,
        marginBottom: Theme.spacing.md,
    },
    mapContainer: {
        height: 250,
        borderRadius: Theme.radius.lg,
        overflow: 'hidden',
        backgroundColor: '#1d2c24',
        borderWidth: 2,
        borderColor: Theme.colors.border,
    },
    evolutionCard: {
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderRadius: Theme.radius.lg,
        padding: Theme.spacing.xl,
        marginBottom: Theme.spacing.lg,
        borderWidth: 2,
        borderColor: 'rgba(139, 92, 246, 0.3)',
    },
    evolutionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Theme.spacing.lg,
    },
    evolutionIcon: {
        width: 48,
        height: 48,
        borderRadius: Theme.radius.xl,
        backgroundColor: 'rgba(139, 92, 246, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Theme.spacing.md,
    },
    evolutionEmoji: {
        fontSize: 24,
    },
    evolutionText: {
        flex: 1,
    },
    evolutionTitle: {
        fontSize: Theme.fontSize.lg,
        fontWeight: Theme.fontWeight.semibold,
        color: Theme.colors.textPrimary,
        marginBottom: 2,
    },
    evolutionSubtitle: {
        fontSize: 13,
        color: Theme.colors.textSecondary,
    },
    evolutionProgress: {
        flexDirection: 'row',
        gap: Theme.spacing.md,
        marginBottom: Theme.spacing.md,
    },
    evolutionStat: {
        flex: 1,
    },
    evolutionStatValue: {
        fontSize: Theme.fontSize.lg,
        fontWeight: Theme.fontWeight.semibold,
        color: Theme.colors.primary,
    },
    evolutionBadge: {
        fontSize: 13,
        color: Theme.colors.accent,
        fontWeight: Theme.fontWeight.medium,
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: Theme.colors.borderLight,
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: Theme.spacing.sm,
    },
    progressBar: {
        height: '100%',
        backgroundColor: Theme.colors.purple,
        borderRadius: 4,
    },
    progressText: {
        fontSize: Theme.fontSize.sm,
        color: Theme.colors.textSecondary,
        textAlign: 'center',
    },
    shareButton: {
        marginBottom: Theme.spacing.md,
    },
});
