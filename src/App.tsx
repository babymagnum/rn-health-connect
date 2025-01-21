import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './pages/AuthContext';
import { NavigationContainer } from '@react-navigation/native';
import { PermissionsAndroid } from 'react-native';
import Route from './pages/Routes';
import Toast from 'react-native-toast-message';

PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

// Prevent the splash screen from auto-hiding before asset loading is complete.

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
