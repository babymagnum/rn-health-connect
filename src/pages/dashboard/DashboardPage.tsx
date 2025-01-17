import { Button, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import useDashboard from './useDashboard';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../type';
import { sync } from '../../utils/services/hc-services';

interface DashboardProps
    extends NativeStackScreenProps<RootStackParamList, 'Dashboard'> {}

export default function DashboardPage({ navigation }: DashboardProps) {
    const { lastSync, logout, nik, email } = useDashboard();

    return (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
            <Text style={{ fontSize: 16, marginVertical: 10 }}>NIK: {nik}</Text>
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
                <Text
                    style={{
                        fontSize: 16,
                        color: '#fff',
                        height: 50,
                        paddingHorizontal: 16,
                        textAlign: 'center',
                        textAlignVertical: 'center',
                        backgroundColor: '#64AE67',
                        borderRadius: 6,
                    }}
                >
                    Sync Now
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() =>
                    logout(() => {
                        navigation.popTo('Login');
                    })
                }
                style={{ marginTop: 16 }}
            >
                <Text
                    style={{
                        fontSize: 16,
                        color: '#fff',
                        height: 50,
                        paddingHorizontal: 16,
                        textAlign: 'center',
                        textAlignVertical: 'center',
                        backgroundColor: '#B33B3B',
                        borderRadius: 6,
                    }}
                >
                    Logout
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}
