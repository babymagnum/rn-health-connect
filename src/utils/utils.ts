import * as CRC32 from 'crc-32';

import {
    BODY_TEMP_LAST_SYNC_KEY,
    DISTANCE_LAST_SYNC_KEY,
    HEART_RATE_LAST_SYNC_KEY,
    HEIGHT_LAST_SYNC_KEY,
    IS_LOGIN_KEY,
    REFF_KEY,
    SPEED_LAST_SYNC_KEY,
    STEPS_CADENCE_LAST_SYNC_KEY,
    STEPS_LAST_SYNC_KEY,
    TOKEN_KEY,
    WEIGHT_LAST_SYNC_KEY,
} from './constant';
import { Dimensions, Platform } from 'react-native';
import Toast, { ToastType } from 'react-native-toast-message';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import HCGateway from './HCGateway';
import { getUniqueId } from 'react-native-device-info';
import { unregisterBackgroundFetchAsync } from '../pages/dashboard/ios-background-fetch-utils';

type TDebounceTextChange = {
    ref: React.MutableRefObject<NodeJS.Timeout | null>;
    debounceTime?: number;
    callback: () => void;
};

export function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatHealthConnectDate(dateString?: string): string {
    let date = new Date(dateString ?? new Date().toISOString());

    if (isNaN(date.getTime())) {
        date = new Date(new Date().toISOString());
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, '0');

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function reffKeyDate(): string {
    let date = new Date(new Date().toISOString());

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, '0');

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const milliseconds = String(date.getMilliseconds()).padStart(3, '0');

    return `${year}${month}${day}${hours}${minutes}${seconds}${milliseconds}`;
}

export const formatDate = (dateString: string) => {
    // Parse the input date string
    const date = new Date(dateString);

    // Define month names
    const months = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
    ];

    // Extract day, month, and year
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    // Return formatted date
    return `${day} ${month} ${year}`;
};

export function debounceTextChange({
    ref,
    debounceTime = 600,
    callback,
}: TDebounceTextChange) {
    // Clear any existing timeout
    if (ref.current) {
        clearTimeout(ref.current);
    }

    // Set a new timeout
    ref.current = setTimeout(() => {
        callback();
        ref.current = null; // Clear the timeout reference
    }, debounceTime); // Debounce delay in milliseconds
}

export function generateRandomNumbers(length: number): string {
    let result = '';
    const characters = '0123456789';
    const charactersLength = characters.length;

    for (let i = 0; i < length; i++) {
        result += characters.charAt(
            Math.floor(Math.random() * charactersLength)
        );
    }

    return result;
}

export function isValidJSON(response: string): boolean {
    try {
        const parsed = JSON.parse(response);
        // Ensure the parsed result is an object or array
        return typeof parsed === 'object' && parsed !== null;
    } catch {
        return false;
    }
}

export async function getSecReffKey() {
    const reffkey = `${reffKeyDate()}${await AsyncStorage.getItem(REFF_KEY)}`;

    const secKey = CRC32.str(
        `${reffkey}-${await AsyncStorage.getItem(TOKEN_KEY)}`
    );
    const unsignedSecKey = secKey >>> 0;

    return { reffkey, unsignedSecKey } as const;
}

export async function logout(customMessage?: string) {
    // remove last sync related
    await AsyncStorage.removeItem(IS_LOGIN_KEY);
    await AsyncStorage.removeItem(BODY_TEMP_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(DISTANCE_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(HEART_RATE_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(HEIGHT_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(SPEED_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(STEPS_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(STEPS_CADENCE_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(WEIGHT_LAST_SYNC_KEY);
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(REFF_KEY);

    if (Platform.OS === 'android') {
        HCGateway.cancelPeriodicBackgroundWorker();
    }

    if (Platform.OS === 'ios') {
        await unregisterBackgroundFetchAsync();
    }

    showToast({
        title: customMessage ?? 'Logged out successfully',
        type: 'success',
    });
}

// Function to scale font size based on screen width
export const scaleFontSize = (size: number) => {
    const { width } = Dimensions.get('window');

    const scaleFactor = width / 720; // 720 is design width based on Figma, you can adjust it to your design scale
    return Math.round(size * scaleFactor); // Apply the scale factor
};

export async function getUniqueDeviceId(): Promise<string> {
    if (Platform.OS === 'ios') {
        return await getUniqueId();
    }

    return (await HCGateway.getWidevineID()) ?? '';
}

export async function showToast({
    title,
    type,
    message,
    visibilityTime,
    autoHide,
}: {
    type: ToastType;
    title?: string;
    message?: string;
    visibilityTime?: number;
    autoHide?: boolean;
}) {
    Toast.show({
        type: type,
        text1: title,
        text2: message,
        autoHide: autoHide,
        visibilityTime: visibilityTime,
        topOffset: Constants.statusBarHeight + 16,
        text1Style: {
            fontFamily: 'Nunito700',
            fontSize: scaleFontSize(28),
            color: '#263238',
        },
        text2Style: {
            fontFamily: 'Nunito400',
            fontSize: scaleFontSize(24),
            color: '#263238',
        },
    });
}

export function capitalizeWords(str: string): string {
    return str
        .toLowerCase()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}
