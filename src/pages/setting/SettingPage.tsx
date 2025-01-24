import {
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { debounceTextChange, delay } from '../../utils/utils';

import { CommonActions } from '@react-navigation/native';
import { DEFAULT_BASE_URL } from '../../utils/constant';
import DropdownMenu from '../../component/DropdownMenu';
import HCGateway from '../../utils/HCGateway';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { RootStackParamList } from '../../../type';
import Toast from 'react-native-toast-message';
import { useAuth } from '../AuthContext';
import useSetting from './useSetting';

interface LoginProps
    extends NativeStackScreenProps<RootStackParamList, 'Setting'> {}

export default function SettingPage({ navigation }: LoginProps) {
    const { setBaseUrl, baseUrl, isLogin, logout } = useAuth();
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
                                    Toast.show({
                                        type: 'success',
                                        text1: 'Base URL saved!',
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
                trigger={<DropDownTrigger taskDelay={taskDelay ?? '60'} />}
                children={
                    <DropDownChildren
                        delayList={delayList}
                        setTaskDelay={async (value: string) => {
                            setTaskDelay(value);
                            setDropdownVisible(false);
                            Toast.show({
                                type: 'success',
                                text1: 'Push Data Periodic changed!',
                            });

                            if (isLogin) {
                                HCGateway.cancelPeriodicBackgroundWorker();

                                await delay(1000 * 10);

                                HCGateway.startPeriodicBackgroundWorker(
                                    Number(value)
                                );
                            }
                        }}
                    />
                }
                visible={dropdownVisible}
                handleClose={() => setDropdownVisible(false)}
                handleOpen={() => setDropdownVisible(true)}
            />

            {isLogin && (
                <TouchableOpacity
                    onPress={() =>
                        logout(() => {
                            navigation.dispatch(
                                CommonActions.reset({
                                    index: 0,
                                    routes: [{ name: 'Login' }],
                                })
                            );
                        })
                    }
                    style={{ marginTop: 14 }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            height: 50,
                            paddingHorizontal: 16,
                            width: '100%',
                            backgroundColor: '#B33B3B',
                            borderRadius: 6,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 18,
                                color: '#fff',
                                textAlign: 'center',
                                fontFamily: 'Nunito700',
                            }}
                        >
                            Logout
                        </Text>
                    </View>
                </TouchableOpacity>
            )}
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
