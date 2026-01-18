import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useRouter, useSegments } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { getOAuthRedirectUri } from '@/utils/oauthDebug';

// Warm up browser for OAuth
WebBrowser.maybeCompleteAuthSession();

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    isConfigured: boolean;
    signInWithGoogle: () => Promise<void>;
    signInWithPhone: (phone: string) => Promise<{ error: AuthError | null }>;
    verifyOtp: (phone: string, token: string) => Promise<{ error: AuthError | null }>;
    signOut: () => Promise<void>;
    skipAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Protected route hook
function useProtectedRoute(user: User | null, loading: boolean) {
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        const firstSegment = segments[0] as string | undefined;
        const inAuthGroup = firstSegment === 'auth' || firstSegment === 'onboarding';
        const inRegistrationFlow = firstSegment === 'profile-setup' || firstSegment === 'goals-setup';
        const isIndex = !firstSegment || firstSegment === 'index';

        if (!user && !inAuthGroup && !isIndex) {
            // User is not signed in and trying to access protected route
            router.replace('/auth');
        } else if (user && (inAuthGroup || isIndex)) {
            // User is signed in - check if they have completed profile setup
            checkUserProfile(user.id);
        }
        // Allow users in registration flow to stay there
    }, [user, segments, loading]);

    const checkUserProfile = async (userId: string) => {
        if (!isSupabaseConfigured) {
            // In demo mode, skip profile check and go to tabs
            router.replace('/(tabs)');
            return;
        }

        try {
            const { data: profile, error } = await supabase
                .from('user_profiles')
                .select('user_id')
                .eq('user_id', userId)
                .single();

            if (error || !profile) {
                // No profile found - first time user, go to profile setup
                router.replace('/profile-setup');
            } else {
                // Profile exists - go to main app
                router.replace('/(tabs)');
            }
        } catch (error) {
            console.error('Error checking user profile:', error);
            // On error, assume first time user
            router.replace('/profile-setup');
        }
    };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setSession(session);
                setUser(session?.user ??  null);
                setLoading(false);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    // Protected route logic
    useProtectedRoute(user, loading);

    const signInWithGoogle = async () => {
        try {
            const redirectUrl = getOAuthRedirectUri();

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: Platform.OS === 'web' 
                        ? window.location.origin 
                        : redirectUrl,
                    skipBrowserRedirect: Platform.OS !== 'web',
                },
            });

            if (error) {
                throw error;
            }

            if (Platform.OS !== 'web' && data.url) {
                const result = await WebBrowser.openAuthSessionAsync(
                    data.url,
                    redirectUrl
                );

                if (result.type === 'success') {
                    const url = result.url;
                    
                    // Parse the callback URL - Supabase redirects with hash fragments
                    const hashParams = url.split('#')[1];
                    if (hashParams) {
                        const params = new URLSearchParams(hashParams);
                        const accessToken = params.get('access_token');
                        const refreshToken = params.get('refresh_token');

                        if (accessToken && refreshToken) {
                            await supabase.auth.setSession({
                                access_token: accessToken,
                                refresh_token: refreshToken,
                            });
                        } else {
                            throw new Error('Failed to extract authentication tokens');
                        }
                    } else {
                        // Try query params if hash is not present
                        const queryParams = url.split('?')[1];
                        if (queryParams) {
                            const params = new URLSearchParams(queryParams);
                            const accessToken = params.get('access_token');
                            const refreshToken = params.get('refresh_token');
                            
                            if (accessToken && refreshToken) {
                                await supabase.auth.setSession({
                                    access_token: accessToken,
                                    refresh_token: refreshToken,
                                });
                            }
                        } else {
                            throw new Error('Authentication callback did not contain required tokens');
                        }
                    }
                } else if (result.type === 'cancel') {
                    throw new Error('Sign in was cancelled');
                } else {
                    throw new Error('Authentication failed');
                }
            }
        } catch (error) {
            console.error('Google sign-in error:', error);
            throw error;
        }
    };

    const signInWithPhone = async (phone: string) => {
        const { error } = await supabase.auth.signInWithOtp({
            phone,
        });
        return { error };
    };

    const verifyOtp = async (phone: string, token: string) => {
        const { error } = await supabase.auth.verifyOtp({
            phone,
            token,
            type: 'sms',
        });
        return { error };
    };

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    const router = useRouter();

    const skipAuth = () => {
        // For demo mode - allows skipping to main app without auth
        router.replace('/(tabs)');
    };

    const value = {
        user,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        signInWithGoogle,
        signInWithPhone,
        verifyOtp,
        signOut,
        skipAuth,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
