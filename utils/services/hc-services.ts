import axios, { AxiosError, AxiosInstance } from 'axios';
import {
    ActiveCaloriesBurnedRecord,
    HealthConnectRecord,
    initialize,
    readRecords,
    RecordResult,
    RecordType,
    StepsRecord,
} from 'react-native-health-connect';
import Toast from 'react-native-toast-message';
import { TStep } from '../../src/dashboard/types/TStep';
import { StandartResponse } from '../types/StandartResponse';
import { getItemAsync, setItemAsync } from 'expo-secure-store';
import {
    BASE_URL_KEY,
    DEFAULT_BASE_URL,
    EMPTY_HCGATEWAY_IDENTIFIER,
    ERROR_HCGATEWAY_IDENTIFIER,
    HCGATEWAY_IDENTIFIER,
    LAST_SYNC_KEY,
    LOGIN_KEY,
} from '../constant';
import {
    onRequest,
    onErrorResponse,
    onResponse,
} from '../networking/axios-logger';
import * as Notifications from 'expo-notifications';

let axiosInstance: AxiosInstance | null = null;

const getAxiosInstance = async () => {
    const token = await getItemAsync(LOGIN_KEY);
    const baseUrl = (await getItemAsync(BASE_URL_KEY)) ?? DEFAULT_BASE_URL;

    if (!axiosInstance) {
        axiosInstance = axios.create({
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        axiosInstance.interceptors.request.use(onRequest, onErrorResponse);
        axiosInstance.interceptors.response.use(onResponse, onErrorResponse);
    }

    axiosInstance.defaults.baseURL = baseUrl;

    if (token) {
        axiosInstance.defaults.headers.Authorization = `Bearer ${token}`;
    } else {
        delete axiosInstance.defaults.headers.Authorization;
    }

    return axiosInstance;
};

async function pushStepsToServer(steps: TStep[]) {
    try {
        const axios = await getAxiosInstance();

        await axios.post<StandartResponse>('/step/addStep', {
            records: steps,
        });
    } catch (error) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'HCGateway Sync',
                body: 'Error syncing data, You can wait for another sync or try Sync Now manually inside an app!',
            },
            identifier: ERROR_HCGATEWAY_IDENTIFIER,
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

    // let recordTypes = ["ActiveCaloriesBurned", "BasalBodyTemperature", "BloodGlucose", "BloodPressure", "BasalMetabolicRate", "BodyFat", "BodyTemperature", "BoneMass", "CyclingPedalingCadence", "CervicalMucus", "ExerciseSession", "Distance", "ElevationGained", "FloorsClimbed", "HeartRate", "Height", "Hydration", "LeanBodyMass", "MenstruationFlow", "MenstruationPeriod", "Nutrition", "OvulationTest", "OxygenSaturation", "Power", "RespiratoryRate", "RestingHeartRate", "SleepSession", "Speed", "Steps", "StepsCadence", "TotalCaloriesBurned", "Vo2Max", "Weight", "WheelchairPushes"];
    let recordTypes = ['Steps', 'ActiveCaloriesBurned'] as const;

    for (let i = 0; i < recordTypes.length; i++) {
        let records;

        try {
            records = (
                await readRecords(recordTypes[i], {
                    timeRangeFilter: {
                        operator: 'between',
                        startTime: String(
                            new Date(
                                new Date().setDate(new Date().getDate() - 1)
                            ).toISOString()
                        ),
                        endTime: String(new Date().toISOString()),
                    },
                })
            ).records;
        } catch (err) {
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

        if (records.length === 0) {
            Notifications.scheduleNotificationAsync({
                content: {
                    title: 'HCGateway Sync',
                    body: `No records to sync for ${recordTypes[i]} data!`,
                },
                identifier: EMPTY_HCGATEWAY_IDENTIFIER,
                trigger: null,
            });

            if (i === recordTypes.length - 1)
                showSuccessSyncNotification(numRecords);

            continue;
        }

        console.log(`${recordTypes[i]} => ${records} records`);

        numRecords += records.length;

        if (['SleepSession', 'Speed', 'HeartRate'].includes(recordTypes[i])) {
            console.log('INSIDE IF - ', recordTypes[i]);
            // loop all [records]
            for (let j = 0; j < records.length; j++) {
                console.log('INSIDE FOR', j, recordTypes[i]);

                setTimeout(async () => {
                    // try {
                    //     // get the detail of the record
                    //     let record = await readRecord(
                    //         recordTypes[i],
                    //         records[j].metadata?.id ?? ''
                    //     );

                    //     // push to server for only 1 record using [record]
                    // } catch (err) {
                    //     console.log(`310 Error: ${err}`);
                    // }

                    // update with specific service id
                    if (
                        j == records.length - 1 &&
                        i == recordTypes.length - 1
                    ) {
                        showSuccessSyncNotification(numRecords);
                    }
                }, j * 3000);
            }
        } else {
            const dataRecords = records
                .map((record) => {
                    if ('count' in record) {
                        return {
                            id: record.metadata?.id ?? '',
                            count: (record?.count as number | undefined) ?? 0,
                            startTime: record?.startTime ?? '',
                            endTime: record?.endTime ?? '',
                        };
                    } else if ('calories' in record) {
                        return {
                            id: record.metadata?.id ?? '',
                            count:
                                (record?.calories as number | undefined) ?? 0,
                            startTime: record?.startTime ?? '',
                            endTime: record?.endTime ?? '',
                        };
                    }
                })
                .filter((record) => record !== undefined);

            await pushStepsToServer(dataRecords);

            if (i === recordTypes.length - 1) {
                showSuccessSyncNotification(numRecords);
            }
        }
    }

    async function showSuccessSyncNotification(numRecords: number) {
        if (numRecords == 0) return;

        await showNotificationSyncProgress(
            'HCGateway Sync',
            `Successfully synced ${numRecords} records at ${new Date().toLocaleString()}`
        );

        await setItemAsync(LAST_SYNC_KEY, new Date().toISOString());
    }
};
