# Building APK for Direct Sharing

This guide shows how to build an APK file you can share directly with others for testing.

## 🚀 Quick Build APK

### Option 1: Using Preview Profile (Recommended)

```bash
# Build APK for sharing
eas build --platform android --profile preview
```

This creates an `.apk` file you can download and share.

### Option 2: Build Production APK

```bash
# Build production APK
eas build --platform android --profile production
```

## 📦 Step-by-Step Process

### Step 1: Login to EAS (if not already)

```bash
eas login
```

### Step 2: Build the APK

```bash
# For testing/preview
eas build --platform android --profile preview

# Or for production-ready
eas build --platform android --profile production
```

**Build time:** 5-15 minutes

### Step 3: Download the APK

After build completes:

1. **Automatic download link** will appear in terminal
2. Or visit: https://expo.dev/accounts/[your-account]/projects/wannarun/builds
3. Click on your build
4. Click **"Download"** button
5. Save the `.apk` file

### Step 4: Share the APK

**Method 1: Direct File Sharing**
- Send via WhatsApp, Email, Google Drive, Dropbox, etc.
- Share the download link from EAS dashboard

**Method 2: QR Code**
- EAS provides a QR code for direct download
- Users scan and install directly

## 📱 Installing APK on Android

### For Testers:

1. **Enable Unknown Sources:**
   - Go to Settings → Security
   - Enable "Install from Unknown Sources" or "Allow from this source"

2. **Install APK:**
   - Download the APK file
   - Tap to open
   - Click "Install"
   - Open and use the app

3. **For Android 12+:**
   - Settings → Apps → Special app access → Install unknown apps
   - Select your browser/file manager
   - Allow installation

## 🔧 APK Types Explained

### Preview Profile (Internal Testing)
- ✅ Quick build (5-10 mins)
- ✅ Easy to share
- ✅ Good for beta testing
- ✅ Can be installed on any Android device
- ❌ Not signed for Play Store

### Production Profile (Store-Ready)
- ✅ Signed for Play Store
- ✅ Production optimizations
- ✅ Can also be shared directly
- ⏱️ Slightly longer build time

## 📋 Pre-Build Checklist

Before building:

- [ ] Code is working in development
- [ ] No critical bugs
- [ ] Environment variables set (if using EAS Secrets)
- [ ] Version number updated in app.json (optional)

## 🔐 Setting Up Build (First Time)

If this is your first build:

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configure project (if not done)
eas build:configure

# 4. Set environment variables (if needed)
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "your-url"
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-key"
```

## 📤 Sharing Methods

### 1. Direct Download Link

After build, EAS provides a link:
```
https://expo.dev/artifacts/eas/[build-id].apk
```

Share this link with testers.

### 2. QR Code

EAS generates a QR code that users can scan to download.

### 3. File Sharing Services

Upload APK to:
- Google Drive
- Dropbox
- WeTransfer
- Your own server

### 4. Firebase App Distribution (Advanced)

For organized beta testing:
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Upload to Firebase
firebase appdistribution:distribute app-release.apk \
  --app YOUR_APP_ID \
  --groups "testers"
```

## 🎯 Common Use Cases

### For Friends/Family Testing
```bash
eas build --platform android --profile preview
```
Then share the APK link.

### For Client Demo
```bash
eas build --platform android --profile production
```
More polished, production-ready build.

### For Beta Testers
```bash
eas build --platform android --profile preview
```
Or use internal testing track on Play Store.

## ⚠️ Important Notes

### APK vs AAB

- **APK (.apk)**: Can be shared and installed directly
- **AAB (.aab)**: Android App Bundle, only for Play Store

EAS builds **APK** for preview profile by default.
EAS builds **AAB** for production by default (but can download APK too).

### Signing

- Preview builds are signed automatically by EAS
- Production builds use your keystore (created automatically first time)
- APKs are fully functional on any Android device

### Updates

When you fix bugs or add features:

1. Make changes in code
2. Optionally update version in `app.json`
3. Build new APK
4. Share new version with testers

## 🚨 Troubleshooting

### Build Fails

Check:
```bash
# View build logs
eas build:list

# Check credentials
eas credentials
```

### APK Won't Install

- Enable "Install from Unknown Sources"
- Check Android version compatibility (min SDK)
- Make sure APK downloaded completely

### App Crashes

- Check EAS build logs
- Test in development first: `npm run android`
- Check Supabase connection
- Verify environment variables

## 📱 Testing Checklist

Before sharing APK with others:

- [ ] Test APK yourself first
- [ ] Verify login works
- [ ] Check location permissions
- [ ] Test run tracking
- [ ] Verify data saves to Supabase
- [ ] Test on different Android versions if possible

## 🎉 Quick Commands Reference

```bash
# Build APK for sharing
eas build -p android --profile preview

# Build production APK
eas build -p android --profile production

# View all builds
eas build:list

# Check build status
eas build:view [BUILD_ID]

# Download specific build
eas build:download [BUILD_ID]
```

## 📊 Build Profiles in eas.json

Your current profiles:

```json
{
  "preview": {
    "distribution": "internal"  // Creates APK for direct install
  },
  "production": {
    "autoIncrement": true       // Creates AAB for Play Store
  }
}
```

## 🔄 Workflow Example

**Typical Beta Testing Flow:**

1. **Develop & Test Locally**
   ```bash
   npm start
   ```

2. **Build APK**
   ```bash
   eas build -p android --profile preview
   ```

3. **Download & Test**
   - Download APK from EAS
   - Install on your device
   - Test thoroughly

4. **Share with Testers**
   - Send download link
   - Collect feedback

5. **Fix & Rebuild**
   - Make improvements
   - Build new APK
   - Share updated version

6. **Ready for Production?**
   ```bash
   eas build -p android --profile production
   eas submit -p android
   ```

---

**Need help?** Check the [DEPLOYMENT.md](./DEPLOYMENT.md) for full deployment guide.
