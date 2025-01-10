import { useEffect, useCallback, useReducer, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

type UseStateHook<T> = [[boolean, T | null], (value: T | null) => void];

function useAsyncState<T>(
    initialValue: [boolean, T | null] = [true, null]
): UseStateHook<T> {
    return useReducer(
        (
            state: [boolean, T | null],
            action: T | null = null
        ): [boolean, T | null] => [false, action],
        initialValue
    ) as UseStateHook<T>;
}

export async function setStorageItemAsync(key: string, value: string | null) {
    if (value == null) {
        await SecureStore.deleteItemAsync(key);
    } else {
        await SecureStore.setItemAsync(key, value);
    }
}

export async function getStorageItemAsync(key: string) {
    return await SecureStore.getItemAsync(key);
}

export function useStorageState(
    key: string
): [[boolean, string | null], (value: string | null) => Promise<void>] {
    // Public
    const [state, setState] = useAsyncState<string>();

    // Get
    useEffect(() => {
        SecureStore.getItemAsync(key).then((value) => {
            setState(value);
        });
    }, [key]);

    // Set
    const setValue = useCallback(
        async (value: string | null) => {
            setState(value);
            await setStorageItemAsync(key, value);
        },
        [key]
    );

    return [state, setValue];
}
