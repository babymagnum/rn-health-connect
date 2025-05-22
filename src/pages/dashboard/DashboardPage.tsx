import {
    Dimensions,
    Image,
    Platform,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import React, { useCallback, useState } from 'react';
import {
    delay,
    formatDate,
    getComponentSize,
    scaleFontSize,
    showToast,
} from '../../utils/utils';
import {
    getTrackingPermissionsAsync,
    requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';

import Checkbox from 'expo-checkbox';
import { CommonActions } from '@react-navigation/native';
import CustomError from '../../component/CustomError';
import DropdownMenu from '../../component/DropdownMenu';
import EventLoading from './component/EventLoading';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../type';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sync } from '../../utils/services/hc-services';
import { syncIos } from '../../utils/services/ios-hc-services';
import { useAuth } from '../AuthContext';
import useDashboard from './useDashboard';

interface DashboardProps
    extends NativeStackScreenProps<RootStackParamList, 'Dashboard'> {}

export default function DashboardPage({ navigation }: DashboardProps) {
    const { logout } = useAuth();
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const {
        lastSync,
        nik,
        email,
        name,
        eventQuery: event,
        toggleAllowStepIos,
        allowStepIos,
    } = useDashboard();
    const screen = Dimensions.get('screen');

    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);

        if (Platform.OS === 'android') {
            sync();
        }

        if (Platform.OS === 'ios') {
            syncIos();
        }

        await event.refetch();

        setRefreshing(false);
    }, []);

    const handleAllowTracking = async () => {
        const lastStatus = await getTrackingPermissionsAsync();

        if (lastStatus.status === 'granted') {
            toggleAllowStepIos();
            return;
        }

        if (lastStatus.status === 'denied') {
            setDropdownVisible(false);
            showToast({
                title: 'App tracking permission denied',
                message: 'Please enable tracking permission in settings',
                type: 'error',
            });
            return;
        }

        // status === undetermined / user has not yet made a choice
        // show permission dialog

        const status = await requestTrackingPermissionsAsync();

        if (status.status === 'granted') {
            toggleAllowStepIos();
        } else {
            setDropdownVisible(false);

            showToast({
                title: 'App tracking permission denied',
                type: 'error',
                message: 'Please enable tracking permission in settings',
            });
        }
    };

    return (
        <View
            style={{
                backgroundColor: '#fff',
                flex: 1,
            }}
        >
            {/* top background */}
            <Image
                source={require('../../../assets/icons/dashboard-top.png')}
                resizeMode='stretch'
                style={{
                    width: screen.width,
                    height: getComponentSize(screen.width * 0.35),
                    position: 'absolute',
                    resizeMode: 'stretch',
                    zIndex: 0,
                }}
            />

            {/* content */}
            <SafeAreaView
                style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    zIndex: 1,
                }}
                edges={['bottom', 'top']}
            >
                <View
                    style={{
                        flexDirection: 'column',
                        flex: 1,
                    }}
                >
                    {/* top content */}
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'flex-start',
                            paddingHorizontal: 16,
                            paddingTop: screen.width * 0.015,
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'column',
                                flex: 1,
                            }}
                        >
                            <Text
                                numberOfLines={1}
                                ellipsizeMode='tail'
                                style={{
                                    fontFamily: 'Nunito700',
                                    fontSize: scaleFontSize(24),
                                    color: '#263238',
                                }}
                            >
                                Hallo {name ?? 'Anonymous'}!
                            </Text>
                            <Text
                                style={{
                                    fontFamily: 'Nunito400',
                                    fontSize: scaleFontSize(13),
                                    color: '#263238',
                                }}
                            >
                                {email}
                            </Text>
                            <Text
                                style={{
                                    fontFamily: 'Nunito400',
                                    fontSize: scaleFontSize(13),
                                    color: '#263238',
                                }}
                            >
                                {nik}
                            </Text>
                        </View>

                        <DropdownMenu
                            rightPosition={16}
                            visible={dropdownVisible}
                            handleClose={() => setDropdownVisible(false)}
                            handleOpen={() => setDropdownVisible(true)}
                            trigger={
                                <Image
                                    source={require('../../../assets/icons/gear.png')}
                                    style={{
                                        width: 20,
                                        height: 20,
                                        marginTop: 8,
                                    }}
                                />
                            }
                            children={
                                <View
                                    style={{
                                        flexDirection: 'column',
                                    }}
                                >
                                    {/* Setting */}
                                    <TouchableOpacity
                                        onPress={() => {
                                            navigation.navigate('Setting');
                                            setDropdownVisible(false);
                                        }}
                                    >
                                        <Text
                                            style={{
                                                fontFamily: 'Nunito500',
                                                fontSize: scaleFontSize(14),
                                                color: '#263238',
                                                paddingVertical: 8,
                                                paddingHorizontal: 14,
                                            }}
                                        >
                                            Setting
                                        </Text>
                                    </TouchableOpacity>
                                    <View
                                        style={{
                                            height: 1,
                                            width: '100%',
                                            backgroundColor: '#E6E6E6',
                                        }}
                                    />
                                    {/* Allow iOS */}
                                    {Platform.OS === 'ios' && (
                                        <>
                                            <TouchableOpacity
                                                onPress={handleAllowTracking}
                                            >
                                                <View
                                                    style={{
                                                        flexDirection: 'row',
                                                        alignItems:
                                                            'flex-start',
                                                        paddingHorizontal: 14,
                                                        paddingVertical: 8,
                                                        gap: 8,
                                                    }}
                                                >
                                                    <Text
                                                        style={{
                                                            fontFamily:
                                                                'Nunito500',
                                                            fontSize:
                                                                scaleFontSize(
                                                                    14
                                                                ),
                                                            color: '#263238',
                                                        }}
                                                    >
                                                        {`Allow Fitness\nTracking `}
                                                    </Text>
                                                    <Checkbox
                                                        style={{
                                                            borderRadius: 4,
                                                        }}
                                                        value={
                                                            (allowStepIos ??
                                                                'false') ===
                                                            'true'
                                                        }
                                                        onValueChange={(_) =>
                                                            handleAllowTracking()
                                                        }
                                                        color={'#000'}
                                                    />
                                                </View>
                                            </TouchableOpacity>
                                            <View
                                                style={{
                                                    height: 1,
                                                    width: '100%',
                                                    backgroundColor: '#E6E6E6',
                                                }}
                                            />
                                        </>
                                    )}
                                    {/* Logout */}
                                    <TouchableOpacity
                                        onPress={async () => {
                                            setDropdownVisible(false);

                                            await delay(500);

                                            logout(() => {
                                                navigation.dispatch(
                                                    CommonActions.reset({
                                                        index: 0,
                                                        routes: [
                                                            {
                                                                name: 'Login',
                                                            },
                                                        ],
                                                    })
                                                );
                                            });
                                        }}
                                    >
                                        <Text
                                            style={{
                                                paddingVertical: 8,
                                                paddingHorizontal: 14,
                                                fontFamily: 'Nunito500',
                                                fontSize: scaleFontSize(14),
                                                color: '#B33B3B',
                                            }}
                                        >
                                            Logout
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            }
                        />
                    </View>

                    {/* mid content */}
                    <ScrollView
                        contentContainerStyle={{
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexGrow: 1,
                            paddingVertical: 16,
                        }}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                            />
                        }
                    >
                        {(event.isLoading || event.isRefetching) && (
                            <EventLoading />
                        )}

                        {(event.isError || event.isRefetchError) &&
                            !event.isRefetching && (
                                <CustomError
                                    onRetry={() => event.refetch()}
                                    style={{ marginTop: 12 }}
                                />
                            )}

                        {/* any event */}
                        {event.data?.event &&
                            !event.isRefetchError &&
                            !event.isError &&
                            !event.isLoading &&
                            !event.isRefetching && (
                                <>
                                    <Image
                                        source={require('../../../assets/icons/event.png')}
                                        resizeMode='contain'
                                        style={{
                                            width: screen.width * 0.75,
                                            height: screen.width * 0.6,
                                        }}
                                    />

                                    <Text
                                        style={{
                                            fontFamily: 'Nunito700',
                                            fontSize: scaleFontSize(17),
                                            color: '#263238',
                                            marginTop: 12,
                                        }}
                                    >
                                        {event.data?.event?.eventname ?? '-'}
                                    </Text>

                                    <Text
                                        style={{
                                            fontFamily: 'Nunito400',
                                            fontSize: scaleFontSize(11),
                                            color: '#263238',
                                        }}
                                    >
                                        {formatDate(
                                            event.data?.event?.startdate ?? ''
                                        )}{' '}
                                        -{' '}
                                        {formatDate(
                                            event.data?.event?.enddate ?? ''
                                        )}
                                    </Text>

                                    <Image
                                        source={require('../../../assets/icons/material-symbols_crown.png')}
                                        style={{
                                            width: screen.width * 0.16,
                                            height: screen.width * 0.13,
                                            marginTop: 20,
                                        }}
                                    />

                                    <Text
                                        style={{
                                            fontFamily: 'Nunito700',
                                            fontSize: scaleFontSize(48),
                                            color: '#263238',
                                        }}
                                    >
                                        {`${event.data?.info?.rank ?? 0}`}/
                                        {`${
                                            event.data?.info?.totalmember ?? 0
                                        }`}
                                    </Text>
                                    <Text
                                        style={{
                                            fontFamily: 'Nunito300',
                                            fontSize: scaleFontSize(11),
                                            color: '#263238',
                                            marginTop: -8,
                                        }}
                                    >
                                        Participants
                                    </Text>

                                    {(event.data?.quotes ?? '') !== '' && (
                                        <Text
                                            numberOfLines={3}
                                            ellipsizeMode='tail'
                                            style={{
                                                fontFamily: 'Nunito400Italic',
                                                fontSize: scaleFontSize(15),
                                                color: '#263238',
                                                marginTop: 16,
                                                paddingHorizontal: 16,
                                                textAlign: 'center',
                                            }}
                                        >
                                            {event.data?.quotes ?? ''}
                                        </Text>
                                    )}
                                </>
                            )}

                        {/* no event */}
                        {!event.isLoading &&
                            !event.isError &&
                            !event.data?.event && (
                                <>
                                    <Image
                                        source={require('../../../assets/icons/no-event.png')}
                                        resizeMode='contain'
                                        style={{
                                            width: screen.width * 0.75,
                                            height: screen.width * 0.7,
                                        }}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'Nunito700',
                                            fontSize: scaleFontSize(17),
                                            color: '#263238',
                                            marginTop: 12,
                                        }}
                                    >
                                        {event.data?.title ?? ''}
                                    </Text>
                                    <Text
                                        style={{
                                            fontFamily: 'Nunito400',
                                            fontSize: scaleFontSize(11),
                                            color: '#263238',
                                        }}
                                    >
                                        {event.data?.subtitle ?? ''}
                                    </Text>
                                </>
                            )}
                    </ScrollView>

                    {/* bottom */}
                    <View
                        style={{
                            flexDirection: 'column',
                            paddingHorizontal: 16,
                            marginBottom: 16,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: scaleFontSize(11),
                                fontFamily: 'Nunito200',
                                color: '#263238',
                                textAlign: 'center',
                            }}
                        >
                            Last updated data at {lastSync ?? '-'}
                        </Text>

                        <TouchableOpacity
                            onPress={async () => {
                                event.refetch();

                                if (Platform.OS === 'android') {
                                    sync();
                                }

                                if (Platform.OS === 'ios') {
                                    syncIos();
                                }
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: 'row',
                                    height: 50,
                                    marginTop: 6,
                                    paddingHorizontal: 16,
                                    width: '100%',
                                    backgroundColor: '#64AE67',
                                    borderRadius: 6,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: scaleFontSize(17),
                                        color: '#fff',
                                        textAlign: 'center',
                                        fontFamily: 'Nunito700',
                                    }}
                                >
                                    Sync Now
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>

            {(event.data?.info?.top10 ?? []).length > 0 && (
                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        top: getComponentSize(screen.width * 0.2),
                        right: 20,
                        zIndex: 2,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onPress={() => {
                        const isInSameYear =
                            event.data?.event?.startdate?.split('-')[0] ===
                            event.data?.event?.enddate?.split('-')[0];

                        navigation.navigate('Leaderboard', {
                            eventName: event.data?.event?.eventname ?? '',
                            startDate: event.data?.event?.startdate ?? '',
                            endDate: event.data?.event?.enddate ?? '',
                            top10: event.data?.info?.top10 ?? [],
                            isInSameYear: isInSameYear,
                        });
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 0,
                        }}
                    >
                        <Image
                            source={require('../../../assets/icons/ic-leaderboard.png')}
                            style={{ width: 53, height: 65 }}
                        />
                        <Image
                            source={require('../../../assets/icons/ic-leaderboard-text.png')}
                            style={{
                                height: 20,
                                width: 90,
                                resizeMode: 'contain',
                            }}
                        />
                        <Image
                            source={require('../../../assets/icons/ic-klik-disini.png')}
                            style={{
                                resizeMode: 'contain',
                                width: 90,
                                marginTop: -12,
                            }}
                        />
                    </View>
                </TouchableOpacity>
            )}

            {/* This feature is not ready yet, we will uncomment it when it's ready */}
            {/* <TouchableOpacity
                style={{
                    position: 'absolute',
                    bottom: 74,
                    right: 16,
                    width: 50,
                    height: 50,
                    zIndex: 2,
                    backgroundColor: '#1C64F2',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 1000,
                    shadowColor: '#000',
                    shadowOffset: {
                        width: 4,
                        height: 2,
                    },
                    shadowOpacity: 1,
                    shadowRadius: 10,
                }}
                onPress={() => navigation.navigate('PrimaChat')}
            >
                <Image
                    source={require('../../../assets/icons/ic_chatbot.png')}
                    style={{
                        width: 26,
                        height: 26,
                        tintColor: '#fff',
                    }}
                />
            </TouchableOpacity> */}
        </View>
    );
}
