import { useEffect } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

/**
 * OAuth Callback Handler
 * This screen handles the OAuth redirect from Supabase after Google sign-in
 */
export default function AuthCallbackScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Extract tokens from URL parameters
                const accessToken = params.access_token as string;
                const refreshToken = params.refresh_token as string;
                const error = params.error as string;
                const errorDescription = params.error_description as string;

                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/93b5fbdd-48e5-4019-81d3-6f1329aa9990',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/callback.tsx:21',message:'Auth callback screen opened',data:{hasAccessToken:!!accessToken,hasRefreshToken:!!refreshToken,hasError:!!error,hasErrorDescription:!!errorDescription,paramsKeys:Object.keys(params)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
                // #endregion

                if (error) {
                    console.error('OAuth error:', error, errorDescription);
                    router.replace('/auth');
                    return;
                }

                if (accessToken && refreshToken) {
                    // Set the session with the tokens
                    const { error: sessionError } = await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    });

                    if (sessionError) {
                        console.error('Session error:', sessionError);
                        router.replace('/auth');
                        return;
                    }

                    // Success - auth context will handle navigation
                    router.replace('/profile-setup');
                } else {
                    console.error('Missing tokens in callback');
                    router.replace('/auth');
                }
            } catch (err) {
                console.error('Callback error:', err);
                router.replace('/auth');
            }
        };

        handleCallback();
    }, [params, router]);

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#ADFF2F" />
            <Text style={styles.text}>Completing sign in...</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: '#FFFFFF',
        marginTop: 16,
        fontSize: 16,
    },
});
