import { Image, Text, View } from 'react-native';
import { capitalizeWords, scaleFontSize } from '../../../utils/utils';

import React from 'react';
import { TTop10 } from '../../dashboard/types/TEventResponse';

type TListLeaderboardItemProps = {
    data: TTop10;
};

function ListLeaderboardItem({ data }: TListLeaderboardItemProps) {
    const imageAvatar = {
        male: require('../../../../assets/icons/ic-leaderboard-male.png'),
        female: require('../../../../assets/icons/ic-leaderboard-female.png'),
    };

    return (
        <View
            style={{
                flexDirection: 'row',
                gap: 16,
                backgroundColor: 'white',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 10,
                width: '100%',
                alignItems: 'center',
            }}
        >
            <View
                style={{
                    borderColor: '#E6E6E6',
                    borderWidth: 1,
                    borderRadius: 1000,
                    width: 24,
                    height: 24,
                    justifyContent: 'center',
                }}
            >
                <Text
                    style={{
                        fontSize: scaleFontSize(20),
                        fontFamily: 'Rubik500',
                        color: '#858494',
                        textAlign: 'center',
                    }}
                >
                    {data.rank ?? 0}
                </Text>
            </View>
            <Image
                source={
                    imageAvatar[
                        data.gender ?? 'male' === 'male' ? 'male' : 'female'
                    ]
                }
                style={{ width: 56, height: 56 }}
            />
            <View
                style={{
                    flexDirection: 'column',
                    flex: 1,
                    width: '100%',
                    gap: 4,
                }}
            >
                <Text
                    style={{
                        fontSize: scaleFontSize(24),
                        fontFamily: 'Rubik500',
                        color: '#0C092A',
                    }}
                >
                    {capitalizeWords(data.nama ?? '')}
                </Text>
                <Text
                    style={{
                        fontSize: scaleFontSize(22),
                        fontFamily: 'Rubik400',
                        color: '#858494',
                    }}
                >
                    {new Intl.NumberFormat('en-US').format(data.value ?? 0)}{' '}
                    points
                </Text>
            </View>
        </View>
    );
}

export default ListLeaderboardItem;
