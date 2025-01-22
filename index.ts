import * as Notifications from 'expo-notifications';

import { AppRegistry, Platform } from 'react-native';

import App from './src/App';
import { IS_LOGIN_KEY } from './src/utils/constant';
import { getItemAsync } from 'expo-secure-store';
import { initialize } from 'react-native-health-connect';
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

if (Platform.OS === 'android') {
    AppRegistry.registerHeadlessTask(
        'HCGatewayTask',
        () => async (taskData: any) => {
            const isLogin = await getItemAsync(IS_LOGIN_KEY);

            if (!isLogin) {
                return;
            }

            await initialize();

            sync();
        }
    );
}

registerRootComponent(App);
