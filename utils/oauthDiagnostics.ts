import { supabase, isSupabaseConfigured } from '@/lib/supabase';

/**
 * Diagnostic tool to check OAuth configuration
 * Run this before attempting OAuth to identify configuration issues
 */
export async function diagnoseOAuthConfig() {
    console.log('═══════════════════════════════════════');
    console.log('🔍 OAuth Configuration Diagnostics');
    console.log('═══════════════════════════════════════');

    // Check Supabase configuration
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    console.log('\n1. Supabase Configuration:');
    if (isSupabaseConfigured) {
        console.log('   ✅ Supabase is configured');
        console.log('   URL:', supabaseUrl);
        console.log('   Anon Key:', supabaseAnonKey?.substring(0, 20) + '...');
        
        // Extract project ID from URL
        const projectMatch = supabaseUrl?.match(/https:\/\/([^.]+)\.supabase\.co/);
        if (projectMatch) {
            const projectId = projectMatch[1];
            const supabaseCallbackUrl = `https://${projectId}.supabase.co/auth/v1/callback`;
            console.log('\n2. Required Google OAuth Configuration:');
            console.log('   ⚠️  IMPORTANT: Add this to Google OAuth Client:');
            console.log('   Go to: https://console.cloud.google.com');
            console.log('   Navigate to: APIs & Services → Credentials');
            console.log('   Select your OAuth 2.0 Client ID');
            console.log('   Under "Authorized redirect URIs", add:');
            console.log(`   ${supabaseCallbackUrl}`);
            console.log('\n3. Required Supabase Configuration:');
            console.log('   Go to: https://app.supabase.com');
            console.log('   Navigate to: Authentication → URL Configuration');
            console.log('   Under "Redirect URLs", add your app redirect URI');
            console.log('   (Check console logs for the exact URI)');
        }
    } else {
        console.log('   ❌ Supabase is NOT configured');
        console.log('   Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env');
    }

    console.log('\n═══════════════════════════════════════');
    console.log('💡 Common Issues:');
    console.log('═══════════════════════════════════════');
    console.log('1. Error 400 redirect_uri_mismatch:');
    console.log('   → Google OAuth client missing Supabase callback URL');
    console.log('   → Fix: Add Supabase callback URL to Google OAuth client');
    console.log('\n2. Error after Google sign-in:');
    console.log('   → Supabase missing app redirect URI');
    console.log('   → Fix: Add app redirect URI to Supabase Redirect URLs');
    console.log('\n3. OAuth opens but doesn\'t redirect back:');
    console.log('   → App scheme not configured or redirect URI mismatch');
    console.log('   → Fix: Check app.json has correct scheme');
    console.log('═══════════════════════════════════════\n');
}
