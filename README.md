# Take Notes

1. When you are cloning the react native project, don't place the project in spaced folder like "React Native" the correct folder is "React-Native" so without space
2. When you are testing the app in real device via usb cable, it is better to use usb tethering to make sure that your pc is using same connection as your phone, if you are not using usb tethering, you will likely get error "Failed to connect to /192.168.0.141 (port 8081) from /192.168.1.4 (port 37668) after 10000ms".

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
