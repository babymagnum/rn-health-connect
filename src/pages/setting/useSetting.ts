import { useEffect, useRef, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TASK_DELAY_KEY } from '../../utils/constant';
import { useStorageState } from '../../utils/hooks/useStorageState';

export default function useSetting() {
    const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [[_, taskDelay], setTaskDelay] = useStorageState(TASK_DELAY_KEY);

    const delayList: number[] = [15, 30, 60, 90, 120, 150, 180, 210, 240];

    useEffect(() => {
        async function initDefaultValue() {
            setTaskDelay((await AsyncStorage.getItem(TASK_DELAY_KEY)) ?? '60');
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
