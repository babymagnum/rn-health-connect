import { Dimensions, FlatList, Image, Text, View } from 'react-native';
import { format, parseISO } from 'date-fns';

import LeaderboardPosition from './component/LeaderboardPosition';
import ListLeaderboardItem from './component/ListLeaderboardItem';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { RootStackParamList } from '../../../type';
import { scaleFontSize } from '../../utils/utils';

interface LeaderboardProps
    extends NativeStackScreenProps<RootStackParamList, 'Leaderboard'> {}

function LeaderboardPage({ navigation, route }: LeaderboardProps) {
    const { eventName, startDate, endDate, top10, isInSameYear } = route.params;
    const screen = Dimensions.get('screen');

    return (
        <View
            style={{
                flexDirection: 'column',
                flex: 1,
                backgroundColor: '#E0EFE1',
            }}
        >
            {/* header */}
            <View
                style={{
                    flexDirection: 'row',
                    paddingHorizontal: 24,
                    marginTop: 16,
                    alignItems: 'flex-start',
                }}
            >
                <View
                    style={{
                        flexDirection: 'column',
                        justifyContent: 'flex-start',
                        flex: 1,
                    }}
                >
                    <Text
                        style={{
                            fontFamily: 'Rubik800Italic',
                            fontSize: scaleFontSize(28),
                            color: '#E30057',
                        }}
                    >
                        {eventName.toUpperCase()}
                    </Text>
                    <Text
                        style={{
                            fontFamily: 'Rubik500',
                            fontSize: scaleFontSize(28),
                            color: '#143D00',
                        }}
                    >
                        Monthly Update
                    </Text>
                </View>
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-end',
                        flex: 1,
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            gap: 4,
                            alignItems: 'center',
                            backgroundColor: '#2F8D00',
                            borderRadius: 10,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                        }}
                    >
                        <Image
                            source={require('../../../assets/icons/ic-trophy.png')}
                            style={{ width: 14, height: 14 }}
                        />
                        <Text
                            style={{
                                fontFamily: 'Rubik500',
                                fontSize: scaleFontSize(16),
                                color: '#fff',
                            }}
                        >
                            {format(
                                parseISO(startDate),
                                `d MMMM${isInSameYear ? '' : ' yyyy'}`
                            )}{' '}
                            - {format(parseISO(endDate), `d MMMM yyyy`)}
                        </Text>
                    </View>
                </View>
            </View>

            <View
                style={{
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    flex: 1,
                }}
            >
                {/* position */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        paddingHorizontal: 48,
                        // position: 'absolute',
                        // zIndex: 1,
                        gap: 10,
                    }}
                >
                    <LeaderboardPosition
                        position={'second'}
                        name={top10[1].nama ?? ''}
                        point={top10[1].value ?? 0}
                    />
                    <LeaderboardPosition
                        position={'first'}
                        name={top10[0].nama ?? ''}
                        point={top10[0].value ?? 0}
                    />
                    <LeaderboardPosition
                        position={'third'}
                        name={top10[2].nama ?? ''}
                        point={top10[2].value ?? 0}
                    />
                </View>

                <View
                    style={{
                        width: '100%',
                        flex: 1,
                        marginTop: -(screen.width * 0.35),
                        // height: screen.width * 0.7,
                        // position: 'absolute',
                        // zIndex: 2,
                        // bottom: 0,
                        alignItems: 'center',
                    }}
                >
                    <Image
                        source={require('../../../assets/icons/ic-leaderboard-bg.png')}
                        style={{
                            width: screen.width - 52,
                            resizeMode: 'stretch',
                            height: '100%',
                            position: 'absolute',
                            zIndex: 1,
                        }}
                    />
                    <View
                        style={{
                            position: 'absolute',
                            zIndex: 2,
                            flex: 1,
                            width: '100%',
                            height: '100%',
                        }}
                    >
                        <FlatList
                            data={top10.slice(3)}
                            renderItem={({ item }) => (
                                <ListLeaderboardItem data={item} />
                            )}
                            contentContainerStyle={{
                                alignItems: 'center',
                                justifyContent: 'flex-start',
                                paddingBottom: 16,
                                paddingHorizontal: 48,
                                gap: 16,
                            }}
                            style={{
                                marginTop: 32,
                            }}
                            keyExtractor={(item) => item.nik ?? ''}
                        />
                    </View>
                </View>
            </View>
        </View>
    );
}

export default LeaderboardPage;
