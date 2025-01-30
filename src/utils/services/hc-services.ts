import * as Notifications from 'expo-notifications';

import AppleHealthKit, { HealthInputOptions } from 'react-native-health';
import {
    BODY_TEMP_LAST_SYNC_KEY,
    DISTANCE_LAST_SYNC_KEY,
    EMAIL_KEY,
    ERROR_HCGATEWAY_IDENTIFIER,
    ERROR_SYNC_KEY,
    HCGATEWAY_IDENTIFIER,
    HEART_RATE_LAST_SYNC_KEY,
    HEIGHT_LAST_SYNC_KEY,
    LAST_SYNC_KEY,
    SPEED_LAST_SYNC_KEY,
    STEPS_CADENCE_LAST_SYNC_KEY,
    STEPS_LAST_SYNC_KEY,
    WEIGHT_LAST_SYNC_KEY,
} from '../constant';
import {
    HeartRateSample,
    LengthResult,
    MassResult,
    SpeedSampleResult,
    StepsCadenceSample,
    Temperature,
} from 'react-native-health-connect/lib/typescript/types/base.types';
import { formatHealthConnectDate, getSecReffKey } from '../utils';
import {
    getBodyTemperature,
    getDistance,
    getHeartRate,
    getHeight,
    getStepCount,
    getWeight,
} from './ios-hc-functions';
import { getItemAsync, setItemAsync } from 'expo-secure-store';
import {
    initialize,
    insertRecords,
    readRecords,
} from 'react-native-health-connect';

import { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { TDataRecords } from '../../pages/dashboard/types/TDataRecords';
import { TSendDataResponse } from '../../pages/dashboard/types/TSendDataResponse';
import Toast from 'react-native-toast-message';
import { getAxiosInstance } from '../networking/axios-logger';

const recordTypes = [
    'BodyTemperature',
    'Distance',
    'HeartRate',
    'Height',
    'Speed',
    'Steps',
    'StepsCadence',
    'Weight',
] as const;

async function pushRecordsToServer(
    records: TDataRecords[]
): Promise<TSendDataResponse | undefined> {
    try {
        const axios = await getAxiosInstance();

        const { reffkey, unsignedSecKey } = await getSecReffKey();

        const reqBody = {
            email: await getItemAsync(EMAIL_KEY),
            seckey: `${unsignedSecKey}`, // gunakan function CRC32 dengan parameter reffkey (generate random 64 char) + "-" + token (dari checkotp)
            reffkey: reffkey, // reffkey yg sama saat digunakan untuk generate CRC32
            items: records,
        };

        const data = (await axios.post<TSendDataResponse>('/senddata', reqBody))
            .data;

        return data;
    } catch (error) {
        let _error = '';

        if (error instanceof AxiosError) {
            _error = error.response?.data?.message ?? '';
        } else if (error instanceof Error) {
            _error = error.message;
        }

        _error.length > 0 && (await setItemAsync(ERROR_SYNC_KEY, _error));

        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'FitConnect Sync',
                body: `Error syncing data, You can wait for another sync or try Sync Now manually inside an app!${
                    _error.length > 0 ? `\nError: ${_error}` : ''
                }`,
            },
            trigger: null,
        });
    }
}

async function showNotificationSyncProgress(title: string, message: string) {
    if (Platform.OS === 'android') {
        await Notifications.cancelScheduledNotificationAsync(
            HCGATEWAY_IDENTIFIER
        );
    }

    await Notifications.scheduleNotificationAsync({
        content: {
            title: title,
            body: message,
        },
        identifier: Platform.OS === 'ios' ? undefined : HCGATEWAY_IDENTIFIER,
        trigger: null,
    });
}

async function getLastSync(type: string): Promise<string> {
    let lastSync = '';

    // default is midnight localtime
    let defaultDate = new Date(
        new Date().setUTCHours(
            new Date().getUTCHours() - new Date().getHours(), // hours
            0, // minutes
            0, // seconds
            0 // ms
        )
    ).toISOString();

    switch (type) {
        case 'BodyTemperature':
            lastSync =
                (await getItemAsync(BODY_TEMP_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'Distance':
            lastSync =
                (await getItemAsync(DISTANCE_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'HeartRate':
            lastSync =
                (await getItemAsync(HEART_RATE_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'Height':
            lastSync =
                (await getItemAsync(HEIGHT_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'Speed':
            lastSync = (await getItemAsync(SPEED_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'Steps':
            lastSync = (await getItemAsync(STEPS_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        case 'StepsCadence':
            lastSync =
                (await getItemAsync(STEPS_CADENCE_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Weight':
            lastSync =
                (await getItemAsync(WEIGHT_LAST_SYNC_KEY)) ?? defaultDate;
            break;
        default:
            break;
    }

    return lastSync;
}

async function setLastSync(type: string) {
    let date = new Date(
        new Date().setUTCHours(new Date().getUTCHours() - 1)
    ).toISOString();

    switch (type) {
        case 'BodyTemperature':
            await setItemAsync(BODY_TEMP_LAST_SYNC_KEY, date);
            break;
        case 'Distance':
            await setItemAsync(DISTANCE_LAST_SYNC_KEY, date);
            break;
        case 'HeartRate':
            await setItemAsync(HEART_RATE_LAST_SYNC_KEY, date);
            break;
        case 'Height':
            await setItemAsync(HEIGHT_LAST_SYNC_KEY, date);
            break;
        case 'Speed':
            await setItemAsync(SPEED_LAST_SYNC_KEY, date);
            break;
        case 'Steps':
            await setItemAsync(STEPS_LAST_SYNC_KEY, date);
            break;
        case 'StepsCadence':
            await setItemAsync(STEPS_CADENCE_LAST_SYNC_KEY, date);
            break;
        case 'Weight':
            await setItemAsync(WEIGHT_LAST_SYNC_KEY, date);
            break;
        default:
            break;
    }
}

export async function sync() {
    await initialize();

    Toast.show({
        type: 'info',
        text1: 'Syncing data...',
    });

    let succesfullyInsertedRecords = 0;

    for (let i = 0; i < recordTypes.length; i++) {
        let records;
        let dataRecords: TDataRecords[] = [];

        try {
            // if [SUCCESS_LAST_SYNC_KEY] is null then we set the date to 00:00 local time of the current day
            const _lastSync = await getLastSync(recordTypes[i]);

            console.log(
                `Fetch date range ${
                    recordTypes[i]
                }: ${_lastSync} - ${new Date().toISOString()}`
            );

            records = (
                await readRecords(recordTypes[i], {
                    timeRangeFilter: {
                        operator: 'between',
                        startTime: _lastSync,
                        endTime: new Date().toISOString(),
                    },
                })
            ).records;
        } catch (err) {
            console.log(err instanceof Error && err.message);

            Notifications.scheduleNotificationAsync({
                content: {
                    title: 'FitConnect Sync',
                    body: `Error syncing ${recordTypes[i]} data, You can wait for another sync or try Sync Now manually inside an app!`,
                },
                identifier: ERROR_HCGATEWAY_IDENTIFIER,
                trigger: null,
            });
            continue;
        }

        console.log(`${recordTypes[i]} Records =>`);
        console.log(records);

        const recordType = recordTypes[i].replace(/([A-Z])/g, ' $1').trim();

        if (['Speed', 'HeartRate', 'StepsCadence'].includes(recordTypes[i])) {
            let _dataRecords = records.map((record) => {
                let newRecord: TDataRecords = {
                    type: recordType,
                    valstr: '',
                    valnum: 0,
                    unit: '',
                    datestart: formatHealthConnectDate(
                        new Date().toISOString()
                    ),
                    dateend: formatHealthConnectDate(new Date().toISOString()),
                };

                if ('startTime' in record) {
                    newRecord.datestart = formatHealthConnectDate(
                        (record.startTime as string) ?? ''
                    );
                }

                if ('endTime' in record) {
                    newRecord.dateend = formatHealthConnectDate(
                        (record.endTime as string) ?? ''
                    );
                }

                // Spped
                if ('samples' in record && recordTypes[i] === 'Speed') {
                    const samples = record.samples as SpeedSampleResult[];
                    const totalSpeed = samples.reduce(
                        (acc, sample) =>
                            (acc += sample.speed.inKilometersPerHour),
                        0
                    );

                    newRecord.valnum = Math.round(totalSpeed / samples.length);
                    newRecord.unit = 'kilometersPerHour';
                }

                // StepsCadence
                if ('samples' in record && recordTypes[i] === 'StepsCadence') {
                    const samples = record.samples as StepsCadenceSample[];
                    const totalSteps = samples.reduce(
                        (acc, sample) => (acc += sample.rate),
                        0
                    );

                    newRecord.valnum = Math.round(totalSteps / samples.length);
                }

                // HeartRate
                if ('samples' in record && recordTypes[i] === 'HeartRate') {
                    const samples = record.samples as HeartRateSample[];
                    const totalBeats = samples.reduce(
                        (acc, sample) => (acc += sample.beatsPerMinute),
                        0
                    );

                    newRecord.valnum = Math.round(totalBeats / samples.length);
                    newRecord.unit = 'beatsPerMinute';
                }

                console.log(newRecord);

                return newRecord;
            });

            dataRecords.push(..._dataRecords);
        } else {
            const _dataRecords = records.map((record) => {
                let newRecord: TDataRecords = {
                    type: recordType,
                    valstr: '',
                    valnum: 0,
                    unit: '',
                    datestart: formatHealthConnectDate(
                        new Date().toISOString()
                    ),
                    dateend: formatHealthConnectDate(new Date().toISOString()),
                };

                if ('startTime' in record) {
                    newRecord.datestart = formatHealthConnectDate(
                        (record.startTime as string) ?? ''
                    );
                }

                if ('endTime' in record) {
                    newRecord.dateend = formatHealthConnectDate(
                        (record.endTime as string) ?? ''
                    );
                }

                // Steps
                if ('count' in record) {
                    newRecord.valnum =
                        (record.count as number | undefined) ?? 0;
                }

                // BodyTemperature
                if ('temperature' in record) {
                    const temperature = record.temperature as Temperature;

                    newRecord.valnum = temperature.value;
                    newRecord.unit = temperature.unit;
                }

                // Distance
                if ('distance' in record) {
                    const distance = record.distance as LengthResult;
                    newRecord.valnum = Math.round(distance.inMeters);
                    newRecord.unit = 'meters';
                }

                // Height
                if ('height' in record) {
                    const height = record.height as LengthResult;
                    newRecord.valnum = height.inMeters;
                    newRecord.unit = 'meters';
                }

                // Weight
                if ('weight' in record) {
                    const weight = record.weight as MassResult;
                    newRecord.valnum = weight.inKilograms;
                    newRecord.unit = 'kilograms';
                }

                console.log(newRecord);

                return newRecord;
            });

            dataRecords.push(..._dataRecords);
        }

        if (dataRecords.length > 0) {
            const result = await pushRecordsToServer(dataRecords);

            await setItemAsync(LAST_SYNC_KEY, new Date().toLocaleString());

            succesfullyInsertedRecords += result?.insertedrecords ?? 0;

            // only if the push data success, set the [LAST_SYNC_KEY] for every type
            if (result) {
                await setLastSync(recordTypes[i]);
            }
        }

        if (i === recordTypes.length - 1) {
            await showNotificationSyncProgress(
                'FitConnect Sync',
                succesfullyInsertedRecords === 0
                    ? 'No records to sync!'
                    : `Successfully synced ${succesfullyInsertedRecords} records at ${new Date().toLocaleString()}`
            );
        }
    }
}

async function wrapperPushRecordsToServerIos(
    records: TDataRecords[],
    i: number
) {
    if (records.length === 0) return 0;

    const result = await pushRecordsToServer(records);

    await setItemAsync(LAST_SYNC_KEY, new Date().toLocaleString());

    // only if the push data success, set the [LAST_SYNC_KEY] for every type
    if (result) {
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

export async function syncIos() {
    if (!AppleHealthKit.isAvailable) return;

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
            case 'BodyTemperature':
                getBodyTemperature(
                    options,
                    recordType,
                    async (bodyTemperature) => {
                        const data = await wrapperPushRecordsToServerIos(
                            bodyTemperature,
                            i
                        );
                        showSyncedResultNotification(recordType, data);
                    }
                );
            case 'Distance':
                getDistance(options, recordType, async (distance) => {
                    const data = await wrapperPushRecordsToServerIos(
                        distance,
                        i
                    );
                    showSyncedResultNotification(recordType, data);
                });
                break;
            case 'HeartRate':
                getHeartRate(options, recordType, async (heartRate) => {
                    const data = await wrapperPushRecordsToServerIos(
                        heartRate,
                        i
                    );
                    showSyncedResultNotification(recordType, data);
                });
                break;
            case 'Height':
                getHeight(options, recordType, async (height) => {
                    const data = await wrapperPushRecordsToServerIos(height, i);
                    showSyncedResultNotification(recordType, data);
                });
                break;
            case 'Weight':
                getWeight(options, recordType, async (weight) => {
                    const data = await wrapperPushRecordsToServerIos(weight, i);
                    showSyncedResultNotification(recordType, data);
                });
                break;
            default:
                break;
        }
    }
}
