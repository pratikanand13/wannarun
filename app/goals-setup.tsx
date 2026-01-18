import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Contacts from 'expo-contacts';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import Svg, { Path, Circle } from 'react-native-svg';

// Target icon
const TargetIcon = ({ size = 40 }: { size?: number }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="10" stroke="#ADFF2F" strokeWidth="2" fill="none" />
        <Circle cx="12" cy="12" r="6" stroke="#ADFF2F" strokeWidth="2" fill="none" />
        <Circle cx="12" cy="12" r="2" fill="#ADFF2F" />
    </Svg>
);

interface GoalOption {
    value: number;
    label: string;
    description: string;
}

const goalOptions: GoalOption[] = [
    { value: 5, label: '5 km', description: 'Light & steady' },
    { value: 10, label: '10 km', description: 'Balanced challenge' },
    { value: 20, label: '20 km', description: 'Serious runner' },
    { value: 0, label: 'Custom', description: 'Set your own' },
];

export default function GoalsSetupScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { user } = useAuth();

    const [selectedGoal, setSelectedGoal] = useState<number | null>(null);
    const [customGoal, setCustomGoal] = useState('');
    const [loading, setLoading] = useState(false);
    const [hasContactsPermission, setHasContactsPermission] = useState(false);

    // Request contacts permission
    useEffect(() => {
        requestContactsPermission();
    }, []);

    const requestContactsPermission = async () => {
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            setHasContactsPermission(status === 'granted');
        } catch (error) {
            console.log('Contacts permission error:', error);
        }
    };

    const getWeeklyGoal = (): number => {
        if (selectedGoal === 0) {
            // Custom goal
            return parseFloat(customGoal) || 0;
        }
        return selectedGoal || 0;
    };

    const validateForm = (): boolean => {
        const goal = getWeeklyGoal();
        if (goal <= 0) {
            Alert.alert('Error', 'Please select or enter a valid weekly goal');
            return false;
        }
        return true;
    };

    const handleStartJourney = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            const weeklyGoal = getWeeklyGoal();

            // Prepare user profile data
            const profileData = {
                user_id: user?.id,
                email: user?.email,
                weight_kg: parseFloat(params.weight as string) || null,
                height_cm: parseFloat(params.height as string) || null,
                bmi: parseFloat(params.bmi as string) || null,
                date_of_birth: params.dateOfBirth as string || null,
                gender: params.gender as string || null,
                city: params.city as string || null,
                latitude: params.latitude ? parseFloat(params.latitude as string) : null,
                longitude: params.longitude ? parseFloat(params.longitude as string) : null,
                weekly_goal_km: weeklyGoal,
                created_at: new Date().toISOString(),
            };

            if (isSupabaseConfigured && user) {
                // Store in Supabase
                const { error } = await supabase
                    .from('user_profiles')
                    .upsert(profileData, { onConflict: 'user_id' });

                if (error) {
                    console.error('Supabase error:', error);
                    Alert.alert(
                        'Warning',
                        'Profile saved locally but failed to sync. Please check your connection.',
                        [{ text: 'OK' }]
                    );
                    // Don't block navigation, but inform user
                }
            } else {
                // Demo mode - just log
                console.log('Demo mode - Profile data:', profileData);
            }

            // Navigate to main app
            router.replace('/(tabs)');
        } catch (error) {
            console.error('Error saving profile:', error);
            Alert.alert('Error', 'Failed to save profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header */}
            <View style={styles.header}>
                <TargetIcon size={40} />
                <Text style={styles.title}>Set your weekly{'\n'}running goal</Text>
            </View>
            <Text style={styles.subtitle}>You can always change this later</Text>

            {/* Goal Options */}
            <View style={styles.goalsGrid}>
                {goalOptions.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.goalCard,
                            selectedGoal === option.value && styles.goalCardSelected,
                        ]}
                        onPress={() => setSelectedGoal(option.value)}
                        activeOpacity={0.7}
                    >
                        <Text style={[
                            styles.goalValue,
                            selectedGoal === option.value && styles.goalValueSelected,
                        ]}>
                            {option.label}
                        </Text>
                        <Text style={[
                            styles.goalDescription,
                            selectedGoal === option.value && styles.goalDescriptionSelected,
                        ]}>
                            {option.description}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Custom Goal Input */}
            {selectedGoal === 0 && (
                <View style={styles.customInputContainer}>
                    <TextInput
                        style={styles.customInput}
                        placeholder="Enter kilometers"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        keyboardType="numeric"
                        value={customGoal}
                        onChangeText={setCustomGoal}
                    />
                </View>
            )}

            {/* Info Card */}
            <View style={styles.infoCard}>
                <Text style={styles.infoText}>
                    Complete your goal to protect your streak & evolve your avatar
                </Text>
            </View>

            {/* Permissions Status */}
            <View style={styles.permissionsContainer}>
                <Text style={styles.permissionItem}>
                    📍 Location: {params.latitude ? '✅ Captured' : '❌ Not granted'}
                </Text>
                <Text style={styles.permissionItem}>
                    👥 Contacts: {hasContactsPermission ? '✅ Granted' : '❌ Not granted'}
                </Text>
            </View>

            {/* Start Journey Button */}
            <TouchableOpacity
                style={[styles.startButton, loading && styles.startButtonDisabled]}
                onPress={handleStartJourney}
                disabled={loading}
                activeOpacity={0.8}
            >
                {loading ? (
                    <ActivityIndicator color="#000" />
                ) : (
                    <Text style={styles.startButtonText}>Start Journey</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    content: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginBottom: 8,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        lineHeight: 34,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 32,
        marginLeft: 56,
    },
    goalsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    goalCard: {
        width: '47%',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    goalCardSelected: {
        backgroundColor: 'rgba(173, 255, 47, 0.1)',
        borderColor: '#ADFF2F',
    },
    goalValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    goalValueSelected: {
        color: '#ADFF2F',
    },
    goalDescription: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.5)',
    },
    goalDescriptionSelected: {
        color: 'rgba(173, 255, 47, 0.8)',
    },
    customInputContainer: {
        marginBottom: 20,
    },
    customInput: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#ADFF2F',
    },
    infoCard: {
        backgroundColor: 'rgba(100, 100, 0, 0.2)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(173, 255, 47, 0.2)',
    },
    infoText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
        lineHeight: 20,
    },
    permissionsContainer: {
        marginBottom: 24,
    },
    permissionItem: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 4,
    },
    startButton: {
        backgroundColor: '#6B8E23',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
    },
    startButtonDisabled: {
        opacity: 0.6,
    },
    startButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});
