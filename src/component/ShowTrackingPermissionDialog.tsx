import { Linking, Platform } from 'react-native';
import {
    getTrackingPermissionsAsync,
    requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';

import Constants from 'expo-constants';
import Toast from 'react-native-toast-message';
import TrackingPermissionsDialog from '../pages/dashboard/component/TrackingPermissionsDialog';

type ShowTrackingPermissionDialogProps = {
    trackingPermissionsDialog: boolean;
    setTrackingPermissionsDialog: (value: boolean) => void;
    grantedTriggered: () => void;
    deniedTriggered: () => void;
    isFromLogin?: boolean;
};

export default function ShowTrackingPermissionDialog({
    trackingPermissionsDialog,
    setTrackingPermissionsDialog,
    grantedTriggered,
    deniedTriggered,
    isFromLogin = false,
}: ShowTrackingPermissionDialogProps) {
    return (
        <>
            {Platform.OS === 'ios' && (
                <TrackingPermissionsDialog
                    visible={trackingPermissionsDialog}
                    onAllow={async () => {
                        setTrackingPermissionsDialog(false);

                        const trackingPermissionStatus =
                            await requestTrackingPermissionsAsync();

                        if (isFromLogin) {
                            Toast.show({
                                type:
                                    trackingPermissionStatus.status ===
                                    'granted'
                                        ? 'success'
                                        : 'error',
                                text1:
                                    trackingPermissionStatus.status ===
                                    'granted'
                                        ? 'App tracking permission granted'
                                        : 'App tracking permission denied',
                            });
                            return;
                        }

                        if (trackingPermissionStatus.status !== 'granted') {
                            try {
                                await Linking.openURL('app-settings:');

                                const _trackingPermissionStatus =
                                    await getTrackingPermissionsAsync();

                                if (
                                    _trackingPermissionStatus.status ===
                                    'granted'
                                ) {
                                    grantedTriggered();

                                    Toast.show({
                                        type: 'success',
                                        text1: 'App tracking permission granted',
                                        topOffset:
                                            Constants.statusBarHeight + 16,
                                    });
                                } else {
                                    deniedTriggered();

                                    Toast.show({
                                        type: 'error',
                                        text1: 'App tracking permission denied',
                                        topOffset:
                                            Constants.statusBarHeight + 16,
                                    });
                                }
                            } catch (error) {
                                deniedTriggered();

                                Toast.show({
                                    type: 'error',
                                    text1: 'Unable to open settings',
                                    topOffset: Constants.statusBarHeight + 16,
                                });
                            }
                        } else {
                            grantedTriggered();

                            Toast.show({
                                type: 'success',
                                text1: 'App tracking permission granted',
                                topOffset: Constants.statusBarHeight + 16,
                            });
                        }
                    }}
                    onClose={() => {
                        deniedTriggered();
                        setTrackingPermissionsDialog(false);
                    }}
                />
            )}
        </>
    );
}
