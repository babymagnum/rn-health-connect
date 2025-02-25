import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TASK_DELAY_KEY } from '../../utils/constant';
import { syncIos } from '../../utils/services/ios-hc-services';

export const BACKGROUND_FETCH_TASK = 'com.cpp.fitconnect.ios.syncHealthData';

// 1. Define the task by providing a name and the function that should be executed
// Note: This needs to be called in the global scope (e.g outside of your React components)
TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
    const now = Date.now();

    console.log(
        `Got background fetch call at date: ${new Date(now).toISOString()}`
    );

    syncIos();

    // Be sure to return the successful result type!
    return BackgroundFetch.BackgroundFetchResult.NewData;
});

// 2. Register the task at some point in your app by providing the same name,
// and some configuration options for how the background fetch should behave
// Note: This does NOT need to be in the global scope and CAN be used in your React components!
export async function registerBackgroundFetchAsync() {
    const taskDelay = Number(
        (await AsyncStorage.getItem(TASK_DELAY_KEY)) ?? '0'
    );

    return await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
        minimumInterval: 60 * taskDelay, // n minutes
    });
}

// 3. (Optional) Unregister tasks by specifying the task name
// This will cancel any future background fetch calls that match the given name
// Note: This does NOT need to be in the global scope and CAN be used in your React components!
export async function unregisterBackgroundFetchAsync() {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(
        BACKGROUND_FETCH_TASK
    );

    if (!isRegistered) {
        return;
    }

    return await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
}
