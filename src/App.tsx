import { PermissionsAndroid, Platform, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './pages/AuthContext';
import { NavigationContainer } from '@react-navigation/native';
import Route from './pages/Routes';
import Toast from 'react-native-toast-message';
import { useFonts } from 'expo-font';

if (Platform.OS === 'android') {
    PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
}

const queryClient = new QueryClient();

export default function App() {
    const [loaded, error] = useFonts({
        Nunito900: require('../assets/fonts/Nunito-Black.ttf'),
        Nunito800: require('../assets/fonts/Nunito-ExtraBold.ttf'),
        Nunito700: require('../assets/fonts/Nunito-Bold.ttf'),
        Nunito600: require('../assets/fonts/Nunito-SemiBold.ttf'),
        Nunito500: require('../assets/fonts/Nunito-Medium.ttf'),
        Nunito400: require('../assets/fonts/Nunito-Regular.ttf'),
        Nunito300: require('../assets/fonts/Nunito-Light.ttf'),
        Nunito200: require('../assets/fonts/Nunito-ExtraLight.ttf'),
    });

    if (error) {
        console.log(error);
    }

    if (!loaded) {
        return <View />;
    }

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
