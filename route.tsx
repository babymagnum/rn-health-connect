import { RootStackParamList } from './type';
import LoginPage from './src/login/LoginPage';
import DashboardPage from './src/dashboard/DashboardPage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from './src/AuthContext';
import SettingPage from './src/setting/SettingPage';

export default function Route() {
    const { token } = useAuth();

    const Stack = createNativeStackNavigator<RootStackParamList>();

    return (
        <Stack.Navigator initialRouteName={token ? 'Dashboard' : 'Login'}>
            <Stack.Screen name='Login' component={LoginPage} />
            <Stack.Screen
                name='Dashboard'
                component={DashboardPage}
                options={{
                    headerShown: true,
                    title: 'Dashboard',
                    headerStyle: { backgroundColor: '#64AE67' },
                    headerTintColor: '#fff',
                    statusBarBackgroundColor: '#00000040',
                }}
            />
            <Stack.Screen
                name='Setting'
                component={SettingPage}
                options={{
                    headerShown: true,
                    title: 'Setting',
                    headerTintColor: '#fff',
                    headerStyle: {
                        backgroundColor: '#64AE67',
                    },
                    statusBarBackgroundColor: '#00000040',
                }}
            />
        </Stack.Navigator>
    );
}
