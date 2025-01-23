import {
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../type';
import { sync } from '../../utils/services/hc-services';
import useDashboard from './useDashboard';
import { useEffect } from 'react';

interface DashboardProps
    extends NativeStackScreenProps<RootStackParamList, 'Dashboard'> {}

export default function DashboardPage({ navigation }: DashboardProps) {
    const { lastSync, logout, nik, email } = useDashboard();

    useEffect(() => {
        navigation.setOptions({
            headerShown: true,
            title: 'Dashboard',
            headerTintColor: '#fff',
            headerStyle: {
                backgroundColor: '#64AE67',
            },
            statusBarStyle: Platform.OS === 'android' ? 'light' : undefined,
            statusBarTranslucent: true,
            statusBarBackgroundColor: '#00000040',
            headerTitleAlign: 'center',
            headerRight: () => (
                <View
                    style={{
                        flexDirection: 'row',
                        gap: 12,
                        alignItems: 'flex-end',
                    }}
                >
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Setting')}
                    >
                        <Ionicons name='settings' size={20} color='#fff' />
                    </TouchableOpacity>
                </View>
            ),
        });
    }, []);

    return (
        <ScrollView
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10 }}
        >
            <Text
                style={{
                    fontSize: 16,
                    fontFamily: 'Nunito700',
                    marginVertical: 10,
                }}
            >
                NIK: {nik}
            </Text>
            <Text style={{ fontSize: 16, marginVertical: 10 }}>
                Email: {email}
            </Text>
            <Text style={{ fontSize: 16, marginVertical: 10 }}>
                Last Sync: {lastSync}
            </Text>

            <TouchableOpacity
                onPress={async () => {
                    sync();
                }}
                style={{ marginTop: 16 }}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        height: 50,
                        paddingHorizontal: 16,
                        width: '100%',
                        backgroundColor: '#64AE67',
                        borderRadius: 6,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Text
                        style={{
                            fontSize: 16,
                            color: '#fff',
                            textAlign: 'center',
                        }}
                    >
                        Sync Now
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() =>
                    logout(() => {
                        navigation.popTo('Login');
                    })
                }
                style={{ marginTop: 16 }}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        height: 50,
                        paddingHorizontal: 16,
                        width: '100%',
                        backgroundColor: '#B33B3B',
                        borderRadius: 6,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Text
                        style={{
                            fontSize: 16,
                            color: '#fff',
                            textAlign: 'center',
                        }}
                    >
                        Logout
                    </Text>
                </View>
            </TouchableOpacity>
        </ScrollView>
    );
}
