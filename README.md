# Take Notes

1. When you are cloning the react native project, don't place the project in spaced folder like "React Native" the correct folder is "React-Native" so without space
2. When you are testing the app in real device via usb cable, it is better to use usb tethering to make sure that your pc is using same connection as your phone, if you are not using usb tethering, you will likely get error "Failed to connect to /192.168.0.141 (port 8081) from /192.168.1.4 (port 37668) after 10000ms".
3. If you want to build and deploy the ios app to appstore connect using expo app service, please create eas account first <https://expo.dev/eas> its free to use

## After you are installing the package that need native code, you need to run the following command

1. npx expo prebuild --platform [android/ios]
2. eas build --profile development-simulator --platform ios -> this is mandatory to make sure that the native code is built

## Generating Android & iOS Apps Icon, Splash Screen

1. visit this url <https://youtu.be/QSNkU7v0MPc?si=jGIRKGvhZKNzobNF>
2. <https://www.figma.com/design/Rn8gQkJMfcrRut1as1MV5p/Expo-App-Icon-%26-Splash-(Community)?node-id=0-1&p=f&t=OaJo3FWSOVmPCdvw-0>

## Build Android .apk or .aab

1. naikan versi android di app/build.gradle dan app.json (version code)
2. lakukan command `npx expo prebuild --platform android`
3. pastikan di file AndroidManifest.xml tidak ada permission `com.google.android.gms.permission.AD_ID` permission ini akan tampil di AndroidManifest.xml ketika kita melakukan `npx expo prebuild --platform android` karena kita menggunakan `expo-tracking-transparency` sedangkan package ini hanya digunakan untuk ios saja
4. cd android/ && ./gradlew assembleRelease
5. cd android/ && ./gradlew bundleRelease

## Build iOS & deploy to appstore connect

1. follow along this guide <https://docs.expo.dev/build/setup/>
2. everytime you want to build dont forget to run "eas build:configure --platform ios" to update eas configuration to match with app.json
3. run this command to build to eas `eas build --platform ios`
4. after success build via eas, its time to submit the build to appstore connect
5. you can use this command to submit the build `eas submit -p ios`
6. if you are asking about .p12 file, first you need to download ios_distribution.cer from apple developer portal, then double click on it to install to keychain access
7. after that open keychain access, open tab login on left menu, open tab certificates, then searching for "iPhone Distribution: Firstname Lastname (XXXXXXXXXX)"
8. then right click on the certificate, select Export, then select Personal Information Exchange (.p12) file, then save it to your desktop
9. if you are asking for mobile provisioning file, select expo to handle it, it will use current mobile provision in the project

## Local App Compilation

1. npx expo run:android/ios --device "choose your device id via adb devices"

## Manually uploading dSYM files for crash reporting in firebase crashlytics (iOS only)

1. run this command in terminal:
   mdfind -name .dSYM | while read -r line; do dwarfdump -u "$line"; done

2. you will likely get list of this:
   UUID: 9BF2DB44-FCCD-3EF8-9958-3A3288C1B59F (arm64) /Users/arief/Library/Developer/Xcode/DerivedDataFitConnect-cjrkxfcsqfzsefbnpuquadchrsoz/Build/Products/Release-iphonesimulator/FitConnect.app.dSYM/ContentsResources/DWARF/FitConnect

UUID: 270CF443-25DD-36CD-8403-355EAEE2D154 (x86_64) /Users/arief/Library/Developer/Xcode/DerivedData/FitConnect-cjrkxfcsqfzsefbnpuquadchrsoz/Build/Products/Debug-iphonesimulator/FitConnect.app.dSYM/Contents/Resources/DWARF/FitConnect.debug.dylib

3. you can then choose which one you want to upload to firebase crashlytics, typically we will upload for the Release-iphonesimulator

4. after that you can run this command in terminal to upload the file:

/your_project_path/ios/Pods/FirebaseCrashlytics/upload-symbols
-gsp /your_project_path/GoogleService-Info.plist -p ios /dsym_file_path(find file with .dSYM)

full command example:

/Users/arief/Documents/Project/React-Native/HealthConnect-Android/ios/Pods/FirebaseCrashlytics/upload-symbols -gsp /Users/arief/Documents/Project/React-Native/HealthConnect-Android/ios/FitConnect/GoogleService-Info.plist -p ios /Users/arief/Library/Developer/Xcode/DerivedData/FitConnect-cjrkxfcsqfzsefbnpuquadchrsoz/Build/Products/Release-iphonesimulator/FitConnect.app.dSYM

5. if process is successful, you will likely get this:

Successfully submitted symbols for architecture arm64 with UUID 9bf2db44fccd3ef899583a3288c1b59f in dSYM: /dsym_file_path

## Get dSYMs file from expo.dev

1. please look at the eas.json file at production, if the buildArtifactPaths is not exist, please copy and paste below code

"production": {
"ios": {
"buildArtifactPaths": [
"ios/build/*"
]
}
}

2. after build process is successful, open the expo.dev and and go to the build section, and choose your latest build

3. in "Build artifact" section, you will see "Download Artifacts" button, you can click on it to download the artifacts

4. after downloading, open the artifact .tar.gz to find the dSYMs file

5. use previous command to upload the dSYM file to firebase crashlytics

## Get dSYMs file from appstore connect

1. Download the dSYMs File from Appstore

-   go to <https://appstoreconnect.apple.com/>
-   Click on My Apps
-   From the left sidebar choose the app version you would like to get its dSYM
-   Scroll down to the Build section then click on the build version
-   then Build Metadata
-   On the new page, look for "Includes Symbols"
-   Click on Download dSYM
-   If not found please use the below method

2. Download the dSYMs File from Xcode (Skip, if the previous step is done)

-   Open Xcode
-   On the top bar choose Window then Organizer
-   Tap on "Download Debug Symbols" button
-   Right click on the wanted archive then Show in finder
-   On the new opened window, Right click on the archive file then Show package content
-   You should locate the dSYMs folder there with one or many dSYMs files.
-   Copy the wanted dSYM file to desktop

3. use previous command to upload the dSYM file to firebase crashlytics
