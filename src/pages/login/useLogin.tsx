import Toast from 'react-native-toast-message';
import { useEffect, useState } from 'react';
import { TLoginForm } from './types/LoginForm';
import { LoginResponse } from './types/LoginResponse';
import { initialize, requestPermission } from 'react-native-health-connect';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../AuthContext';
import { AxiosError } from 'axios';
import * as Location from 'expo-location';
import { RootStackParamList } from '../../../type';

export default function useLogin(
    navigation: NativeStackNavigationProp<
        RootStackParamList,
        'Login',
        undefined
    >
) {
    const { setToken, axiosInstance } = useAuth();
    const [isNikValid, setIsNikValid] = useState(false);

    const [form, setForm] = useState<TLoginForm>({
        password: 'admin',
    });

    const handleChange = (key: keyof TLoginForm, value: string) => {
        setForm({ ...form, [key]: value });
    };

    const loginMutate = useMutation({
        mutationKey: [],
        mutationFn: async () => {
            return (
                await axiosInstance.post<LoginResponse>('/users/login', form)
            ).data;
        },
        onSuccess: async (response) => {
            setIsNikValid(true);

            Toast.hide();
        },
        onError: async (err) => {
            Toast.hide();

            Toast.show({
                type: 'error',
                text1:
                    err instanceof AxiosError
                        ? err.response?.data?.message ?? ''
                        : err.message,
            });
        },
    });

    async function handleOtp(otp: string) {
        console.log(`OTP: ${otp}`);

        // await setToken(response?.data ?? '');
        await setToken(loginMutate.data?.data ?? '');

        Toast.show({
            type: 'success',
            text1: 'Logged in successfully',
        });

        navigation.replace('Dashboard');
    }

    function handleLogin() {
        if (isNikValid) return;

        if (!form.email || !form.password) {
            Toast.show({
                type: 'error',
                text1: 'Email or Password is empty!',
            });
            return;
        }

        if (loginMutate.isPending) return;

        Toast.show({
            type: 'info',
            text1: 'Logging in...',
            autoHide: false,
        });

        loginMutate.mutate();
    }

    useEffect(() => {
        const askForHealthConnectPermissions = async () => {
            await initialize();

            const grantedPermissions = await requestPermission([
                { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
                // { accessType: 'read', recordType: 'BasalBodyTemperature' },
                // { accessType: 'read', recordType: 'BloodGlucose' },
                // { accessType: 'read', recordType: 'BloodPressure' },
                // { accessType: 'read', recordType: 'BasalMetabolicRate' },
                // { accessType: 'read', recordType: 'BodyFat' },
                // { accessType: 'read', recordType: 'BodyTemperature' },
                // { accessType: 'read', recordType: 'BoneMass' },
                // { accessType: 'read', recordType: 'CyclingPedalingCadence' },
                // { accessType: 'read', recordType: 'CervicalMucus' },
                // { accessType: 'read', recordType: 'ExerciseSession' },
                // { accessType: 'read', recordType: 'Distance' },
                // { accessType: 'read', recordType: 'ElevationGained' },
                // { accessType: 'read', recordType: 'FloorsClimbed' },
                // { accessType: 'read', recordType: 'HeartRate' },
                // { accessType: 'read', recordType: 'Height' },
                // { accessType: 'read', recordType: 'Hydration' },
                // { accessType: 'read', recordType: 'LeanBodyMass' },
                // { accessType: 'read', recordType: 'MenstruationFlow' },
                // { accessType: 'read', recordType: 'MenstruationPeriod' },
                // { accessType: 'read', recordType: 'Nutrition' },
                // { accessType: 'read', recordType: 'OvulationTest' },
                // { accessType: 'read', recordType: 'OxygenSaturation' },
                // { accessType: 'read', recordType: 'Power' },
                // { accessType: 'read', recordType: 'RespiratoryRate' },
                // { accessType: 'read', recordType: 'RestingHeartRate' },
                // { accessType: 'read', recordType: 'SleepSession' },
                // { accessType: 'read', recordType: 'Speed' },
                { accessType: 'read', recordType: 'Steps' },
                // { accessType: 'read', recordType: 'StepsCadence' },
                // { accessType: 'read', recordType: 'TotalCaloriesBurned' },
                // { accessType: 'read', recordType: 'Vo2Max' },
                // { accessType: 'read', recordType: 'Weight' },
                // { accessType: 'read', recordType: 'WheelchairPushes' },
                { accessType: 'write', recordType: 'ActiveCaloriesBurned' },
                // { accessType: 'write', recordType: 'BasalBodyTemperature' },
                // { accessType: 'write', recordType: 'BloodGlucose' },
                // { accessType: 'write', recordType: 'BloodPressure' },
                // { accessType: 'write', recordType: 'BasalMetabolicRate' },
                // { accessType: 'write', recordType: 'BodyFat' },
                // { accessType: 'write', recordType: 'BodyTemperature' },
                // { accessType: 'write', recordType: 'BoneMass' },
                // { accessType: 'write', recordType: 'CyclingPedalingCadence' },
                // { accessType: 'write', recordType: 'CervicalMucus' },
                // { accessType: 'write', recordType: 'ExerciseSession' },
                // { accessType: 'write', recordType: 'Distance' },
                // { accessType: 'write', recordType: 'ElevationGained' },
                // { accessType: 'write', recordType: 'FloorsClimbed' },
                // { accessType: 'write', recordType: 'HeartRate' },
                // { accessType: 'write', recordType: 'Height' },
                // { accessType: 'write', recordType: 'Hydration' },
                // { accessType: 'write', recordType: 'LeanBodyMass' },
                // { accessType: 'write', recordType: 'MenstruationFlow' },
                // { accessType: 'write', recordType: 'MenstruationPeriod' },
                // { accessType: 'write', recordType: 'Nutrition' },
                // { accessType: 'write', recordType: 'OvulationTest' },
                // { accessType: 'write', recordType: 'OxygenSaturation' },
                // { accessType: 'write', recordType: 'Power' },
                // { accessType: 'write', recordType: 'RespiratoryRate' },
                // { accessType: 'write', recordType: 'RestingHeartRate' },
                // { accessType: 'write', recordType: 'SleepSession' },
                // { accessType: 'write', recordType: 'Speed' },
                { accessType: 'write', recordType: 'Steps' },
                // { accessType: 'write', recordType: 'StepsCadence' },
                // { accessType: 'write', recordType: 'TotalCaloriesBurned' },
                // { accessType: 'write', recordType: 'Vo2Max' },
                // { accessType: 'write', recordType: 'Weight' },
                // { accessType: 'write', recordType: 'WheelchairPushes' },
            ]);

            console.log(grantedPermissions);

            if (grantedPermissions.length < 2) {
                Toast.show({
                    type: 'error',
                    text1: 'Permissions not granted',
                    text2: 'Please visit settings to grant all permissions.',
                });
            }
        };

        const askForLocationPermissions = async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                Toast.show({
                    type: 'error',
                    text1: 'Location permissions not granted!',
                });
                return;
            }
        };

        async function askForPermission() {
            await askForHealthConnectPermissions();

            askForLocationPermissions();
        }

        askForPermission();
    }, []);

    return {
        handleChange,
        loginMutate,
        handleLogin,
        isNikValid,
        handleOtp,
    } as const;
}
