import { RootStackParamList } from '../../type';
import { useAuth } from './AuthContext';
import DashboardPage from './dashboard/DashboardPage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginPage from './login/LoginPage';
import SettingPage from './setting/SettingPage';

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
                    headerShown: true,
                    title: 'Dashboard',
                    headerStyle: { backgroundColor: '#64AE67' },
                    headerTintColor: '#fff',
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
                    headerTintColor: '#fff',
                    headerStyle: {
                        backgroundColor: '#64AE67',
                    },
                    statusBarTranslucent: true,
                    statusBarBackgroundColor: '#00000040',
                }}
            />
        </Stack.Navigator>
    );
}
