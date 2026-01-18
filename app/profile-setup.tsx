import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Platform,
    Alert,
    KeyboardAvoidingView,
    Keyboard,
    TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import DateTimePicker from '@react-native-community/datetimepicker';

// BMI Category helper
const getBMICategory = (bmi: number): { label: string; color: string } => {
    if (bmi < 18.5) return { label: 'Underweight', color: '#FFD700' };
    if (bmi < 25) return { label: 'Normal', color: '#ADFF2F' };
    if (bmi < 30) return { label: 'Overweight', color: '#FFA500' };
    return { label: 'Obese', color: '#FF4444' };
};

// Calculate BMI
const calculateBMI = (weightKg: number, heightCm: number): number => {
    if (weightKg <= 0 || heightCm <= 0) return 0;
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
};

interface ProfileData {
    weight: string;
    height: string;
    dateOfBirth: Date;
    gender: string;
    city: string;
    latitude: number | null;
    longitude: number | null;
}

export default function ProfileSetupScreen() {
    const router = useRouter();
    const scrollViewRef = useRef<ScrollView>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showGenderPicker, setShowGenderPicker] = useState(false);
    const [loading, setLoading] = useState(false);

    const [profileData, setProfileData] = useState<ProfileData>({
        weight: '',
        height: '',
        dateOfBirth: new Date(2000, 0, 1),
        gender: '',
        city: '',
        latitude: null,
        longitude: null,
    });

    const bmi = calculateBMI(
        parseFloat(profileData.weight) || 0,
        parseFloat(profileData.height) || 0
    );
    const bmiCategory = getBMICategory(bmi);

    // Request location permission on mount
    useEffect(() => {
        requestLocationPermission();
    }, []);

    const requestLocationPermission = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const location = await Location.getCurrentPositionAsync({});
                setProfileData(prev => ({
                    ...prev,
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                }));
            }
        } catch (error) {
            console.log('Location permission error:', error);
        }
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setProfileData(prev => ({ ...prev, dateOfBirth: selectedDate }));
        }
    };

    const selectGender = (gender: string) => {
        setProfileData(prev => ({ ...prev, gender }));
        setShowGenderPicker(false);
    };

    const formatDate = (date: Date): string => {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const validateForm = (): boolean => {
        if (!profileData.weight || parseFloat(profileData.weight) <= 0) {
            Alert.alert('Error', 'Please enter a valid weight');
            return false;
        }
        if (!profileData.height || parseFloat(profileData.height) <= 0) {
            Alert.alert('Error', 'Please enter a valid height');
            return false;
        }
        if (!profileData.gender) {
            Alert.alert('Error', 'Please select your gender');
            return false;
        }
        if (!profileData.city.trim()) {
            Alert.alert('Error', 'Please enter your city or pincode');
            return false;
        }
        return true;
    };

    const handleNext = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            // Store profile data in global state or pass to next screen
            // For now, we'll pass it via router params
            router.push({
                pathname: '/goals-setup',
                params: {
                    weight: profileData.weight,
                    height: profileData.height,
                    dateOfBirth: profileData.dateOfBirth.toISOString(),
                    gender: profileData.gender,
                    city: profileData.city,
                    latitude: profileData.latitude?.toString() || '',
                    longitude: profileData.longitude?.toString() || '',
                    bmi: bmi.toFixed(1),
                },
            });
        } catch (error) {
            console.error('Error:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView 
            style={styles.keyboardAvoid}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView 
                    ref={scrollViewRef}
                    style={styles.container} 
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={true}
                >
                    {/* Header */}
                    <Text style={styles.title}>Tell us about you</Text>
                    <Text style={styles.subtitle}>Help us personalize your experience</Text>

                    {/* Weight & Height Row */}
                    <View style={styles.row}>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Weight (kg) *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="70"
                                placeholderTextColor="rgba(255,255,255,0.3)"
                                keyboardType="numeric"
                                value={profileData.weight}
                                onChangeText={(text) => setProfileData(prev => ({ ...prev, weight: text }))}
                                returnKeyType="next"
                            />
                        </View>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Height (cm) *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="170"
                                placeholderTextColor="rgba(255,255,255,0.3)"
                                keyboardType="numeric"
                                value={profileData.height}
                                onChangeText={(text) => setProfileData(prev => ({ ...prev, height: text }))}
                                returnKeyType="next"
                            />
                        </View>
                    </View>

                    {/* BMI Card */}
                    {bmi > 0 && (
                        <View style={styles.bmiCard}>
                            <View>
                                <Text style={styles.bmiLabel}>Body Mass Index (BMI)</Text>
                                <Text style={styles.bmiValue}>{bmi.toFixed(1)}</Text>
                            </View>
                            <Text style={[styles.bmiCategory, { color: bmiCategory.color }]}>
                                {bmiCategory.label}
                            </Text>
                        </View>
                    )}

                    {/* Date of Birth */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Date of Birth *</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text style={styles.inputText}>
                                {formatDate(profileData.dateOfBirth)}
                            </Text>
                        </TouchableOpacity>
                        {showDatePicker && (
                            <DateTimePicker
                                value={profileData.dateOfBirth}
                                mode="date"
                                display="default"
                                onChange={handleDateChange}
                                maximumDate={new Date()}
                            />
                        )}
                    </View>

                    {/* Gender */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Gender *</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setShowGenderPicker(!showGenderPicker)}
                        >
                            <Text style={[styles.inputText, !profileData.gender && styles.placeholder]}>
                                {profileData.gender || 'Select gender'}
                            </Text>
                        </TouchableOpacity>
                        {showGenderPicker && (
                            <View style={styles.genderOptions}>
                                {['Male', 'Female', 'Other', 'Prefer not to say'].map((g) => (
                                    <TouchableOpacity
                                        key={g}
                                        style={[
                                            styles.genderOption,
                                            profileData.gender === g && styles.genderOptionSelected
                                        ]}
                                        onPress={() => selectGender(g)}
                                    >
                                        <Text style={[
                                            styles.genderOptionText,
                                            profileData.gender === g && styles.genderOptionTextSelected
                                        ]}>
                                            {g}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* City/Pincode */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>City or Pincode *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter city or pincode"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            value={profileData.city}
                            onChangeText={(text) => setProfileData(prev => ({ ...prev, city: text }))}
                            returnKeyType="done"
                            onFocus={() => {
                                // Scroll to bottom when pincode field is focused
                                setTimeout(() => {
                                    scrollViewRef.current?.scrollToEnd({ animated: true });
                                }, 100);
                            }}
                        />
                    </View>

                    {/* Next Button */}
                    <TouchableOpacity
                        style={[styles.nextButton, loading && styles.nextButtonDisabled]}
                        onPress={handleNext}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.nextButtonText}>
                            {loading ? 'Loading...' : 'Next'}
                        </Text>
                    </TouchableOpacity>
                    
                    {/* Extra padding for keyboard */}
                    <View style={styles.keyboardSpacer} />
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    keyboardAvoid: {
        flex: 1,
        backgroundColor: '#000000',
    },
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    content: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 40,
        flexGrow: 1,
    },
    keyboardSpacer: {
        height: Platform.OS === 'ios' ? 20 : 10,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 32,
    },
    row: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 16,
    },
    halfInput: {
        flex: 1,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 8,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    inputText: {
        fontSize: 16,
        color: '#FFFFFF',
    },
    placeholder: {
        color: 'rgba(255,255,255,0.3)',
    },
    bmiCard: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    bmiLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 4,
    },
    bmiValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    bmiCategory: {
        fontSize: 16,
        fontWeight: '600',
    },
    genderOptions: {
        marginTop: 8,
        gap: 8,
    },
    genderOption: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 8,
        padding: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    genderOptionSelected: {
        backgroundColor: 'rgba(173, 255, 47, 0.1)',
        borderColor: '#ADFF2F',
    },
    genderOptionText: {
        color: '#FFFFFF',
        fontSize: 15,
    },
    genderOptionTextSelected: {
        color: '#ADFF2F',
    },
    nextButton: {
        backgroundColor: '#ADFF2F',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 12,
    },
    nextButtonDisabled: {
        opacity: 0.6,
    },
    nextButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000000',
    },
});
