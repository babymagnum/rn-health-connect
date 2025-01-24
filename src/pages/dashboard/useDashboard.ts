import * as Notifications from 'expo-notifications';

import { AppState, AppStateStatus, Platform } from 'react-native';
import AppleHealthKit, { HealthUnit } from 'react-native-health';
import {
    EMAIL_KEY,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    NAME_KEY,
    NIK_KEY,
    STEPS_LAST_SYNC_KEY,
    TASK_DELAY_KEY,
} from '../../utils/constant';
import { delay, getSecReffKey } from '../../utils/utils';
import { deleteItemAsync, getItemAsync } from 'expo-secure-store';
import { useEffect, useRef, useState } from 'react';

import HCGateway from '../../utils/HCGateway';
import { TEventResponse } from './types/TEventResponse';
import Toast from 'react-native-toast-message';
import { getAxiosInstance } from '../../utils/networking/axios-logger';
import { useQuery } from '@tanstack/react-query';
import { useStorageState } from '../../utils/hooks/useStorageState';

export default function useDashboard() {
    const [[_, lastSync], setLastSync] = useStorageState(LAST_SYNC_KEY);
    const [[__, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY);
    const [[___, nik]] = useStorageState(NIK_KEY);
    const [[____, email]] = useStorageState(EMAIL_KEY);
    const [[_____, name]] = useStorageState(NAME_KEY);

    // const { HealthKitManager } = NativeModules;
    // const healthKitEmitter = new NativeEventEmitter(HealthKitManager);

    const [appState, setAppState] = useState<AppStateStatus>(
        AppState.currentState
    );

    const notificationListener = useRef<Notifications.Subscription>();

    const eventQuery = useQuery({
        queryKey: ['event'],
        queryFn: async () => {
            const { reffkey, unsignedSecKey } = await getSecReffKey();
            const axios = await getAxiosInstance();

            return (
                await axios.post<TEventResponse>('/getcurrentevent', {
                    withRank: true,
                    seckey: unsignedSecKey,
                    reffkey: reffkey,
                    withinfo: true,
                })
            ).data;
        },
    });

    useEffect(() => {
        async function initWorkManager() {
            const _taskDelay = await getItemAsync(TASK_DELAY_KEY);

            HCGateway.startPeriodicBackgroundWorker(Number(_taskDelay));
        }

        if (Platform.OS === 'android') {
            initWorkManager();
        }

        if (Platform.OS === 'ios') {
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
        nik,
        email,
        eventQuery,
        name,
    } as const;
}
