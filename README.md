# WannaRun - Run Rewards App

A React Native running app built with Expo that rewards users for hitting their running goals.

## 📦 Building & Deployment

### ⚠️ Important: Android OAuth Setup

**Before building Android APK**, you need to set up Android OAuth Client ID for Google Sign In to work!

📖 See [ANDROID-OAUTH-SETUP.md](./ANDROID-OAUTH-SETUP.md) for complete setup instructions.

**Quick setup:**
1. Get SHA-1 fingerprint from EAS credentials
2. Create Android OAuth Client ID in Google Cloud Console
3. Add to Supabase "Authorized Client IDs"
4. Build APK

### Quick APK Build (For Sharing)

Build an APK to share with friends/testers:

```bash
npm run build:apk
```

Or use the script:
```bash
./scripts/build-apk.sh
```

See [BUILD-APK-GUIDE.md](./BUILD-APK-GUIDE.md) for detailed APK building instructions.

### Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete production deployment instructions.

**Quick deploy:**
```bash
npm run deploy
```

**Build commands:**
```bash
npm run build:prod      # Build both iOS and Android
npm run build:ios       # Build iOS only
npm run build:android   # Build Android only
npm run build:apk       # Build APK for sharing
```

**Submit commands:**
```bash
npm run submit:ios      # Submit to App Store
npm run submit:android  # Submit to Play Store
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or physical iPhone
- Xcode (for iOS development on Mac)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:
```
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 📱 Testing on iPhone

### Option 1: Using Expo Go App (Easiest)

1. **Install Expo Go** on your iPhone from the App Store:
   - Search for "Expo Go" and install it

2. **Start the development server**:
   ```bash
   npm start
   # or
   npm run ios
   ```

3. **Connect your iPhone**:
   - Make sure your iPhone and computer are on the **same Wi-Fi network**
   - Scan the QR code displayed in the terminal with:
     - **iOS**: Open Camera app and scan the QR code
     - It will automatically open in Expo Go

4. **Alternative connection methods**:
   - Press `s` in the terminal to switch to tunnel mode (works across networks)
   - Or manually enter the URL shown in the terminal into Expo Go

### Option 2: Using iOS Simulator (Mac only)

1. **Start iOS Simulator**:
   ```bash
   npm run ios
   ```
   This will automatically open the iOS Simulator and launch your app.

### Option 3: Development Build (For production-like testing)

1. **Create a development build**:
   ```bash
   npx expo run:ios
   ```

2. This will build and install the app directly on your iPhone (requires Apple Developer account)

## 🔌 Why Multiple Ports?

Expo uses multiple ports for different services:

- **Port 8081** (Metro Bundler): Serves your JavaScript bundle
- **Port 19000** (Expo DevTools): Development tools and debugging interface
- **Port 19001** (Tunnel): Used when connecting via tunnel mode (allows testing across different networks)

This is **normal and expected** behavior. Each port serves a specific purpose:
- Metro Bundler compiles and serves your React Native code
- DevTools provides debugging and development utilities
- Tunnel enables testing when devices aren't on the same network

You don't need to configure these manually - Expo handles it automatically.

## 🏗️ Project Structure

```
wannarun/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   ├── auth.tsx           # Authentication screen
│   ├── onboarding.tsx    # Onboarding flow
│   ├── profile-setup.tsx # User profile setup
│   └── goals-setup.tsx   # Running goals setup
├── components/            # Reusable components
├── context/              # React Context providers
│   └── AuthContext.tsx   # Authentication context
├── lib/                  # Utilities and configurations
│   └── supabase.ts       # Supabase client setup
├── constants/            # App constants
└── supabase/             # Database migrations
```

## 🛠️ Development

### Available Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Start and open iOS simulator
- `npm run android` - Start and open Android emulator
- `npm run web` - Start web version

### Code Quality

The project follows these best practices:
- ✅ TypeScript for type safety
- ✅ Expo Router for file-based routing
- ✅ Context API for state management
- ✅ Proper error handling
- ✅ Clean code structure
- ✅ No unused imports or functions

## 🔐 Authentication

The app supports:
- Google OAuth (requires Supabase configuration)
- Phone number authentication with OTP
- Demo mode (skip auth for testing)

## 📊 Features

- User onboarding flow
- Profile setup with BMI calculation
- Weekly running goals
- Location tracking
- Contact permissions
- User authentication

## 🗄️ Database

The app uses Supabase for:
- User authentication
- User profile storage
- Running data (future)

See `supabase/migrations/001_create_user_profiles.sql` for the database schema.

## 🐛 Troubleshooting

### Can't connect to iPhone?

1. Ensure both devices are on the same Wi-Fi network
2. Try tunnel mode: Press `s` in the Expo terminal
3. Check firewall settings
4. Restart Expo: `npm start -- --clear`

### Port already in use?

```bash
# Kill process on port 8081
lsof -ti:8081 | xargs kill -9

# Or use a different port
EXPO_PORT=8082 npm start
```

### Build errors?

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start --clear
```

## 📝 Environment Variables

Create a `.env` file in the root directory:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 🤝 Contributing

1. Follow the existing code style
2. Remove unused imports and functions
3. Add proper error handling
4. Test on both iOS and Android
5. Update documentation as needed

## 📄 License

Private project
