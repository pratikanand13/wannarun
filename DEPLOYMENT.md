# WannaRun Production Deployment Guide

## 📋 Pre-Deployment Checklist

### 1. Environment Variables Setup

First, configure your production environment variables in EAS:

```bash
# Set Supabase credentials in EAS
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "your-supabase-url"
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-supabase-anon-key"
```

### 2. Update App Configuration

Ensure your `app.json` is production-ready:

- ✅ Bundle Identifier (iOS): `com.wannarun.app`
- ✅ Package Name (Android): `com.wannarun.app`
- ✅ Version: `1.0.0`
- ✅ App Icon and Splash Screen configured

### 3. Test the App

Before building:
```bash
# Test on iOS simulator
npm run ios

# Test on Android emulator
npm run android
```

## 🚀 Building for Production

### Install EAS CLI (if not already installed)

```bash
npm install -g eas-cli
```

### Login to EAS

```bash
eas login
```

### Option A: Build for Both Platforms

```bash
# Build for iOS and Android simultaneously
eas build --platform all --profile production
```

### Option B: Build Separately

**For iOS:**
```bash
eas build --platform ios --profile production
```

**For Android:**
```bash
eas build --platform android --profile production
```

## 📱 iOS Deployment (App Store)

### Prerequisites

1. **Apple Developer Account** ($99/year)
   - Sign up at: https://developer.apple.com

2. **App Store Connect Setup**
   - Create app at: https://appstoreconnect.apple.com
   - Set app name: "WannaRun"
   - Bundle ID: `com.wannarun.app`

### Build & Submit

```bash
# Build and automatically submit to App Store
eas build --platform ios --profile production --auto-submit

# OR build first, then submit separately
eas build --platform ios --profile production
eas submit --platform ios
```

### App Store Review Preparation

Create these assets:
- App screenshots (6.5", 6.7", 5.5" displays)
- App description and keywords
- Privacy policy URL
- Support URL

**Important Permissions to Declare:**
- Location: "WannaRun uses your location to track your running routes and distance"

## 🤖 Android Deployment (Google Play Store)

### Prerequisites

1. **Google Play Developer Account** ($25 one-time fee)
   - Sign up at: https://play.google.com/console

2. **Create Keystore (First Time Only)**

```bash
eas credentials
# Select Android -> Production -> Manage credentials
# Follow prompts to generate keystore
```

### Build & Submit

```bash
# Build and automatically submit to Play Store
eas build --platform android --profile production --auto-submit

# OR build first, then submit separately
eas build --platform android --profile production
eas submit --platform android
```

### Play Store Listing

Prepare:
- App screenshots (phone and tablet)
- Feature graphic (1024 x 500)
- App icon (512 x 512)
- Short description (80 chars)
- Full description (4000 chars)
- Privacy policy URL

**Permissions Declaration:**
- Location (ACCESS_FINE_LOCATION): For GPS tracking during runs

## 🔄 Updates & Over-the-Air (OTA)

For JavaScript/React changes (no native changes):

```bash
# Publish update without rebuilding
eas update --branch production --message "Bug fixes and improvements"
```

**Note:** OTA updates work for:
- JavaScript code changes
- Asset updates
- Configuration changes

**Requires rebuild for:**
- Native dependencies changes
- App.json native config changes
- Version updates for stores

## 📊 Version Management

### Increment Version

**For minor updates (1.0.0 → 1.0.1):**

Update `app.json`:
```json
{
  "expo": {
    "version": "1.0.1"
  }
}
```

**For builds:**
```bash
# iOS: auto-increments build number
eas build --platform ios --profile production

# Android: auto-increments versionCode
eas build --platform android --profile production
```

## 🔐 Security Best Practices

### 1. Supabase Security

In Supabase Dashboard:
- Enable Row Level Security (RLS) on all tables
- Set up proper authentication policies
- Configure OAuth redirect URLs for production

**Production OAuth URLs:**
```
iOS: wannarun://
Android: com.wannarun.app://
```

### 2. API Keys

- ✅ Supabase keys stored in EAS Secrets
- ✅ `.env` in `.gitignore`
- Never commit sensitive keys to git

## 📈 Post-Deployment Monitoring

### 1. Expo Dashboard

Monitor at: https://expo.dev/accounts/[your-account]/projects/wannarun

- Crash reports
- Update adoption
- Build status

### 2. App Store Connect / Play Console

- User reviews
- Crash analytics
- Download metrics

## 🐛 Rollback Strategy

If critical bug found:

**Option 1: Quick Fix with OTA**
```bash
# Revert to previous update
eas update --branch production --message "Rollback to stable"
```

**Option 2: New Build**
```bash
# Fix code, then rebuild
eas build --platform all --profile production --auto-submit
```

## 📝 Deployment Checklist

Before each release:

- [ ] All tests passing
- [ ] No console errors or warnings
- [ ] Location permissions working
- [ ] Supabase authentication working
- [ ] Run tracking functionality tested
- [ ] Map display working correctly
- [ ] Profile data saving/loading
- [ ] App icons and splash screen correct
- [ ] Version number updated
- [ ] Release notes prepared
- [ ] Privacy policy updated (if needed)

## 🚨 Common Issues

### Issue: Build fails on iOS

**Solution:** Check Apple Developer certificates
```bash
eas credentials
# Revoke and regenerate certificates if needed
```

### Issue: Android build unsigned

**Solution:** Ensure keystore is properly configured
```bash
eas credentials
# Verify Android credentials are present
```

### Issue: Environment variables not working

**Solution:** Verify secrets are set
```bash
eas secret:list
```

## 📞 Support Resources

- Expo Documentation: https://docs.expo.dev
- EAS Build: https://docs.expo.dev/build/introduction/
- EAS Submit: https://docs.expo.dev/submit/introduction/
- Supabase Docs: https://supabase.com/docs

## 🎉 First Deployment Commands

For your first deployment, run these commands in order:

```bash
# 1. Ensure you're logged in
eas login

# 2. Set environment variables
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "your-url"
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-key"

# 3. Build for both platforms
eas build --platform all --profile production

# 4. After builds complete, submit to stores
eas submit --platform ios --latest
eas submit --platform android --latest
```

**Build times:** 
- iOS: ~10-20 minutes
- Android: ~5-15 minutes

**Store review times:**
- App Store: 1-3 days
- Play Store: 1-7 days

---

Good luck with your deployment! 🚀
