import * as Notifications from 'expo-notifications';

import {
    ALREADY_SHOW_TRACKING_PERMISSION,
    ALREADY_SHOW_TRACKING_PERMISSION_IN_LOGIN,
    EMAIL_KEY,
    NAME_KEY,
    NIK_KEY,
    REFF_KEY,
    TASK_DELAY_KEY,
    TOKEN_KEY,
} from '../../utils/constant';
import AppleHealthKit, { HealthKitPermissions } from 'react-native-health';
import {
    Permission,
    getGrantedPermissions,
    initialize,
    requestPermission,
} from 'react-native-health-connect';
import {
    generateRandomNumbers,
    getUniqueDeviceId,
    showToast,
} from '../../utils/utils';
import { useEffect, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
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
import { getAxiosInstance } from '../../utils/networking/axios-logger';
import { getVersion } from 'react-native-device-info';
import { useAuth } from '../AuthContext';
import { useMutation } from '@tanstack/react-query';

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
    const [trackingPermissionsDialog, setTrackingPermissionsDialog] =
        useState(false);

    const [form, setForm] = useState<TLoginForm>();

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
                }${await getUniqueDeviceId()}`,
            };

            return (await axios.post<GetOtpResponse>('/auth/getotp', body))
                .data;
        },
        onSuccess: async (response) => {
            await AsyncStorage.setItem(TOKEN_KEY, response?.data?.token ?? '');
            await AsyncStorage.setItem(NAME_KEY, response?.data?.name ?? '');

            showToast({
                title: `OTP has been sent to ${response.data?.email ?? '-'}`,
                type: 'success',
                visibilityTime: 6000,
            });

            setIsNikValid(true);
        },
        onError: async (err) => {
            Toast.hide();

            showToast({
                title:
                    err instanceof AxiosError
                        ? err.response?.data?.message ??
                          'Gagal mendapatkan OTP!'
                        : err.message,
                type: 'error',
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
                }${await getUniqueDeviceId()}`,
            };

            const axios = await getAxiosInstance();

            return (await axios.post<CheckOtpResponse>('/auth/checkotp', _form))
                .data;
        },
        onSuccess: async (response) => {
            await AsyncStorage.setItem(NIK_KEY, response?.data?.nik ?? '');
            await AsyncStorage.setItem(EMAIL_KEY, response?.data?.email ?? '');
            await AsyncStorage.setItem(REFF_KEY, generateRandomNumbers(64));
            await AsyncStorage.setItem(TOKEN_KEY, response?.data?.token ?? '');
            await setIsLogin('true');

            await crashlytics().setUserId(response?.data?.email ?? '');
            await crashlytics().setAttributes({
                email: response?.data?.email ?? '',
                nik: response?.data?.nik ?? '',
            });

            const taskDelay = await AsyncStorage.getItem(TASK_DELAY_KEY);

            if (!taskDelay) {
                await AsyncStorage.setItem(TASK_DELAY_KEY, '60');
            }

            showToast({
                title: 'Logged in successfully',
                type: 'success',
            });

            navigation.replace('Dashboard');
        },
        onError: async (err) => {
            Toast.hide();

            showToast({
                title:
                    err instanceof AxiosError
                        ? err.response?.data?.message ?? ''
                        : err.message,
                type: 'error',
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
            showToast({
                title: 'NIK is empty!',
                type: 'error',
            });
            return;
        }

        if (getOtpMutate.isPending) return;

        showToast({
            title: 'Logging in...',
            type: 'info',
            autoHide: false,
        });

        getOtpMutate.mutate();
    }

    async function isHealthConnectInstalled(): Promise<boolean> {
        try {
            const isHealthConnectInstalled = await HCGateway.isAppInstalled(
                'com.google.android.apps.healthdata'
            );

            if (!isHealthConnectInstalled) {
                showToast({
                    title: 'HealthConnect app not installed!',
                    type: 'error',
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
            showToast({
                title: 'Permissions not granted',
                type: 'error',
                message: 'Please visit settings to grant all permissions.',
            });
        }

        return grantedPermissions.length >= permissionsArray.length;
    }

    const askForHealthConnectPermissionsIOS = () => {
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
            if (err) {
                console.log('Error getting permissions, err: ', err);
                return;
            }

            console.log('healthkit permissions granted');
        });
    };

    useEffect(() => {
        (async () => {
            // request notification
            const permissionStatus = await Notifications.getPermissionsAsync();

            if (!permissionStatus.granted) {
                const settings = await Notifications.requestPermissionsAsync();

                if (!settings.granted) {
                    showToast({
                        title: 'Please enable notifications in settings!',
                        type: 'error',
                    });
                }
            }

            console.log('Notification permission granted');

            if (Platform.OS === 'android') {
                askForHealthConnectPermissions();
                return;
            }

            // request app tracking permission
            const alreadyShownTrackingDialog =
                (await AsyncStorage.getItem(
                    ALREADY_SHOW_TRACKING_PERMISSION_IN_LOGIN
                )) ?? 'false';

            if (alreadyShownTrackingDialog === 'false') {
                await AsyncStorage.setItem(
                    ALREADY_SHOW_TRACKING_PERMISSION_IN_LOGIN,
                    'true'
                );
                setTrackingPermissionsDialog(true);
            }
        })();
    }, []);

    return {
        handleChange,
        getOtpMutate,
        handleLogin,
        isNikValid,
        checkOtpMutate,
        trackingPermissionsDialog,
        setTrackingPermissionsDialog,
        askForHealthConnectPermissionsIOS,
    } as const;
}
