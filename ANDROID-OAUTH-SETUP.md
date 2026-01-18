# Android OAuth Setup for Google Sign In

## ⚠️ Important: Android Needs Its Own Client ID

For Google Sign In to work in your Android APK, you need to create an **Android OAuth Client ID** in Google Cloud Console.

## 🔑 Why You Need Android Client ID

- **Web Client ID**: Used for the OAuth flow in Supabase
- **Android Client ID**: Required for native Android apps to authenticate with Google
- Without Android Client ID, Google Sign In will fail in your APK

## 📋 Step-by-Step Setup

### Step 1: Get Your Android SHA-1 Fingerprint

First, you need to get the SHA-1 fingerprint from EAS:

```bash
# Get your Android credentials
eas credentials

# Select:
# 1. Android
# 2. Production (or Preview, depending on which you're building)
# 3. "View credentials"
# 4. Note down the SHA-1 fingerprint
```

**Alternative method** - After your first build, EAS shows the SHA-1 in the build details:

1. Go to https://expo.dev
2. Navigate to your project → Builds
3. Click on your Android build
4. Look for **"Google Services"** section
5. Copy the **SHA-1 certificate fingerprint**

### Step 2: Create Android OAuth Client ID

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/apis/credentials
   - Select your project (same one with your web client ID)

2. **Create OAuth Client ID**
   - Click **"Create Credentials"** → **"OAuth client ID"**
   - Select **"Android"** as application type

3. **Fill in Details**
   - **Name**: `WannaRun Android`
   - **Package name**: `com.wannarun.app` (from your app.json)
   - **SHA-1 certificate fingerprint**: Paste the SHA-1 from EAS credentials

4. **Create**
   - Click "Create"
   - **Important**: You don't need to add this ID to your code!
   - Google automatically links it via package name + SHA-1

### Step 3: Configure Supabase

1. **Go to Supabase Dashboard**
   - Navigate to: Authentication → Providers → Google

2. **Add Authorized Client IDs**
   - In the **"Authorized Client IDs"** field
   - Add your Android Client ID
   - Format: `your-android-client-id.apps.googleusercontent.com`
   - Keep your web client ID there too (comma-separated if needed)

3. **Save Changes**

### Step 4: Configure OAuth Redirect URLs

In Supabase Dashboard → Authentication → URL Configuration:

**Add these redirect URLs:**
```
# For development
exp://127.0.0.1:8081
wannarun://

# For production
com.wannarun.app://
wannarun://
```

## 📱 Your OAuth Client IDs Summary

You should have **THREE** OAuth Client IDs in Google Cloud:

1. **Web Client ID** (OAuth 2.0 Client ID)
   - Type: Web application
   - Used for: Supabase OAuth flow
   - Already configured ✅

2. **Android Client ID** (NEW - You need this!)
   - Type: Android
   - Used for: Android app authentication
   - Package: `com.wannarun.app`
   - SHA-1: From EAS credentials

3. **iOS Client ID** (Optional, for iOS)
   - Type: iOS
   - Only needed when building iOS version

## 🔍 Finding Your Client IDs

In Google Cloud Console → APIs & Credentials → Credentials:

```
Web client:
  Client ID: 123456789-abc.apps.googleusercontent.com
  Type: Web application
  
Android client:
  Client ID: 123456789-xyz.apps.googleusercontent.com
  Type: Android
  Package: com.wannarun.app
  SHA-1: XX:XX:XX:...
```

## ⚙️ Environment Configuration

Your current setup (no changes needed):

```env
# .env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# In Supabase Dashboard only (not in code):
# - Web Client ID: configured in Google provider
# - Web Client Secret: configured in Google provider
# - Android Client ID: added to "Authorized Client IDs"
```

## 🧪 Testing

After setup:

1. **Build new APK**
   ```bash
   npm run build:apk
   ```

2. **Install on Android device**

3. **Test Google Sign In**
   - Should open Google account picker
   - Should authenticate successfully
   - Should redirect back to app

## 🚨 Common Issues & Solutions

### Issue: "Google Sign In failed" or "Error 10"

**Cause**: Android Client ID not configured or SHA-1 mismatch

**Solution**:
1. Verify SHA-1 fingerprint matches exactly
2. Check package name is `com.wannarun.app`
3. Wait 5-10 minutes after creating Client ID (Google propagation)

### Issue: "Developer Error" or "Error 12501"

**Cause**: Package name doesn't match

**Solution**:
- Ensure package in `app.json` matches Google Cloud Console: `com.wannarun.app`

### Issue: "Sign in cancelled"

**Cause**: OAuth redirect URL not configured

**Solution**:
- Add `com.wannarun.app://` to Supabase redirect URLs

### Issue: Works in Expo Go but not in APK

**Cause**: Different signing keys

**Solution**:
- Expo Go has its own SHA-1
- Your APK has EAS's SHA-1
- Make sure you're using the SHA-1 from your EAS build

## 📝 Checklist

Before testing Google Sign In in APK:

- [ ] Created Android OAuth Client ID in Google Cloud Console
- [ ] Used correct package name: `com.wannarun.app`
- [ ] Used SHA-1 from EAS credentials
- [ ] Added Android Client ID to Supabase "Authorized Client IDs"
- [ ] Added `com.wannarun.app://` to Supabase redirect URLs
- [ ] Waited 5-10 minutes for Google changes to propagate
- [ ] Built new APK after all configurations
- [ ] Tested on real Android device

## 🔄 Different SHA-1 for Different Build Types

Note: EAS generates different keystores for different profiles:

**Preview builds:**
- Have their own SHA-1
- Get SHA-1 from preview build credentials

**Production builds:**
- Have their own SHA-1
- Get SHA-1 from production build credentials

**Solution**: Create Android Client ID for each SHA-1 you're using, or use the same keystore for both.

## 📚 Additional Resources

- Google Cloud Console: https://console.cloud.google.com/apis/credentials
- Supabase Auth: https://supabase.com/dashboard
- EAS Credentials: Run `eas credentials`

## 🎯 Quick Reference Commands

```bash
# View Android credentials and SHA-1
eas credentials

# Build APK after OAuth setup
npm run build:apk

# Check build details (includes SHA-1)
eas build:view [BUILD_ID]
```

## ✅ Verification

After setup, your Google Cloud Console should show:

**OAuth 2.0 Client IDs:**
```
1. Web client (OAuth 2.0 Client ID)
   ✓ Used by Supabase
   
2. Android (Android Client)
   ✓ Package: com.wannarun.app
   ✓ SHA-1: [your-eas-sha1]
```

**In Supabase:**
```
Google Provider Settings:
✓ Web Client ID: [configured]
✓ Web Client Secret: [configured]
✓ Authorized Client IDs: [android-client-id]
✓ Redirect URLs: com.wannarun.app://
```

---

**Still having issues?** 
- Double-check package name matches everywhere
- Verify SHA-1 is exactly from EAS (no extra spaces)
- Wait 10 minutes after Google Cloud changes
- Clear Google Play Services cache on test device
