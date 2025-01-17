import { initialize, readRecords } from 'react-native-health-connect';
import Toast from 'react-native-toast-message';
import { getItemAsync, setItemAsync } from 'expo-secure-store';
import {
    EMAIL_KEY,
    ERROR_HCGATEWAY_IDENTIFIER,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    REFF_KEY,
    TOKEN_KEY,
} from '../constant';
import { getAxiosInstance } from '../networking/axios-logger';
import * as Notifications from 'expo-notifications';
import { TDataRecords } from '../../pages/dashboard/types/TDataRecords';
import {
    HeartRateSample,
    LengthResult,
    MassResult,
    SpeedSampleResult,
    StepsCadenceSample,
    Temperature,
} from 'react-native-health-connect/lib/typescript/types/base.types';
import * as CRC32 from 'crc-32';
import { formatHealthConnectDate } from '../utils';
import { TSendDataResponse } from '../../pages/dashboard/types/TSendDataResponse';
import { AxiosError } from 'axios';

async function pushRecordsToServer(
    recordType: string,
    records: TDataRecords[]
): Promise<TSendDataResponse | undefined> {
    try {
        const axios = await getAxiosInstance();

        const reffkey = await getItemAsync(REFF_KEY);

        const secKey = CRC32.str(`${reffkey}-${await getItemAsync(TOKEN_KEY)}`);
        const unsignedSecKey = secKey >>> 0;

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

        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'HCGateway Sync',
                body: `Error syncing ${recordType} data, You can wait for another sync or try Sync Now manually inside an app!${
                    _error.length > 0 ? `\nError: ${_error}` : ''
                }`,
            },
            trigger: null,
        });
    }
}

async function showNotificationSyncProgress(title: string, message: string) {
    await Notifications.cancelScheduledNotificationAsync(HCGATEWAY_IDENTIFIER);

    await Notifications.scheduleNotificationAsync({
        content: {
            title: title,
            body: message,
        },
        identifier: HCGATEWAY_IDENTIFIER,
        trigger: null,
    });
}

export const sync = async () => {
    await initialize();

    let numRecords = 0;

    Toast.show({
        type: 'info',
        text1: 'Syncing data...',
    });

    let recordTypes = [
        'BodyTemperature',
        'Distance',
        'HeartRate',
        'Height',
        'Speed',
        'Steps',
        'StepsCadence',
        'Weight',
    ] as const;

    for (let i = 0; i < recordTypes.length; i++) {
        let records;

        try {
            records = (
                await readRecords(recordTypes[i], {
                    timeRangeFilter: {
                        operator: 'between',
                        startTime: new Date(
                            new Date().setUTCHours(
                                new Date().getUTCHours() - 12
                            )
                        ).toISOString(),
                        endTime: new Date().toISOString(),
                    },
                })
            ).records;
        } catch (err) {
            console.log(err instanceof Error && err.message);

            Notifications.scheduleNotificationAsync({
                content: {
                    title: 'HCGateway Sync',
                    body: `Error syncing ${recordTypes[i]} data, You can wait for another sync or try Sync Now manually inside an app!`,
                },
                identifier: ERROR_HCGATEWAY_IDENTIFIER,
                trigger: null,
            });

            if (i === recordTypes.length - 1)
                showSuccessSyncNotification(numRecords);

            continue;
        }

        // if (records.length === 0) {
        //     Notifications.scheduleNotificationAsync({
        //         content: {
        //             title: 'HCGateway Sync',
        //             body: `No records to sync for ${recordTypes[i]} data!`,
        //         },
        //         trigger: null,
        //     });

        //     if (i === recordTypes.length - 1)
        //         showSuccessSyncNotification(numRecords);

        //     continue;
        // }

        console.log(`${recordTypes[i]} Records =>`);
        console.log(records);

        const recordType = recordTypes[i].replace(/([A-Z])/g, ' $1').trim();

        if (['Speed', 'HeartRate', 'StepsCadence'].includes(recordTypes[i])) {
            console.log('INSIDE IF - ', recordTypes[i]);

            let dataRecords = records.map((record) => {
                let newRecord: TDataRecords = {
                    type: recordType,
                    valstr: '',
                    valnum: 0,
                    unit: '',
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

            if (dataRecords.length > 0) {
                const result = await pushRecordsToServer(
                    recordType,
                    dataRecords
                );

                if (result) numRecords += result.insertedrecords ?? 0;
            }

            if (i === recordTypes.length - 1) {
                showSuccessSyncNotification(numRecords);
            }
        } else {
            const dataRecords = records.map((record) => {
                let newRecord: TDataRecords = {
                    type: recordType,
                    valstr: '',
                    valnum: 0,
                    unit: '',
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

            if (dataRecords.length > 0) {
                const result = await pushRecordsToServer(
                    recordType,
                    dataRecords
                );

                if (result) numRecords += result.insertedrecords ?? 0;
            }

            if (i === recordTypes.length - 1) {
                showSuccessSyncNotification(numRecords);
            }
        }
    }

    async function showSuccessSyncNotification(numRecords: number) {
        const currentTime = new Date().toLocaleString();

        await setItemAsync(LAST_SYNC_KEY, currentTime);

        await showNotificationSyncProgress(
            'HCGateway Sync',
            numRecords === 0
                ? 'No records to sync!'
                : `Successfully synced ${numRecords} records at ${currentTime}`
        );
    }
};
