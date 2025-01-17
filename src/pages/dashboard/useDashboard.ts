import { useEffect, useRef, useState } from 'react';
import { requestNotifications } from 'react-native-permissions';
import {
    EMAIL_KEY,
    EMPTY_HCGATEWAY_IDENTIFIER,
    ERROR_HCGATEWAY_IDENTIFIER,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    NIK_KEY,
    TASK_DELAY_KEY,
} from '../../utils/constant';
import Toast from 'react-native-toast-message';
import { useStorageState } from '../../utils/hooks/useStorageState';
import { useAuth } from '../AuthContext';
import * as Notifications from 'expo-notifications';
import { getItemAsync } from 'expo-secure-store';
import HCGateway from '../../utils/HCGateway';
import { AppStateStatus, AppState } from 'react-native';

export default function useDashboard() {
    const { setToken, setIsLogin } = useAuth();
    const [[_, lastSync], setLastSync] = useStorageState(LAST_SYNC_KEY);
    const [[__, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY); // in minutes
    const [[___, nik]] = useStorageState(NIK_KEY);
    const [[____, email]] = useStorageState(EMAIL_KEY);
    const [appState, setAppState] = useState<AppStateStatus>(
        AppState.currentState
    );

    const notificationListener = useRef<Notifications.Subscription>();

    async function logout(onSuccessLogout: () => void) {
        await setToken(null);
        await setIsLogin(null);

        HCGateway.cancelPeriodicBackgroundWorker();

        Toast.show({
            type: 'success',
            text1: 'Logged out successfully',
        });

        onSuccessLogout();
    }

    useEffect(() => {
        async function initWorkManager() {
            const _taskDelay = await getItemAsync(TASK_DELAY_KEY);

            HCGateway.startPeriodicBackgroundWorker(Number(_taskDelay ?? '15'));
        }

        initWorkManager();

        requestNotifications(['alert']).then(() => {
            console.log('Notifications permission granted');
        });

        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                if (notification.request.identifier === HCGATEWAY_IDENTIFIER) {
                    setLastSync(new Date().toLocaleString());

                    Toast.show({
                        type: 'success',
                        text1: 'Sync completed successfully',
                    });
                }

                if (
                    notification.request.identifier ===
                    ERROR_HCGATEWAY_IDENTIFIER
                ) {
                    Toast.show({
                        type: 'error',
                        text1: 'Error Syncing Latest Data',
                        text2: 'Please manually tap Sync button!',
                    });
                }

                if (
                    notification.request.identifier ===
                    EMPTY_HCGATEWAY_IDENTIFIER
                ) {
                    Toast.show({
                        type: 'info',
                        text1: 'No Data Records to sync!',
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
        logout,
        nik,
        email,
    } as const;
}
