import * as Notifications from 'expo-notifications';

import { ALLOW_STEP_IOS, LAST_SYNC_KEY } from '../constant';
import AppleHealthKit, { HealthInputOptions } from 'react-native-health';
import {
    getLastSync,
    pushRecordsToServer,
    recordTypes,
    sendSyncDataAnalytics,
    setLastSync,
    showNotificationSyncProgress,
} from './hc-services';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TDataRecords } from '../../pages/dashboard/types/TDataRecords';
import { formatHealthConnectDate } from '../utils';

export function getWeight(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    AppleHealthKit.getWeightSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the height');
            return;
        }

        console.log(recordType);

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                source: 0,
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}

export function getHeight(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    AppleHealthKit.getHeightSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the height');
            return;
        }

        console.log(recordType);

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                source: 0,
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}

export function getHeartRate(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (records: TDataRecords[]) => void
) {
    AppleHealthKit.getHeartRateSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the heart rate');
            return;
        }

        console.log(recordType);

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                source: 0,
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}

export function getDistance(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    AppleHealthKit.getDailyDistanceWalkingRunningSamples(
        options,
        (err, results) => {
            if (err) {
                console.log('Error getting the distances');
                return;
            }

            console.log(recordType);

            onSuccess(
                results.map((sample) => ({
                    valnum: sample.value,
                    valstr: '',
                    unit: '',
                    type: recordType,
                    source: 0,
                    datestart: formatHealthConnectDate(sample.startDate),
                    dateend: formatHealthConnectDate(sample.endDate),
                }))
            );
        }
    );
}

export function getStepCount(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    AppleHealthKit.getDailyStepCountSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the steps');
            return;
        }

        console.log(recordType);

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                source: 0,
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}

export function getBodyTemperature(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (records: TDataRecords[]) => void
) {
    AppleHealthKit.getBodyTemperatureSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the steps');
            return;
        }

        console.log(recordType);

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                source: 0,
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}

export async function syncIos() {
    const allowStepIos =
        (await AsyncStorage.getItem(ALLOW_STEP_IOS)) ?? 'false';

    if (allowStepIos !== 'true') return;

    if (!AppleHealthKit.isAvailable) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Apple Health Kit',
                body: 'Apple Health Kit is not available on this device!',
            },
            trigger: null,
        });

        return;
    }

    for (let i = 0; i < recordTypes.length; i++) {
        const _lastSync = await getLastSync(recordTypes[i]);

        console.log(
            `Fetch date range ${
                recordTypes[i]
            }: ${_lastSync} - ${new Date().toISOString()}`
        );

        const recordType = recordTypes[i].replace(/([A-Z])/g, ' $1').trim();

        const options: HealthInputOptions = {
            startDate: _lastSync,
            endDate: new Date().toISOString(),
            includeManuallyAdded: false,
        };

        switch (recordTypes[i]) {
            case 'Steps':
                getStepCount(options, recordType, async (stepCount) => {
                    const data = await wrapperPushRecordsToServerIos(
                        stepCount,
                        i
                    );
                    showSyncedResultNotification(recordType, data);
                });
                break;
            case 'Distance':
                getDistance(options, recordType, async (distance) => {
                    const data = await wrapperPushRecordsToServerIos(
                        distance,
                        i
                    );
                    showSyncedResultNotification(recordType, data);
                });
                break;
            default:
                break;
        }
    }
}

async function wrapperPushRecordsToServerIos(
    records: TDataRecords[],
    i: number
) {
    if (records.length === 0) return 0;

    const result = await pushRecordsToServer(records);

    await AsyncStorage.setItem(LAST_SYNC_KEY, new Date().toLocaleString());

    // only if the push data success, set the [LAST_SYNC_KEY] for every type
    if ((result?.insertedrecords ?? 0) > 0) {
        await sendSyncDataAnalytics(
            recordTypes[i],
            result?.insertedrecords ?? 0
        );

        await setLastSync(recordTypes[i]);
    }

    return result?.insertedrecords ?? 0;
}

async function showSyncedResultNotification(
    recordType: string,
    insertedRecords: number
) {
    if (insertedRecords > 0) {
        await showNotificationSyncProgress(
            `FitConnect ${recordType} Sync`,
            `Successfully synced ${insertedRecords} records at ${new Date().toLocaleString()}`
        );
    } else {
        await showNotificationSyncProgress(
            `FitConnect ${recordType} Sync`,
            `No records to be synced at ${new Date().toLocaleString()}`
        );
    }
}
