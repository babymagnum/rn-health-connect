import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import {
    ALLOW_STEP_IOS,
    ALREADY_SHOW_TRACKING_PERMISSION,
    ALREADY_SHOW_TRACKING_PERMISSION_IN_LOGIN,
    EMAIL_KEY,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    NAME_KEY,
    NIK_KEY,
    TASK_DELAY_KEY,
} from '../../utils/constant';
import { AppState, AppStateStatus, Platform } from 'react-native';
import {
    BACKGROUND_FETCH_TASK,
    registerBackgroundFetchAsync,
} from './ios-background-fetch-utils';
import { getSecReffKey, getUniqueDeviceId } from '../../utils/utils';
import { useEffect, useRef, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import HCGateway from '../../utils/HCGateway';
import { TEventResponse } from './types/TEventResponse';
import Toast from 'react-native-toast-message';
import { getAxiosInstance } from '../../utils/networking/axios-logger';
import { getTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { getVersion } from 'react-native-device-info';
import { syncIos } from '../../utils/services/ios-hc-services';
import { useQuery } from '@tanstack/react-query';
import { useStorageState } from '../../utils/hooks/useStorageState';

export default function useDashboard() {
    const [trackingPermissionsDialog, setTrackingPermissionsDialog] =
        useState<boolean>(false);
    const [[_, lastSync], setLastSync] = useStorageState(LAST_SYNC_KEY);
    const [[__, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY);
    const [[___, nik]] = useStorageState(NIK_KEY);
    const [[____, email]] = useStorageState(EMAIL_KEY);
    const [[_____, name]] = useStorageState(NAME_KEY);
    const [[______, allowStepIos], setAllowStepIos] =
        useStorageState(ALLOW_STEP_IOS);

    const checkStatusAsync = async () => {
        const isRegistered = await TaskManager.isTaskRegisteredAsync(
            BACKGROUND_FETCH_TASK
        );

        if (!isRegistered) {
            await registerBackgroundFetchAsync();
        }
    };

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
                    version: getVersion(),
                    deviceid: `${
                        Platform.OS === 'android' ? 'A' : 'I'
                    }${await getUniqueDeviceId()}`,
                })
            ).data;
        },
    });

    function toggleAllowStepIos() {
        if ((allowStepIos ?? 'false') === 'true') {
            setAllowStepIos('false');
        } else {
            setAllowStepIos('true');
        }
    }

    useEffect(() => {
        async function initWorkManager() {
            const _taskDelay = await AsyncStorage.getItem(TASK_DELAY_KEY);

            HCGateway.startPeriodicBackgroundWorker(Number(_taskDelay));
        }

        if (Platform.OS === 'android') {
            initWorkManager();
        }

        if (Platform.OS === 'ios') {
            (async () => {
                await AsyncStorage.setItem(
                    ALREADY_SHOW_TRACKING_PERMISSION,
                    'false'
                );
                const status = await getTrackingPermissionsAsync();

                if (status.status !== 'granted') {
                    await setAllowStepIos('false');
                }

                checkStatusAsync();

                syncIos();
            })();
        }

        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                if (notification.request.identifier === HCGATEWAY_IDENTIFIER) {
                    setLastSync(new Date().toLocaleString());

                    Toast.show({
                        type: 'success',
                        text1: 'Sync completed successfully',
                        topOffset: Constants.statusBarHeight + 16,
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
                const _lastSync = await AsyncStorage.getItem(LAST_SYNC_KEY);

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
        allowStepIos,
        toggleAllowStepIos,
        trackingPermissionsDialog,
        setTrackingPermissionsDialog,
    } as const;
}
