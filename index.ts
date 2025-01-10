import { registerRootComponent } from 'expo';
import App from './App';
import './gesture-handler';
import { AppRegistry } from 'react-native';
import { sync } from './utils/services/hc-services';
import { getItemAsync } from 'expo-secure-store';
import { LOGIN_KEY } from './utils/constant';
import * as Notifications from 'expo-notifications';
import { initialize } from 'react-native-health-connect';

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

AppRegistry.registerHeadlessTask(
    'HCGatewayTask',
    () => async (taskData: any) => {
        const login = await getItemAsync(LOGIN_KEY);

        if (!login) {
            return;
        }

        console.log('HCGatewayTask data received:', taskData);

        await initialize();

        sync();
    }
);

registerRootComponent(App);
