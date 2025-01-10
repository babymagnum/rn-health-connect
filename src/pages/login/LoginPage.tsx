import React, { useEffect } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import useLogin from './useLogin';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../../type';

interface LoginProps
    extends NativeStackScreenProps<RootStackParamList, 'Login'> {}

export default function LoginPage({ navigation }: LoginProps) {
    const { handleChange, handleLogin } = useLogin(navigation);

    useEffect(() => {
        navigation.setOptions({
            headerShown: true,
            title: 'Login',
            headerTintColor: '#fff',
            headerStyle: {
                backgroundColor: '#64AE67',
            },
            statusBarStyle: 'light',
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
            keyboardShouldPersistTaps='handled'
            contentContainerStyle={{
                padding: 16,
                gap: 12,
            }}
            style={{ flex: 1, backgroundColor: '#fff' }}
        >
            <Text>
                If you don't have an account, one will be made for you when
                logging in.
            </Text>

            <TextInput
                style={styles.input}
                placeholder='Email'
                keyboardType='email-address'
                onChangeText={(text) => handleChange('email', text)}
            />
            <TextInput
                style={styles.input}
                placeholder='Password'
                secureTextEntry={true}
                onChangeText={(text) => handleChange('password', text)}
            />

            <TouchableOpacity onPress={() => handleLogin()}>
                <Text
                    style={{
                        color: '#fff',
                        textAlign: 'center',
                        textAlignVertical: 'center',
                        paddingHorizontal: 16,
                        fontWeight: '600',
                        fontSize: 16,
                        height: 50,
                        width: '100%',
                        backgroundColor: '#64AE67',
                        borderRadius: 6,
                    }}
                >
                    Login
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    input: {
        height: 50,
        borderWidth: 1,
        borderRadius: 6,
        fontSize: 16,
        paddingHorizontal: 16,
    },
});
