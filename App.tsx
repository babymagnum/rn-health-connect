import { PermissionsAndroid } from 'react-native';
// import { getStorage } from './utils/utils';
import { NavigationContainer } from '@react-navigation/native';
import Route from './route';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { AuthProvider } from './src/AuthContext';

PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

// Notifications.setNotificationChannel({
//     channelId: 'dev.shuchir.hcgateway',
//     name: 'Push Errors',
//     importance: 5,
//     description: 'Alerts for push errors',
//     groupId: 'push-errors',
//     groupName: 'Errors',
//     enableLights: true,
//     enableVibration: true,
//     showBadge: true,
//     vibrationPattern: [200, 1000, 500, 1000, 500],
// });

const queryClient = new QueryClient();

export default function App() {
    return (
        <NavigationContainer>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <Route />
                    <Toast />
                </AuthProvider>
            </QueryClientProvider>
        </NavigationContainer>
    );
}
