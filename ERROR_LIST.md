# Error List

1. Invariant Violation: TurboModuleRegistry.getEnforcing(...): 'RNCWebView' could not be found. Verify that a module by this name is registered in the native binary.
2. If you add another package that need native code, you need to run those point 1 on `How to fix` section

# How to fix

1. if you find this error, please follow the below steps:
    - clean pod file:
        - rm -rf ios/Pods ios/Podfile.lock
        - cd ios && pod install && cd ..
    - run the command:
        - eas build -p ios --profile development-simulator --local
    - build ios again with "npx expo run:ios"
