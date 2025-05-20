import DashboardPage from './dashboard/DashboardPage';
import LoginPage from './login/LoginPage';
import { RootStackParamList } from '../../type';
import SettingPage from './setting/SettingPage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from './AuthContext';
import PrimaChatPage from './prima-chat/PrimaChatPage';
import LeaderboardPage from './leaderboard/LeaderboardPage';

export default function Route() {
    const { isLogin } = useAuth();

    const Stack = createNativeStackNavigator<RootStackParamList>();

    return (
        <Stack.Navigator
            initialRouteName={isLogin ?? false ? 'Dashboard' : 'Login'}
        >
            <Stack.Screen name='Login' component={LoginPage} />
            <Stack.Screen
                name='Dashboard'
                component={DashboardPage}
                options={{
                    headerShown: false,
                    statusBarTranslucent: true,
                    statusBarBackgroundColor: '#00000040',
                }}
            />
            <Stack.Screen
                name='PrimaChat'
                component={PrimaChatPage}
                options={{
                    headerShown: true,
                    title: 'Prima Chat',
                    headerTintColor: '#263238',
                    headerTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerBackTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerStyle: {
                        backgroundColor: '#E0EFE1',
                    },
                    statusBarTranslucent: true,
                    statusBarBackgroundColor: '#00000040',
                }}
            />
            <Stack.Screen
                name='Setting'
                component={SettingPage}
                options={{
                    headerShown: true,
                    title: 'Setting',
                    headerTintColor: '#263238',
                    headerTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerBackTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerStyle: {
                        backgroundColor: '#E0EFE1',
                    },
                    statusBarTranslucent: true,
                    statusBarBackgroundColor: '#00000040',
                }}
            />
            <Stack.Screen
                name='Leaderboard'
                component={LeaderboardPage}
                options={{
                    headerShown: true,
                    title: 'Leaderboard',
                    headerTintColor: '#263238',
                    headerTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerBackTitleStyle: {
                        fontFamily: 'Nunito500',
                    },
                    headerStyle: {
                        backgroundColor: '#E0EFE1',
                    },
                    statusBarTranslucent: true,
                    statusBarBackgroundColor: '#00000040',
                }}
            />
        </Stack.Navigator>
    );
}
