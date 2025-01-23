import * as Notifications from 'expo-notifications';

import {
    AppState,
    AppStateStatus,
    EmitterSubscription,
    NativeEventEmitter,
    NativeModules,
    Platform,
} from 'react-native';
import AppleHealthKit, { HealthInputOptions } from 'react-native-health';
import {
    EMAIL_KEY,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    NIK_KEY,
    REFF_KEY,
    TASK_DELAY_KEY,
    TOKEN_KEY,
} from '../../utils/constant';
import { deleteItemAsync, getItemAsync } from 'expo-secure-store';
import { useEffect, useRef, useState } from 'react';

import HCGateway from '../../utils/HCGateway';
import Toast from 'react-native-toast-message';
import { useAuth } from '../AuthContext';
import { useStorageState } from '../../utils/hooks/useStorageState';

export default function useDashboard() {
    const { setIsLogin } = useAuth();
    const [[_, lastSync], setLastSync] = useStorageState(LAST_SYNC_KEY);
    const [[__, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY); // in minutes
    const [[___, nik]] = useStorageState(NIK_KEY);
    const [[____, email]] = useStorageState(EMAIL_KEY);

    const { HealthKitManager } = NativeModules;
    const healthKitEmitter = new NativeEventEmitter(HealthKitManager);

    const [appState, setAppState] = useState<AppStateStatus>(
        AppState.currentState
    );

    const notificationListener = useRef<Notifications.Subscription>();

    async function logout(onSuccessLogout: () => void) {
        await deleteItemAsync(TOKEN_KEY);
        await deleteItemAsync(REFF_KEY);
        await setIsLogin(null);

        if (Platform.OS === 'android') {
            HCGateway.cancelPeriodicBackgroundWorker();
        }

        Toast.show({
            type: 'success',
            text1: 'Logged out successfully',
        });

        onSuccessLogout();
    }

    useEffect(() => {
        // Start observing
        async function startIosHealthObserving() {
            try {
                await HealthKitManager.startStepCountObserver();
            } catch (error) {
                console.error('Error starting observer:', error);
            }
        }

        // Stop observing
        async function stopIosHealthObserving() {
            try {
                await HealthKitManager.stopStepCountObserver();
                console.log('Stopped observing step count changes');
            } catch (error) {
                console.error('Error stopping observer:', error);
            }
        }

        async function fetchStepCount() {
            try {
                const steps = await HealthKitManager.fetchStepCount();
                console.log('Step count from native:', steps);
            } catch (error) {
                console.error('Error fetching step count:', error);
            }
        }

        async function initWorkManager() {
            const _taskDelay = await getItemAsync(TASK_DELAY_KEY);

            HCGateway.startPeriodicBackgroundWorker(Number(_taskDelay));
        }

        if (Platform.OS === 'android') {
            initWorkManager();
        }

        let emiterSubscription: EmitterSubscription;

        if (Platform.OS === 'ios') {
            // const options: HealthInputOptions = {
            //     startDate: new Date(
            //         new Date().setUTCHours(new Date().getUTCHours() - 1)
            //     ).toISOString(),
            //     date: new Date().toISOString(),
            // };

            // AppleHealthKit.getStepCount(options, (err, results) => {
            //     if (err) {
            //         console.log('Error getting the steps');
            //         return;
            //     }

            //     console.log('Steps: ', results.value);
            // });

            fetchStepCount();

            // native implementation
            emiterSubscription = healthKitEmitter.addListener(
                'StepCountUpdated',
                (event) => {
                    console.log('HealthKit Event Received:', event.message);

                    fetchStepCount();
                }
            );

            startIosHealthObserving();
        }

        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                if (notification.request.identifier === HCGATEWAY_IDENTIFIER) {
                    setLastSync(new Date().toLocaleString());

                    Toast.show({
                        type: 'success',
                        text1: 'Sync completed successfully',
                    });
                }
            });

        return () => {
            notificationListener.current &&
                Notifications.removeNotificationSubscription(
                    notificationListener.current
                );

            emiterSubscription && emiterSubscription.remove();
        };
    }, []);

    useEffect(() => {
        const handleAppStateChange = async (nextAppState: AppStateStatus) => {
            if (
                appState.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                // App has come to the foreground!
                const _lastSync = await getItemAsync(LAST_SYNC_KEY);

                if (_lastSync) setLastSync(_lastSync);
            }
            setAppState(nextAppState);
        };

        // Subscribe to AppState changes
        const subscription = AppState.addEventListener(
            'change',
            handleAppStateChange
        );

        return () => {
            // Clean up the subscription on unmount
            subscription.remove();
        };
    }, [appState]);

    return {
        taskDelay,
        setTaskDelay,
        lastSync,
        setLastSync,
        logout,
        nik,
        email,
    } as const;
}
