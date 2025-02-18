import * as Notifications from 'expo-notifications';

import AppleHealthKit, {
    HealthInputOptions,
    HealthKitPermissions,
} from 'react-native-health';
import {
    EMAIL_KEY,
    NAME_KEY,
    NIK_KEY,
    REFF_KEY,
    TASK_DELAY_KEY,
    TOKEN_KEY,
} from '../../utils/constant';
import {
    Permission,
    getGrantedPermissions,
    initialize,
    requestPermission,
} from 'react-native-health-connect';
import { getItemAsync, setItemAsync } from 'expo-secure-store';
import { getUniqueId, getVersion } from 'react-native-device-info';
import { useEffect, useState } from 'react';

import { AxiosError } from 'axios';
import { CheckOtpResponse } from './types/CheckOtpResponse';
import Constants from 'expo-constants';
import { GetOtpResponse } from './types/GetOtpResponse';
import HCGateway from '../../utils/HCGateway';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Platform } from 'react-native';
import { RootStackParamList } from '../../../type';
import { TLoginForm } from './types/LoginForm';
import Toast from 'react-native-toast-message';
import crashlytics from '@react-native-firebase/crashlytics';
import { generateRandomNumbers } from '../../utils/utils';
import { getAxiosInstance } from '../../utils/networking/axios-logger';
import { useAuth } from '../AuthContext';
import { useMutation } from '@tanstack/react-query';
import { useTrackingPermissions } from 'expo-tracking-transparency';

export default function useLogin(
    navigation: NativeStackNavigationProp<
        RootStackParamList,
        'Login',
        undefined
    >
) {
    const { Permissions } = AppleHealthKit.Constants;
    const { setIsLogin } = useAuth();
    const [isNikValid, setIsNikValid] = useState(false);

    const [form, setForm] = useState<TLoginForm>();

    const [_, requestTrackingPermission] = useTrackingPermissions();

    const handleChange = (key: keyof TLoginForm, value: string) => {
        setForm({ ...form, [key]: value });
    };

    const getOtpMutate = useMutation({
        mutationKey: [],
        mutationFn: async () => {
            const axios = await getAxiosInstance();

            const body = {
                ...form,
                version: getVersion(),
                deviceid: `${
                    Platform.OS === 'android' ? 'A' : 'I'
                }${await getUniqueId()}`,
            };

            return (await axios.post<GetOtpResponse>('/auth/getotp', body))
                .data;
        },
        onSuccess: async (response) => {
            await setItemAsync(TOKEN_KEY, response?.data?.token ?? '');
            await setItemAsync(NAME_KEY, response?.data?.name ?? '');

            Toast.show({
                type: 'success',
                text1: `OTP has been sent to ${response.data?.email ?? '-'}`,
                visibilityTime: 6000,
                topOffset: Constants.statusBarHeight + 16,
            });

            setIsNikValid(true);
        },
        onError: async (err) => {
            Toast.hide();

            Toast.show({
                type: 'error',
                text1:
                    err instanceof AxiosError
                        ? err.response?.data?.message ??
                          'Gagal mendapatkan OTP!'
                        : err.message,
                topOffset: Constants.statusBarHeight + 16,
            });
        },
    });

    const checkOtpMutate = useMutation({
        mutationKey: [],
        mutationFn: async (otp: string) => {
            const _form = {
                nik: form?.nik,
                otp: otp,
                version: getVersion(),
                deviceid: `${
                    Platform.OS === 'android' ? 'A' : 'I'
                }${await getUniqueId()}`,
            };

            const axios = await getAxiosInstance();

            return (await axios.post<CheckOtpResponse>('/auth/checkotp', _form))
                .data;
        },
        onSuccess: async (response) => {
            await setItemAsync(NIK_KEY, response?.data?.nik ?? '');
            await setItemAsync(EMAIL_KEY, response?.data?.email ?? '');
            await setItemAsync(REFF_KEY, generateRandomNumbers(64));
            await setItemAsync(TOKEN_KEY, response?.data?.token ?? '');
            await setIsLogin('true');

            await crashlytics().setUserId(response?.data?.email ?? '');
            await crashlytics().setAttributes({
                email: response?.data?.email ?? '',
                nik: response?.data?.nik ?? '',
            });

            const taskDelay = await getItemAsync(TASK_DELAY_KEY);

            if (!taskDelay) {
                await setItemAsync(TASK_DELAY_KEY, '60');
            }

            Toast.show({
                type: 'success',
                text1: 'Logged in successfully',
                topOffset: Constants.statusBarHeight + 16,
            });

            navigation.replace('Dashboard');
        },
        onError: async (err) => {
            Toast.hide();

            Toast.show({
                type: 'error',
                text1:
                    err instanceof AxiosError
                        ? err.response?.data?.message ?? ''
                        : err.message,
                topOffset: Constants.statusBarHeight + 16,
            });
        },
    });

    async function handleLogin() {
        if (
            Platform.OS === 'android' &&
            !(await askForHealthConnectPermissions())
        ) {
            return;
        }

        if (isNikValid) return;

        if (!form?.nik) {
            Toast.show({
                type: 'error',
                text1: 'NIK is empty!',
                topOffset: Constants.statusBarHeight + 16,
            });
            return;
        }

        if (getOtpMutate.isPending) return;

        Toast.show({
            type: 'info',
            text1: 'Logging in...',
            autoHide: false,
            topOffset: Constants.statusBarHeight + 16,
        });

        getOtpMutate.mutate();
    }

    async function isHealthConnectInstalled(): Promise<boolean> {
        try {
            const isHealthConnectInstalled = await HCGateway.isAppInstalled(
                'com.google.android.apps.healthdata'
            );

            if (!isHealthConnectInstalled) {
                Toast.show({
                    type: 'error',
                    text1: 'HealthConnect app not installed!',
                    topOffset: Constants.statusBarHeight + 16,
                });
            }

            return isHealthConnectInstalled;
        } catch (error) {
            return false;
        }
    }

    async function askForHealthConnectPermissions(): Promise<boolean> {
        if (!(await isHealthConnectInstalled())) {
            return false;
        }

        const isInitialize = await initialize();

        if (!isInitialize) return false;

        const permissionsArray: Permission[] = [
            { accessType: 'read', recordType: 'Distance' },
            { accessType: 'read', recordType: 'Speed' },
            { accessType: 'read', recordType: 'Steps' },
        ];

        console.log(`permissionsArray: ${permissionsArray.length}`);

        await requestPermission(permissionsArray);

        const grantedPermissions = await getGrantedPermissions();

        console.log(`grantedPermissions: ${grantedPermissions.length}`);

        if (grantedPermissions.length < permissionsArray.length) {
            Toast.show({
                type: 'error',
                text1: 'Permissions not granted',
                text2: 'Please visit settings to grant all permissions.',
                topOffset: Constants.statusBarHeight + 16,
            });
        }

        return grantedPermissions.length >= permissionsArray.length;
    }

    const askForHealthConnectPermissionsIOS = (
        onPermissionShown: () => void
    ) => {
        const permissions = {
            permissions: {
                read: [
                    Permissions.DistanceWalkingRunning,
                    Permissions.RunningSpeed,
                    Permissions.Steps,
                    Permissions.StepCount,
                ],
                write: [],
            },
        } as HealthKitPermissions;

        AppleHealthKit.initHealthKit(permissions, (err, value) => {
            onPermissionShown();

            if (err) {
                console.log('Error getting permissions, err: ', err);
                return;
            }

            console.log('healthkit permissions granted');
        });
    };

    async function askIosTrackingPermission() {
        if (Platform.OS !== 'ios') {
            return;
        }

        const data = await requestTrackingPermission();

        data.status === 'granted' &&
            console.log('iosTrackingPermission granted');

        if (data.status !== 'granted') {
            Toast.show({
                type: 'error',
<<<<<<< HEAD
                text1: 'Please enable tracking in order to use this app!',
                topOffset: Constants.statusBarHeight + 16,
=======
                text1: 'Tracking Permission Required',
                text2: 'Tracking permission not granted, please allow the permission in settings.',
>>>>>>> 5b7a81bad0bcd3f6c97ff8efa8d5a81d1a7fc469
            });
        }
    }

    useEffect(() => {
        async function allowsNotificationsAsync() {
            const permissionStatus = await Notifications.getPermissionsAsync();

            if (permissionStatus.granted) {
                console.log('Notification permission granted');
                return;
            }

            const settings = await Notifications.requestPermissionsAsync();

            if (!settings.granted) {
                Toast.show({
                    type: 'error',
                    text1: 'Please enable notifications in settings!',
                    topOffset: Constants.statusBarHeight + 16,
                });
            }
        }

        (async () => {
            await allowsNotificationsAsync();

            if (Platform.OS === 'android') {
                askForHealthConnectPermissions();
            }

            if (Platform.OS === 'ios') {
                askForHealthConnectPermissionsIOS(() => {
                    askIosTrackingPermission();
                });
            }
        })();
    }, []);

    return {
        handleChange,
        getOtpMutate,
        handleLogin,
        isNikValid,
        checkOtpMutate,
    } as const;
}
