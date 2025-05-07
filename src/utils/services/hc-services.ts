import * as Notifications from 'expo-notifications';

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
    NAME_KEY,
    NIK_KEY,
    SPEED_LAST_SYNC_KEY,
    STEPS_CADENCE_LAST_SYNC_KEY,
    STEPS_LAST_SYNC_KEY,
    WEIGHT_LAST_SYNC_KEY,
} from '../constant';
import {
    LengthResult,
    MassResult,
    SpeedSampleResult,
    Temperature,
} from 'react-native-health-connect/lib/typescript/types/base.types';
import {
    RecordingMethod,
    initialize,
    readRecords,
} from 'react-native-health-connect';
import {
    formatHealthConnectDate,
    getSecReffKey,
    getUniqueDeviceId,
    showToast,
} from '../utils';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { TDataRecords } from '../../pages/dashboard/types/TDataRecords';
import { TSendDataResponse } from '../../pages/dashboard/types/TSendDataResponse';
import analytics from '@react-native-firebase/analytics';
import { getAxiosInstance } from '../networking/axios-logger';
import { getVersion } from 'react-native-device-info';

export const recordTypes = ['Distance', 'Speed', 'Steps'] as const;

export async function pushRecordsToServer(
    records: TDataRecords[]
): Promise<TSendDataResponse | undefined> {
    try {
        const axios = await getAxiosInstance(30000);

        const { reffkey, unsignedSecKey } = await getSecReffKey();

        const reqBody = {
            email: await AsyncStorage.getItem(EMAIL_KEY),
            seckey: `${unsignedSecKey}`, // gunakan function CRC32 dengan parameter reffkey (generate random 64 char) + "-" + token (dari checkotp)
            reffkey: reffkey, // reffkey yg sama saat digunakan untuk generate CRC32
            items: records,
            version: getVersion(),
            deviceid: `${
                Platform.OS === 'android' ? 'A' : 'I'
            }${await getUniqueDeviceId()}`,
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

        _error.length > 0 &&
            (await AsyncStorage.setItem(ERROR_SYNC_KEY, _error));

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

export async function sendSyncDataAnalytics(
    recordType: string,
    insertedRecords: number
) {
    const substracted = Platform.OS === 'android' ? 1 : 0;

    let date = new Date(
        new Date().setUTCHours(new Date().getUTCHours() - substracted)
    ).toISOString();

    const event =
        Platform.OS === 'android' ? 'sync_data_event' : `sync_data_ios_event`;

    await analytics().logEvent(event, {
        recordType: recordType,
        date: date,
        insertedRecords: insertedRecords,
        user: {
            name: await AsyncStorage.getItem(NAME_KEY),
            email: await AsyncStorage.getItem(EMAIL_KEY),
            nik: await AsyncStorage.getItem(NIK_KEY),
        },
    });
}

export async function showNotificationSyncProgress(
    title: string,
    message: string
) {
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

export async function getLastSync(type: string): Promise<string> {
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
                (await AsyncStorage.getItem(BODY_TEMP_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Distance':
            lastSync =
                (await AsyncStorage.getItem(DISTANCE_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'HeartRate':
            lastSync =
                (await AsyncStorage.getItem(HEART_RATE_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Height':
            lastSync =
                (await AsyncStorage.getItem(HEIGHT_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Speed':
            lastSync =
                (await AsyncStorage.getItem(SPEED_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Steps':
            lastSync =
                (await AsyncStorage.getItem(STEPS_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'StepsCadence':
            lastSync =
                (await AsyncStorage.getItem(STEPS_CADENCE_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        case 'Weight':
            lastSync =
                (await AsyncStorage.getItem(WEIGHT_LAST_SYNC_KEY)) ??
                defaultDate;
            break;
        default:
            break;
    }

    return lastSync;
}

export async function setLastSync(type: string) {
    const substracted = Platform.OS === 'android' ? 1 : 0;

    let date = new Date(
        new Date().setUTCHours(new Date().getUTCHours() - substracted)
    ).toISOString();

    switch (type) {
        case 'BodyTemperature':
            await AsyncStorage.setItem(BODY_TEMP_LAST_SYNC_KEY, date);
            break;
        case 'Distance':
            await AsyncStorage.setItem(DISTANCE_LAST_SYNC_KEY, date);
            break;
        case 'HeartRate':
            await AsyncStorage.setItem(HEART_RATE_LAST_SYNC_KEY, date);
            break;
        case 'Height':
            await AsyncStorage.setItem(HEIGHT_LAST_SYNC_KEY, date);
            break;
        case 'Speed':
            await AsyncStorage.setItem(SPEED_LAST_SYNC_KEY, date);
            break;
        case 'Steps':
            await AsyncStorage.setItem(STEPS_LAST_SYNC_KEY, date);
            break;
        case 'StepsCadence':
            await AsyncStorage.setItem(STEPS_CADENCE_LAST_SYNC_KEY, date);
            break;
        case 'Weight':
            await AsyncStorage.setItem(WEIGHT_LAST_SYNC_KEY, date);
            break;
        default:
            break;
    }
}

export async function sync() {
    const isAvailable = await initialize();

    if (!isAvailable) {
        showToast({
            title: 'Failed to initialize Health Connect Service!',
            type: 'error',
        });

        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Health Connect',
                body: 'Failed to initialize Health Connect Service!',
            },
            trigger: null,
        });
        return;
    }

    showToast({
        title: 'Syncing data...',
        type: 'info',
    });

    let succesfullyInsertedRecords = 0;

    for (let i = 0; i < recordTypes.length; i++) {
        let records;
        let dataRecords: TDataRecords[] = [];

        try {
            // if [SUCCESS_LAST_SYNC_KEY] is null then we set the date to 00:00 local time of the current day
            const _lastSync = await getLastSync(recordTypes[i]);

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
                    source: record.metadata?.device?.type ?? 0,
                    datestart: formatHealthConnectDate(
                        new Date().toISOString()
                    ),
                    dateend: formatHealthConnectDate(new Date().toISOString()),
                };

                record.metadata?.recordingMethod ==
                    RecordingMethod.RECORDING_METHOD_ACTIVELY_RECORDED;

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
                    source: record.metadata?.device?.type ?? 0,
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

                return newRecord;
            });

            dataRecords.push(..._dataRecords);
        }

        if (dataRecords.length > 0) {
            const result = await pushRecordsToServer(dataRecords);

            await AsyncStorage.setItem(
                LAST_SYNC_KEY,
                new Date().toLocaleString()
            );

            succesfullyInsertedRecords += result?.insertedrecords ?? 0;

            // only if the push data success (any inserted items), set the [LAST_SYNC_KEY] for every type
            if ((result?.insertedrecords ?? 0) > 0) {
                await sendSyncDataAnalytics(
                    recordTypes[i],
                    result?.insertedrecords ?? 0
                );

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
