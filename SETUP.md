# Smart Glasses App Setup Guide

This guide will walk you through setting up the Smart Glasses Integration App on your development machine and deploying it to your device.

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js** (>= 16.0.0) - [Download here](https://nodejs.org/)
- **React Native CLI** - Install via npm: `npm install -g react-native-cli`
- **Git** - For version control

### Platform-Specific Requirements

#### For Android Development
- **Android Studio** - [Download here](https://developer.android.com/studio)
- **Android SDK** (API level 21 or higher)
- **Java Development Kit (JDK)** (version 11 or 17)
- **Android device** or emulator with API level 21+

#### For iOS Development (macOS only)
- **Xcode** (latest version) - Available on Mac App Store
- **iOS device** or simulator (iOS 12.0+)
- **CocoaPods** - Install via: `sudo gem install cocoapods`

## Installation Steps

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd smart-glasses-app
```

### 2. Install Node Dependencies
```bash
npm install
```

### 3. Platform-Specific Setup

#### Android Setup
1. **Set up Android environment variables** (add to your shell profile):
   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/tools
   export PATH=$PATH:$ANDROID_HOME/tools/bin
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```

2. **Accept Android SDK licenses**:
   ```bash
   cd $ANDROID_HOME/tools/bin && yes | ./sdkmanager --licenses
   ```

3. **Connect Android device** or start emulator:
   - Enable USB Debugging on your device
   - Or start an Android Virtual Device (AVD) from Android Studio

#### iOS Setup (macOS only)
1. **Install iOS dependencies**:
   ```bash
   cd ios && pod install && cd ..
   ```

2. **Open Xcode** and configure:
   - Open `ios/SmartGlassesApp.xcworkspace`
   - Select your development team in signing settings
   - Connect iOS device or select simulator

## Running the App

### Development Mode

#### Android
```bash
# Start Metro bundler
npm start

# In a new terminal, run Android app
npm run android
```

#### iOS
```bash
# Start Metro bundler
npm start

# In a new terminal, run iOS app
npm run ios
```

### Alternative Commands
```bash
# Run Android with specific device
npx react-native run-android --deviceId <device-id>

# Run iOS on specific simulator
npx react-native run-ios --simulator="iPhone 14"

# Run on physical iOS device
npx react-native run-ios --device "Your Device Name"
```

## Device Setup

### Smart Glasses Preparation
1. **Enable Bluetooth** on your smart glasses
2. **Put glasses in pairing mode** (refer to your glasses manual)
3. **Ensure glasses are charged** and within range (typically 10 meters)

### Mobile Device Setup
1. **Enable Bluetooth** on your mobile device
2. **Grant app permissions** when prompted:
   - Bluetooth access
   - Location access (required for Bluetooth scanning)
   - Camera access (for photo/video features)
   - Storage access (for saving media)

## Troubleshooting

### Common Issues

#### Metro Bundler Issues
```bash
# Clear Metro cache
npx react-native start --reset-cache

# Clear npm cache
npm cache clean --force
```

#### Android Build Issues
```bash
# Clean Android build
cd android && ./gradlew clean && cd ..

# Reset packages
rm -rf node_modules && npm install
```

#### iOS Build Issues
```bash
# Clean iOS build
cd ios && xcodebuild clean && cd ..

# Reinstall pods
cd ios && pod deintegrate && pod install && cd ..
```

#### Bluetooth Connection Issues
1. **Check permissions**: Ensure all Bluetooth permissions are granted
2. **Reset Bluetooth**: Turn Bluetooth off and on again on both devices
3. **Clear Bluetooth cache**: On Android, go to Settings > Apps > Bluetooth > Storage > Clear Cache
4. **Restart app**: Force close and restart the Smart Glasses app
5. **Check compatibility**: Ensure your smart glasses support the required Bluetooth profiles

### Error Messages

#### "Metro is not running"
```bash
# Start Metro bundler
npm start
```

#### "Unable to resolve module"
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx react-native start --reset-cache
```

#### "Build failed" (Android)
```bash
# Check Android SDK installation
android list targets

# Ensure environment variables are set correctly
echo $ANDROID_HOME
```

#### "No devices found" (iOS)
```bash
# List available devices
xcrun simctl list devices

# Reset iOS simulator
xcrun simctl erase all
```

## Development Tips

### Hot Reloading
- **Enable hot reloading**: Shake device or press Cmd+D (iOS) / Cmd+M (Android)
- **Fast refresh**: Enabled by default in React Native 0.61+

### Debugging
- **Chrome DevTools**: Enable "Debug JS Remotely" from developer menu
- **Flipper**: Use Facebook's Flipper for advanced debugging
- **React Native Debugger**: Standalone debugging tool

### Code Formatting
```bash
# Format code
npm run lint

# Fix formatting issues
npm run lint -- --fix
```

## Production Build

### Android Release Build
```bash
# Generate signed APK
cd android
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/app-release.apk
```

### iOS Release Build
1. Open `ios/SmartGlassesApp.xcworkspace` in Xcode
2. Select "Product" > "Archive"
3. Follow App Store Connect guidelines for submission

## Environment Configuration

### Development Environment
Create a `.env` file in the root directory:
```
NODE_ENV=development
DEBUG_MODE=true
BLUETOOTH_TIMEOUT=30000
CONNECTION_RETRY_ATTEMPTS=3
```

### Production Environment
```
NODE_ENV=production
DEBUG_MODE=false
BLUETOOTH_TIMEOUT=20000
CONNECTION_RETRY_ATTEMPTS=5
```

## Testing

### Unit Tests
```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

### E2E Testing
```bash
# Install Detox (if using E2E testing)
npm install -g detox-cli

# Run E2E tests
detox test
```

## Support

If you encounter issues during setup:

1. **Check the troubleshooting section** above
2. **Review React Native documentation**: [https://reactnative.dev/docs/getting-started](https://reactnative.dev/docs/getting-started)
3. **Check smart glasses documentation** for Bluetooth pairing instructions
4. **Create an issue** in the repository with detailed error logs

## Next Steps

After successful setup:

1. **Test basic functionality** by connecting to your smart glasses
2. **Explore the app features** using the control panel
3. **Customize settings** according to your preferences
4. **Read the main README.md** for usage instructions

---

**Happy coding!** 🚀