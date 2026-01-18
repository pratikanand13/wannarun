import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Check if credentials are configured
export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey.length > 10
);

if (!isSupabaseConfigured) {
    console.warn('⚠️ Supabase is not configured. Running in demo mode.');
    console.warn('To enable auth, add your credentials to .env file:');
    console.warn('  EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
    console.warn('  EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key');
}

// Check if we're in a browser environment (not SSR)
const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

// Custom storage adapter for Supabase auth
const ExpoSecureStoreAdapter = {
    getItem: async (key: string): Promise<string | null> => {
        if (Platform.OS === 'web') {
            // Only access localStorage in browser, not during SSR
            if (isBrowser) {
                return window.localStorage.getItem(key);
            }
            return null;
        }
        return AsyncStorage.getItem(key);
    },
    setItem: async (key: string, value: string): Promise<void> => {
        if (Platform.OS === 'web') {
            if (isBrowser) {
                window.localStorage.setItem(key, value);
            }
            return;
        }
        await AsyncStorage.setItem(key, value);
    },
    removeItem: async (key: string): Promise<void> => {
        if (Platform.OS === 'web') {
            if (isBrowser) {
                window.localStorage.removeItem(key);
            }
            return;
        }
        await AsyncStorage.removeItem(key);
    },
};

// Create Supabase client only if configured, otherwise create a mock
let supabase: SupabaseClient;

if (isSupabaseConfigured) {
    supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
        auth: {
            storage: ExpoSecureStoreAdapter,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: isBrowser,
        },
    });
} else {
    // Create a minimal mock client for demo mode
    supabase = createClient(
        'https://placeholder.supabase.co',
        'placeholder-key',
        {
            auth: {
                storage: ExpoSecureStoreAdapter,
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    );
}

export { supabase };
