import {
    CommonActions,
    NavigationContainer,
    createNavigationContainerRef,
} from '@react-navigation/native';
import { Platform, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './pages/AuthContext';
import { LogBox } from 'react-native';
import { LeaderboardProps, RootStackParamList } from '../type';
import Route from './pages/Routes';
import Toast from 'react-native-toast-message';
import { firebase } from '@react-native-firebase/crashlytics';
import { useEffect, useRef } from 'react';
import { useFonts } from 'expo-font';
import analytics from '@react-native-firebase/analytics';

LogBox.ignoreLogs(['Require cycle:']);

const queryClient = new QueryClient();

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export const navigationRefDispatch = (name: keyof RootStackParamList) => {
    if (navigationRef.isReady()) {
        navigationRef.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: name }],
            })
        );
    }
};

const EmptyLeaderboardProps: LeaderboardProps = {
    eventName: '',
    startDate: '',
    endDate: '',
    top10: [],
    isInSameYear: false,
};

export const navigationRefNavigate = (
    name: keyof RootStackParamList,
    param: LeaderboardProps = EmptyLeaderboardProps
) => {
    if (navigationRef.isReady()) {
        if (
            name === 'Dashboard' ||
            name === 'PrimaChat' ||
            name === 'Setting' ||
            name === 'Login'
        ) {
            navigationRef.navigate(name);
        } else if (name === 'Leaderboard') {
            navigationRef.navigate(name, param);
        }
    }
};

interface AppProps {
    notification_clicked?: boolean;
}

export default function App({ notification_clicked }: AppProps) {
    const routeNameRef = useRef<string>();

    const [loaded, error] = useFonts({
        Nunito900: require('../assets/fonts/Nunito-Black.ttf'),
        Nunito800: require('../assets/fonts/Nunito-ExtraBold.ttf'),
        Nunito700: require('../assets/fonts/Nunito-Bold.ttf'),
        Nunito600: require('../assets/fonts/Nunito-SemiBold.ttf'),
        Nunito500: require('../assets/fonts/Nunito-Medium.ttf'),
        Nunito400: require('../assets/fonts/Nunito-Regular.ttf'),
        Nunito400Italic: require('../assets/fonts/Nunito-Regular-Italic.ttf'),
        Nunito300: require('../assets/fonts/Nunito-Light.ttf'),
        Nunito200: require('../assets/fonts/Nunito-ExtraLight.ttf'),
        Rubik800Italic: require('../assets/fonts/Rubik-ExtraBoldItalic.ttf'),
        Rubik800: require('../assets/fonts/Rubik-ExtraBold.ttf'),
        Rubik700: require('../assets/fonts/Rubik-Bold.ttf'),
        Rubik500: require('../assets/fonts/Rubik-Medium.ttf'),
        Rubik400: require('../assets/fonts/Rubik-Regular.ttf'),
    });

    useEffect(() => {
        if (notification_clicked) {
            console.log('App opened from notification click');
            // Navigate to the Notification screen
        }
    }, [notification_clicked]);

    useEffect(() => {
        async function initializeFirebase() {
            if (firebase.apps.length) {
                console.log('Firebase already initialized!');
            } else {
                await firebase.initializeApp(
                    {
                        projectId: 'fit-connect-125e1',
                        apiKey:
                            Platform.OS === 'android'
                                ? 'AIzaSyCDKObed2UKjatCiUmrHULCxj1lBB8HaUI'
                                : 'AIzaSyCaHlCj24DIE8ulzL_1jHLt8M3ggfirrec',
                        appId:
                            Platform.OS === 'ios'
                                ? '1:385778486996:ios:4c2b75fdf49faefe1eb541'
                                : '1:385778486996:android:d55c6130d2d9c74a1eb541',
                        messagingSenderId: '385778486996',
                        databaseURL: '',
                        storageBucket: 'fit-connect-125e1.firebasestorage.app',
                    },
                    {
                        name: 'FitConnect',
                        automaticDataCollectionEnabled: true,
                    }
                );
            }
        }

        initializeFirebase();
    }, []);

    if (!loaded) {
        return <View />;
    }

    return (
        <NavigationContainer
            ref={navigationRef}
            onReady={() => {
                if (navigationRef.current) {
                    routeNameRef.current =
                        navigationRef.current.getCurrentRoute()?.name;
                }
            }}
            onStateChange={async () => {
                const previousRouteName = routeNameRef.current;
                const currentRouteName =
                    navigationRef.current?.getCurrentRoute()?.name;

                if (previousRouteName !== currentRouteName) {
                    await analytics().logScreenView({
                        screen_name: currentRouteName,
                        screen_class: currentRouteName,
                    });
                }
                routeNameRef.current = currentRouteName;
            }}
        >
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <Route />
                    <Toast />
                </AuthProvider>
            </QueryClientProvider>
        </NavigationContainer>
    );
}
