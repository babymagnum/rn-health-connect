import AppleHealthKit, { HealthInputOptions } from 'react-native-health';

import { TDataRecords } from '../../pages/dashboard/types/TDataRecords';

// 'BodyTemperature',
//     'Distance',
//     'HeartRate',
//     'Height',
//     'Speed',
//     'Steps',
//     'StepsCadence',
//     'Weight',

export function getWeight(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    console.log(options);

    AppleHealthKit.getWeightSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the height');
            return;
        }

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                datestart: sample.startDate,
                dateend: sample.endDate,
            }))
        );
    });
}

export function getHeight(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords[]) => void
) {
    console.log(options);

    AppleHealthKit.getHeightSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the height');
            return;
        }

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                datestart: sample.startDate,
                dateend: sample.endDate,
            }))
        );
    });
}

export function getHeartRate(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (records: TDataRecords[]) => void
) {
    console.log(options);

    AppleHealthKit.getHeartRateSamples(options, (err, results) => {
        if (err) {
            console.log('Error getting the heart rate');
            return;
        }

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                datestart: sample.startDate,
                dateend: sample.endDate,
            }))
        );
    });
}

export function getDistance(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords) => void
) {
    console.log(options);

    AppleHealthKit.getDistanceWalkingRunning(options, (err, results) => {
        if (err) {
            console.log('Error getting the distances');
            return;
        }

        onSuccess({
            valnum: results.value,
            valstr: '',
            unit: '',
            type: recordType,
            datestart: results.startDate,
            dateend: results.endDate,
        });
    });
}

export function getStepCount(
    options: HealthInputOptions,
    recordType: string,
    onSuccess: (record: TDataRecords) => void
) {
    console.log(options);

    AppleHealthKit.getStepCount(options, (err, results) => {
        if (err) {
            console.log('Error getting the steps');
            return;
        }

        onSuccess({
            valnum: results.value,
            valstr: '',
            unit: '',
            type: recordType,
            datestart: results.startDate,
            dateend: results.endDate,
        });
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

        onSuccess(
            results.map((sample) => ({
                valnum: sample.value,
                valstr: '',
                unit: '',
                type: recordType,
                datestart: sample.startDate,
                dateend: sample.endDate,
            }))
        );
    });
}
