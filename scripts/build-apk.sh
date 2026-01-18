#!/bin/bash

# WannaRun APK Build Script
# Quick script to build and download APK for sharing

set -e

echo "📦 Building APK for WannaRun"
echo "=============================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI is not installed"
    echo "Installing EAS CLI..."
    npm install -g eas-cli
fi

# Check login
echo -e "${YELLOW}Checking EAS login...${NC}"
if ! eas whoami &> /dev/null; then
    echo "Please login to EAS:"
    eas login
fi

echo -e "${GREEN}✅ Logged in${NC}"
echo ""

# Ask which type of build
echo "Which APK do you want to build?"
echo "1) Preview APK (faster, for testing)"
echo "2) Production APK (fully optimized)"
read -p "Enter your choice (1-2): " build_type

case $build_type in
    1)
        PROFILE="preview"
        echo -e "${GREEN}Building preview APK${NC}"
        ;;
    2)
        PROFILE="production"
        echo -e "${GREEN}Building production APK${NC}"
        ;;
    *)
        echo "Invalid choice, defaulting to preview"
        PROFILE="preview"
        ;;
esac

echo ""
echo -e "${YELLOW}🔨 Starting build...${NC}"
echo "This will take 5-15 minutes"
echo ""

# Start build
eas build --platform android --profile $PROFILE

echo ""
echo -e "${GREEN}✅ Build complete!${NC}"
echo ""
echo "📥 To download your APK:"
echo "1. Check the link above"
echo "2. Or visit: https://expo.dev"
echo "3. Go to your project → Builds"
echo "4. Click Download"
echo ""
echo -e "${YELLOW}📤 To share with others:${NC}"
echo "• Send the download link directly"
echo "• Share the QR code from EAS dashboard"
echo "• Upload to Google Drive/Dropbox"
echo ""
echo -e "${GREEN}🎉 Done!${NC}"
