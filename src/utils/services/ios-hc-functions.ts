import AppleHealthKit, { HealthInputOptions } from 'react-native-health';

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
                datestart: formatHealthConnectDate(sample.startDate),
                dateend: formatHealthConnectDate(sample.endDate),
            }))
        );
    });
}
