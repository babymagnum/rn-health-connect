# Take Notes

1. When you are cloning the react native project, don't place the project in spaced folder like "React Native" the correct folder is "React-Native" so without space

## After you are installing the package that need native code, you need to run the following command

1. npx expo prebuild --platform [android/ios]
2. eas build --profile development-simulator --platform ios -> this is mandatory to make sure that the native code is built

## Generating Android & iOS Apps Icon, Splash Screen

1. visit this url <https://youtu.be/QSNkU7v0MPc?si=jGIRKGvhZKNzobNF>
2. <https://www.figma.com/design/Rn8gQkJMfcrRut1as1MV5p/Expo-App-Icon-%26-Splash-(Community)?node-id=0-1&p=f&t=OaJo3FWSOVmPCdvw-0>

## Build Android .apk or .aab

1. cd android/ && ./gradlew assembleRelease
2. cd android/ && ./gradlew bundleRelease

## Local App Compilation

1. npx expo run:android/ios --device "choose your device id via adb devices"
