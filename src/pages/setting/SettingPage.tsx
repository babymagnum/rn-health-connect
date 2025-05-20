import {
    FlatList,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { debounceTextChange, showToast } from '../../utils/utils';
import {
    registerBackgroundFetchAsync,
    unregisterBackgroundFetchAsync,
} from '../dashboard/ios-background-fetch-utils';

import { DEFAULT_BASE_URL } from '../../utils/constant';
import DropdownMenu from '../../component/DropdownMenu';
import HCGateway from '../../utils/HCGateway';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { RootStackParamList } from '../../../type';
import { useAuth } from '../AuthContext';
import useSetting from './useSetting';

interface SettingProps
    extends NativeStackScreenProps<RootStackParamList, 'Setting'> {}

export default function SettingPage({ navigation }: SettingProps) {
    const { setBaseUrl, baseUrl, isLogin } = useAuth();
    const {
        debounceTimeout,
        taskDelay,
        delayList,
        setTaskDelay,
        dropdownVisible,
        setDropdownVisible,
    } = useSetting();

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: '#fff',
                flexDirection: 'column',
                gap: 8,
                padding: 16,
            }}
        >
            {!isLogin && (
                <>
                    <Text
                        style={{
                            fontFamily: 'Nunito400',
                            fontSize: 14,
                            color: '#263238',
                        }}
                    >
                        Base URL
                    </Text>
                    <TextInput
                        style={{
                            borderColor: '#000',
                            borderWidth: 1,
                            paddingHorizontal: 16,
                            borderRadius: 6,
                            height: 50,
                            fontFamily: 'Nunito500',
                            fontSize: 16,
                        }}
                        placeholder='Base URL'
                        defaultValue={baseUrl ?? DEFAULT_BASE_URL}
                        onChangeText={(text) =>
                            debounceTextChange({
                                ref: debounceTimeout,
                                debounceTime: 1000,
                                callback: () => {
                                    showToast({
                                        title: 'Base URL saved!',
                                        type: 'success',
                                    });

                                    if (text.trim() === '') {
                                        setBaseUrl(DEFAULT_BASE_URL);
                                        return;
                                    }

                                    setBaseUrl(text);
                                },
                            })
                        }
                    />
                </>
            )}

            <Text
                style={{
                    fontFamily: 'Nunito400',
                    fontSize: 14,
                    color: '#263238',
                }}
            >
                Push Data Periodic (in minutes)
            </Text>
            <DropdownMenu
                leftPosition={16}
                useTriggerWidth={true}
                trigger={<DropDownTrigger taskDelay={taskDelay ?? '60'} />}
                children={
                    <DropDownChildren
                        delayList={delayList}
                        setTaskDelay={async (value: string) => {
                            setTaskDelay(value);
                            setDropdownVisible(false);

                            showToast({
                                title: 'Push Data Periodic changed!',
                                type: 'success',
                            });

                            if (!isLogin) return;

                            if (Platform.OS === 'android') {
                                HCGateway.cancelPeriodicBackgroundWorker();

                                HCGateway.startPeriodicBackgroundWorker(
                                    Number(value)
                                );
                            }

                            if (Platform.OS === 'ios') {
                                unregisterBackgroundFetchAsync();

                                registerBackgroundFetchAsync();
                            }
                        }}
                    />
                }
                visible={dropdownVisible}
                handleClose={() => setDropdownVisible(false)}
                handleOpen={() => setDropdownVisible(true)}
            />
        </View>
    );
}

const DropDownChildren = ({
    delayList,
    setTaskDelay,
}: {
    delayList: number[];
    setTaskDelay: (value: string) => void;
}) => {
    return (
        <FlatList
            data={delayList}
            renderItem={({ item, index }) => (
                <TouchableOpacity onPress={() => setTaskDelay(item.toString())}>
                    <Text
                        style={{
                            fontSize: 14,
                            fontFamily: 'Nunito400',
                            color: '#263238',
                            borderBottomColor: '#00000040',
                            borderBottomWidth:
                                index === delayList.length - 1 ? 0 : 1,
                            paddingVertical: 10,
                            paddingHorizontal: 14,
                        }}
                    >
                        {item}
                    </Text>
                </TouchableOpacity>
            )}
            contentContainerStyle={{ gap: 0, padding: 0 }}
        />
    );
};

const DropDownTrigger = ({ taskDelay }: { taskDelay: string }) => {
    return (
        <View
            style={{
                borderRadius: 6,
                borderWidth: 1,
                borderColor: '#000',
                flexDirection: 'column',
                justifyContent: 'center',
                height: 50,
                paddingHorizontal: 16,
            }}
        >
            <Text
                style={{
                    fontFamily: 'Nunito500',
                    fontSize: 16,
                    color: '#263238',
                }}
            >
                {taskDelay}
            </Text>
        </View>
    );
};
