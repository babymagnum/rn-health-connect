import { NativeEventEmitter, NativeModules } from 'react-native';

const { HealthKitManager } = NativeModules;

// Start observing
async function startIosHealthObserving() {
    try {
        await HealthKitManager.startStepCountObserver();
    } catch (error) {
        console.error('Error starting observer:', error);
    }
}

// Stop observing
async function stopIosHealthObserving() {
    try {
        await HealthKitManager.stopStepCountObserver();
        console.log('Stopped observing step count changes');
    } catch (error) {
        console.error('Error stopping observer:', error);
    }
}

async function fetchStepCount() {
    try {
        const steps = await HealthKitManager.fetchStepCount();
        console.log('Step count from native:', steps);
    } catch (error) {
        console.error('Error fetching step count:', error);
    }
}
