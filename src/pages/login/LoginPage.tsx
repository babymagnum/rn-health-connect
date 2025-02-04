import {
    Image,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import React, { useEffect } from 'react';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OtpInput } from 'react-native-otp-entry';
import { RootStackParamList } from '../../../type';
import Toast from 'react-native-toast-message';
import crashlytics from '@react-native-firebase/crashlytics';
import useLogin from './useLogin';

interface LoginProps
    extends NativeStackScreenProps<RootStackParamList, 'Login'> {}

export default function LoginPage({ navigation }: LoginProps) {
    const { handleChange, handleLogin, isNikValid, checkOtpMutate } =
        useLogin(navigation);

    useEffect(() => {
        navigation.setOptions({
            headerShown: true,
            title: 'Login',
            headerTintColor: '#263238',
            headerTitleStyle: {
                fontFamily: 'Nunito500',
            },
            headerStyle: {
                backgroundColor: '#E0EFE1',
            },
            // statusBarStyle: Platform.OS === 'android' ? 'light' : undefined,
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
                        <Image
                            source={require('../../../assets/icons/gear.png')}
                            style={{ width: 18, height: 18, marginTop: 8 }}
                        />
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
                flex: 1,
                flexDirection: 'column',
                backgroundColor: '#fff',
            }}
        >
            <TextInput
                style={styles.input}
                editable={!isNikValid}
                placeholder='NIK'
                onChangeText={(text) => handleChange('nik', text)}
            />

            {isNikValid && (
                <OtpInput
                    numberOfDigits={4}
                    focusColor='#64AE67'
                    autoFocus={false}
                    hideStick={true}
                    placeholder='****'
                    disabled={false}
                    type='numeric'
                    secureTextEntry={false}
                    focusStickBlinkingDuration={500}
                    onFocus={() => console.log('Focused')}
                    onTextChange={(text) => console.log(text)}
                    onFilled={(text) => checkOtpMutate.mutate(text)}
                    textInputProps={{
                        accessibilityLabel: 'One-Time Password',
                    }}
                    theme={{
                        containerStyle: {
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            gap: 16,
                        },
                        placeholderTextStyle: {
                            marginTop: Platform.OS === 'android' ? 4 : 8,
                            fontFamily: 'Nunito500',
                            fontSize: 28,
                        },
                        pinCodeTextStyle: {
                            fontFamily: 'Nunito500',
                            fontSize: 28,
                        },
                        pinCodeContainerStyle: {
                            flex: 1,
                        },
                    }}
                />
            )}

            <TouchableOpacity onPress={() => handleLogin()}>
                <View
                    style={{
                        flexDirection: 'row',
                        height: 50,
                        paddingHorizontal: 16,
                        width: '100%',
                        backgroundColor: isNikValid ? '#808080' : '#64AE67',
                        borderRadius: 6,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Text
                        style={{
                            color: '#fff',
                            fontWeight: '600',
                            fontSize: 16,
                            fontFamily: 'Nunito700',
                        }}
                    >
                        Login
                    </Text>
                </View>
            </TouchableOpacity>

            {__DEV__ && (
                <TouchableOpacity
                    onPress={() => {
                        crashlytics().crash();
                    }}
                >
                    <View style={{ borderRadius: 6, padding: 16 }}>
                        <Text
                            style={{
                                fontFamily: 'Nunito700',
                                textAlign: 'center',
                                fontSize: 16,
                            }}
                        >
                            Test Crash
                        </Text>
                    </View>
                </TouchableOpacity>
            )}

            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                }}
            >
                <TouchableOpacity
                    onPress={async () => {
                        const url = 'https://app.cpp.co.id/privacy-policy.html';

                        const supported = await Linking.canOpenURL(url);

                        if (supported) {
                            await Linking.openURL(url);
                        } else {
                            Toast.show({
                                type: 'error',
                                text1: `Unable to open the URL: ${url}`,
                            });
                        }
                    }}
                >
                    <Text
                        style={{
                            color: '#263238',
                            fontWeight: '600',
                            fontSize: 16,
                            fontFamily: 'Nunito700',
                        }}
                    >
                        Privacy Policy
                    </Text>
                </TouchableOpacity>
            </View>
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
        paddingBottom: 6,
        fontFamily: 'Nunito500',
    },
});
