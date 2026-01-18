import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Linking,
    ActivityIndicator,
    Alert,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useAuth } from '@/context/AuthContext';

// Lightning bolt logo with glow effect
const LightningLogoGlow = ({ size = 60 }: { size?: number }) => {
    return (
        <View style={styles.logoWrapper}>
            {/* Glow effect */}
            <View style={styles.glowEffect} />
            <Svg width={size} height={size * 1.2} viewBox="0 0 24 30">
                <Defs>
                    <RadialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
                        <Stop offset="0%" stopColor="#ADFF2F" stopOpacity="0.6" />
                        <Stop offset="100%" stopColor="#ADFF2F" stopOpacity="0" />
                    </RadialGradient>
                </Defs>
                <Path
                    d="M13 2L4 14h7l-2 12 11-14h-7l4-10z"
                    fill="#ADFF2F"
                    stroke="#ADFF2F"
                    strokeWidth="0.5"
                />
            </Svg>
        </View>
    );
};

// Google icon component
const GoogleIcon = () => (
    <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
        />
        <Path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
        />
        <Path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
        />
        <Path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
        />
    </Svg>
);

type AuthMode = 'main' | 'phone' | 'otp';

export default function AuthScreen() {
    const router = useRouter();
    const { signInWithGoogle, signInWithPhone, verifyOtp, loading: authLoading, isConfigured, skipAuth } = useAuth();

    const [mode, setMode] = useState<AuthMode>('main');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGoogleSignIn = async () => {
        try {
            setLoading(true);
            setError(null);
            await signInWithGoogle();
        } catch (err: any) {
            setError(err.message || 'Failed to sign in with Google');
            Alert.alert('Error', err.message || 'Failed to sign in with Google');
        } finally {
            setLoading(false);
        }
    };

    const handlePhoneSignIn = async () => {
        if (!phoneNumber.trim()) {
            setError('Please enter a phone number');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const { error } = await signInWithPhone(phoneNumber);
            if (error) throw error;
            setMode('otp');
        } catch (err: any) {
            setError(err.message || 'Failed to send OTP');
            Alert.alert('Error', err.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otpCode.trim()) {
            setError('Please enter the OTP code');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const { error } = await verifyOtp(phoneNumber, otpCode);
            if (error) throw error;
            // Auth context will handle navigation on successful auth
        } catch (err: any) {
            setError(err.message || 'Failed to verify OTP');
            Alert.alert('Error', err.message || 'Failed to verify OTP');
        } finally {
            setLoading(false);
        }
    };

    const openSupabaseDocs = () => {
        Linking.openURL('https://supabase.com/docs/guides/auth/social-login/auth-google');
    };

    if (authLoading) {
        return (
            <View style={[styles.container, styles.loadingContainer]}>
                <ActivityIndicator size="large" color="#ADFF2F" />
            </View>
        );
    }

    // Phone number input mode
    if (mode === 'phone') {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.logoSection}>
                    <LightningLogoGlow size={70} />
                    <Text style={styles.appTitle}>Enter Phone Number</Text>
                </View>

                <View style={styles.authSection}>
                    <TextInput
                        style={styles.input}
                        placeholder="+1234567890"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                        autoFocus
                    />

                    <TouchableOpacity
                        style={[styles.phoneButton, styles.primaryButton]}
                        onPress={handlePhoneSignIn}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Send OTP</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => setMode('main')}
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        );
    }

    // OTP verification mode
    if (mode === 'otp') {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.logoSection}>
                    <LightningLogoGlow size={70} />
                    <Text style={styles.appTitle}>Enter OTP</Text>
                    <Text style={styles.subtitle}>Sent to {phoneNumber}</Text>
                </View>

                <View style={styles.authSection}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter 6-digit code"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        value={otpCode}
                        onChangeText={setOtpCode}
                        keyboardType="number-pad"
                        maxLength={6}
                        autoFocus
                    />

                    <TouchableOpacity
                        style={[styles.phoneButton, styles.primaryButton]}
                        onPress={handleVerifyOtp}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Verify</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => setMode('phone')}
                    >
                        <Text style={styles.backButtonText}>← Change number</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        );
    }

    // Main auth screen
    return (
        <View style={styles.container}>
            {/* Logo Section */}
            <View style={styles.logoSection}>
                <LightningLogoGlow size={70} />
                <Text style={styles.appTitle}>Run Rewards</Text>
            </View>

            {/* Auth Buttons Section */}
            <View style={styles.authSection}>
                {/* Google Sign In Button */}
                <TouchableOpacity
                    style={styles.googleButton}
                    onPress={handleGoogleSignIn}
                    activeOpacity={0.8}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <GoogleIcon />
                            <Text style={styles.googleButtonText}>Continue with Google</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Phone Sign In Button */}
                <TouchableOpacity
                    style={styles.phoneButton}
                    onPress={() => setMode('phone')}
                    activeOpacity={0.8}
                    disabled={loading}
                >
                    <Text style={styles.phoneButtonText}>Continue with Phone</Text>
                </TouchableOpacity>

                {/* Terms Text */}
                <Text style={styles.termsText}>
                    By continuing you agree to our{' '}
                    <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                    <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>

                {/* Development Note */}
                {!isConfigured ? (
                    <View style={styles.demoContainer}>
                        <Text style={styles.demoText}>
                            <Text style={styles.demoLabel}>⚠️ Demo Mode: </Text>
                            Supabase is not configured. Add your credentials to .env file.
                        </Text>
                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={skipAuth}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.skipButtonText}>Skip for Now →</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.noteContainer}>
                        <Text style={styles.noteText}>
                            <Text style={styles.noteLabel}>Note: </Text>
                            To enable Google sign-in, follow the setup instructions at{' '}
                            <Text style={styles.noteLink} onPress={openSupabaseDocs}>
                                Supabase Docs
                            </Text>
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        paddingHorizontal: 30,
    },
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoSection: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 60,
    },
    logoWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    glowEffect: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#ADFF2F',
        opacity: 0.15,
        shadowColor: '#ADFF2F',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 40,
    },
    appTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.5)',
        marginTop: 8,
    },
    authSection: {
        paddingBottom: 60,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
        borderRadius: 8,
        marginBottom: 16,
        gap: 12,
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#000000',
    },
    phoneButton: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        paddingVertical: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        marginBottom: 24,
    },
    phoneButtonText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#FFFFFF',
    },
    primaryButton: {
        backgroundColor: '#ADFF2F',
        borderWidth: 0,
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        borderRadius: 8,
        paddingVertical: 16,
        paddingHorizontal: 20,
        fontSize: 18,
        color: '#FFFFFF',
        marginBottom: 16,
        textAlign: 'center',
    },
    backButton: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    backButtonText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
    },
    termsText: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    termsLink: {
        color: 'rgba(255, 255, 255, 0.7)',
        textDecorationLine: 'underline',
    },
    noteContainer: {
        backgroundColor: 'rgba(255, 165, 0, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255, 165, 0, 0.3)',
        borderRadius: 8,
        padding: 16,
    },
    noteText: {
        fontSize: 13,
        color: '#FFA500',
        lineHeight: 20,
    },
    noteLabel: {
        fontWeight: 'bold',
    },
    noteLink: {
        color: '#4DA6FF',
        textDecorationLine: 'underline',
    },
    demoContainer: {
        backgroundColor: 'rgba(173, 255, 47, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(173, 255, 47, 0.3)',
        borderRadius: 8,
        padding: 16,
    },
    demoText: {
        fontSize: 13,
        color: '#ADFF2F',
        lineHeight: 20,
        marginBottom: 12,
    },
    demoLabel: {
        fontWeight: 'bold',
    },
    skipButton: {
        backgroundColor: '#ADFF2F',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    skipButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
    },
});
