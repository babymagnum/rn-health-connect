import { PermissionsAndroid } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import Route from './pages/Routes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { AuthProvider } from './pages/AuthContext';

PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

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
