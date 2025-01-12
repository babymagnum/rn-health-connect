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
import { OtpInput } from 'react-native-otp-entry';

interface LoginProps
    extends NativeStackScreenProps<RootStackParamList, 'Login'> {}

export default function LoginPage({ navigation }: LoginProps) {
    const { handleChange, handleLogin, isNikValid, handleOtp } =
        useLogin(navigation);

    useEffect(() => {
        navigation.setOptions({
            headerShown: true,
            title: 'Login',
            headerTintColor: '#fff',
            headerStyle: {
                backgroundColor: '#64AE67',
            },
            statusBarStyle: 'light',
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
            keyboardShouldPersistTaps='handled'
            contentContainerStyle={{
                padding: 16,
                gap: 12,
            }}
            style={{ flex: 1, backgroundColor: '#fff' }}
        >
            <TextInput
                style={styles.input}
                editable={true}
                placeholder='Email'
                keyboardType='email-address'
                onChangeText={(text) => handleChange('email', text)}
            />

            {isNikValid && (
                <OtpInput
                    numberOfDigits={4}
                    focusColor='#64AE67'
                    autoFocus={false}
                    hideStick={true}
                    placeholder='****'
                    // blurOnFilled={true}
                    disabled={false}
                    type='numeric'
                    secureTextEntry={false}
                    focusStickBlinkingDuration={500}
                    onFocus={() => console.log('Focused')}
                    // onBlur={() => console.log('Blurred')}
                    onTextChange={(text) => console.log(text)}
                    onFilled={(text) => handleOtp(text)}
                    textInputProps={{
                        accessibilityLabel: 'One-Time Password',
                    }}
                    theme={{
                        containerStyle: {
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            gap: 16,
                        },
                        pinCodeContainerStyle: {
                            // width: 60,
                            flex: 1,
                        },
                    }}
                />
            )}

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
                        backgroundColor: isNikValid ? '#808080' : '#64AE67',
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
