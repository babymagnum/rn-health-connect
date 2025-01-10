import { useEffect, useRef, useState } from 'react';
import { useStorageState } from '../../utils/hooks/useStorageState';
import {
    BASE_URL_KEY,
    DEFAULT_BASE_URL,
    TASK_DELAY_KEY,
} from '../../utils/constant';
import { getItemAsync } from 'expo-secure-store';

export default function useSetting() {
    const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [[_, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY);

    const delayList: number[] = [15, 30, 60, 90, 120, 150, 180, 210, 240];

    useEffect(() => {
        async function initDefaultValue() {
            setTaskDelay((await getItemAsync(TASK_DELAY_KEY)) ?? '60');
        }

        initDefaultValue();

        return () => {
            debounceTimeout.current && clearTimeout(debounceTimeout.current);
        };
    }, []);

    return {
        debounceTimeout,
        taskDelay,
        setTaskDelay,
        delayList,
        dropdownVisible,
        setDropdownVisible,
    } as const;
}
