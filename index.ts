import * as Notifications from 'expo-notifications';

import { AppRegistry, DeviceEventEmitter, Platform } from 'react-native';

import App from './src/App';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IS_LOGIN_KEY } from './src/utils/constant';
import { registerRootComponent } from 'expo';
import { sync } from './src/utils/services/hc-services';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});

const NotificationClickEvent = async (event: any) => {
    console.log('Notification Clicked:', event);
    // Perform any action here (e.g., navigate to a screen, trigger an API call)
};

if (Platform.OS === 'android') {
    AppRegistry.registerHeadlessTask(
        'HCGatewayTask',
        () => async (taskData: any) => {
            const isLogin = await AsyncStorage.getItem(IS_LOGIN_KEY);

            if (!isLogin) {
                return;
            }

            sync();
        }
    );

    DeviceEventEmitter.addListener('NotificationClickEvent', (event) => {
        console.log('Notification Clicked:', event);
        // Navigate to a specific screen if needed
    });
}

registerRootComponent(App);
