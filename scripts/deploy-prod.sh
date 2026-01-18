#!/bin/bash

# WannaRun Production Deployment Script
# This script helps automate the deployment process

set -e  # Exit on any error

echo "🚀 WannaRun Production Deployment"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo -e "${RED}❌ EAS CLI is not installed${NC}"
    echo "Installing EAS CLI..."
    npm install -g eas-cli
fi

# Check if logged in
echo -e "${YELLOW}📝 Checking EAS login status...${NC}"
if ! eas whoami &> /dev/null; then
    echo -e "${YELLOW}Please login to EAS:${NC}"
    eas login
fi

echo -e "${GREEN}✅ Logged in to EAS${NC}"
echo ""

# Check environment variables
echo -e "${YELLOW}🔐 Checking environment variables...${NC}"
if ! eas secret:list 2>/dev/null | grep -q "EXPO_PUBLIC_SUPABASE_URL"; then
    echo -e "${RED}❌ Supabase URL not set${NC}"
    echo "Please run: eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value \"your-url\""
    exit 1
fi

if ! eas secret:list 2>/dev/null | grep -q "EXPO_PUBLIC_SUPABASE_ANON_KEY"; then
    echo -e "${RED}❌ Supabase Anon Key not set${NC}"
    echo "Please run: eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value \"your-key\""
    exit 1
fi

echo -e "${GREEN}✅ Environment variables configured${NC}"
echo ""

# Ask which platform to build
echo "Which platform do you want to build for?"
echo "1) Both iOS and Android"
echo "2) iOS only"
echo "3) Android only"
echo "4) Cancel"
read -p "Enter your choice (1-4): " platform_choice

case $platform_choice in
    1)
        PLATFORM="all"
        echo -e "${GREEN}Building for both platforms${NC}"
        ;;
    2)
        PLATFORM="ios"
        echo -e "${GREEN}Building for iOS${NC}"
        ;;
    3)
        PLATFORM="android"
        echo -e "${GREEN}Building for Android${NC}"
        ;;
    4)
        echo "Deployment cancelled"
        exit 0
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""

# Ask if should auto-submit
read -p "Auto-submit to app stores after build? (y/n): " auto_submit

if [[ $auto_submit == "y" || $auto_submit == "Y" ]]; then
    AUTO_SUBMIT="--auto-submit"
    echo -e "${YELLOW}Will auto-submit to stores${NC}"
else
    AUTO_SUBMIT=""
    echo -e "${YELLOW}Will build only (no submission)${NC}"
fi

echo ""
echo -e "${YELLOW}📦 Starting production build...${NC}"
echo "This may take 10-20 minutes..."
echo ""

# Start the build
eas build --platform $PLATFORM --profile production $AUTO_SUBMIT

echo ""
echo -e "${GREEN}✅ Build initiated successfully!${NC}"
echo ""
echo "📊 Monitor your build at: https://expo.dev"
echo ""

if [[ -z $AUTO_SUBMIT ]]; then
    echo -e "${YELLOW}To submit after build completes:${NC}"
    if [[ $PLATFORM == "all" || $PLATFORM == "ios" ]]; then
        echo "  eas submit --platform ios --latest"
    fi
    if [[ $PLATFORM == "all" || $PLATFORM == "android" ]]; then
        echo "  eas submit --platform android --latest"
    fi
fi

echo ""
echo -e "${GREEN}🎉 Deployment process started!${NC}"
