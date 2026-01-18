import { makeRedirectUri } from 'expo-auth-session';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Get the OAuth redirect URI for the current platform
 */
export function getOAuthRedirectUri(): string {
    let redirectUrl: string;
    const isExpoGo = Constants.executionEnvironment === 'storeClient';
    
    if (Platform.OS === 'web') {
        redirectUrl = makeRedirectUri({
            scheme: 'wannarun',
            path: 'auth/callback',
        });
    } else {
        // For native (iOS/Android), get the proper URL
        const hostUri = Constants.expoConfig?.hostUri || Constants.debuggerHost;
        let ipAddress: string | null = null;
        
        if (hostUri) {
            // Extract IP address from host URI (format: "192.168.1.5:8081" or "exp://192.168.1.5:8081")
            const ipMatch = hostUri.match(/(?:exp:\/\/)?([0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)/);
            ipAddress = ipMatch ? ipMatch[1] : null;
        }
        
        redirectUrl = makeRedirectUri({
            scheme: 'wannarun',
            path: 'auth/callback',
            native: true,
        });
        
        // Replace localhost/127.0.0.1 with actual IP address for Safari compatibility
        if (redirectUrl.includes('localhost') || redirectUrl.includes('127.0.0.1')) {
            if (ipAddress && ipAddress !== 'localhost' && ipAddress !== '127.0.0.1') {
                redirectUrl = redirectUrl.replace(/localhost/g, ipAddress);
                redirectUrl = redirectUrl.replace(/127\.0\.0\.1/g, ipAddress);
            } else if (isExpoGo && hostUri) {
                const portMatch = hostUri.match(/:(\d+)/);
                const port = portMatch ? portMatch[1] : '8081';
                
                const expMatch = redirectUrl.match(/exp:\/\/([^/]+)/);
                if (expMatch && ipAddress) {
                    redirectUrl = `exp://${ipAddress}:${port}/--/auth/callback`;
                } else {
                    redirectUrl = 'wannarun://auth/callback';
                }
            } else {
                redirectUrl = 'wannarun://auth/callback';
            }
        }
    }

    return redirectUrl;
}
