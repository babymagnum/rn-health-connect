import { Dimensions, Image, Text, View } from 'react-native';
import { capitalizeWords, scaleFontSize } from '../../../utils/utils';

import React from 'react';

export type TLeaderboardPositionProps = {
    position: 'first' | 'second' | 'third';
    name: string;
    point: number;
};

function LeaderboardPosition({
    position,
    name,
    point,
}: TLeaderboardPositionProps) {
    const screen = Dimensions.get('screen');
    const rankImages = {
        first: require('../../../../assets/icons/ic-rank1.png'),
        second: require('../../../../assets/icons/ic-rank2.png'),
        third: require('../../../../assets/icons/ic-rank3.png'),
    };

    const avatarImages = {
        first: require('../../../../assets/icons/ic-leaderboard-first.png'),
        second: require('../../../../assets/icons/ic-leaderboard-second.png'),
        third: require('../../../../assets/icons/ic-leaderboard-third.png'),
    };

    function marginTop() {
        switch (position) {
            case 'first':
                return 0;
            case 'second':
                return screen.width * 0.07;
            default:
                return screen.width * 0.14;
        }
    }

    function rankMarginTop() {
        switch (position) {
            case 'first':
                return 0;
            case 'second':
                return -(screen.width * 0.085);
            default:
                return -(screen.width * 0.085);
        }
    }

    function rankAspectRatio() {
        switch (position) {
            case 'first':
                return 0.3;
            case 'second':
                return 0.33;
            default:
                return 0.33;
        }
    }

    return (
        <View
            style={{
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                flex: 1,
                marginTop: marginTop(),
            }}
        >
            <View
                style={{
                    height: 80,
                    flexDirection: 'column',
                    position: 'relative',
                    alignItems: 'center',
                }}
            >
                <Image
                    source={avatarImages[position]}
                    style={{
                        width: 56,
                        height: 56,
                        zIndex: 1,
                        position: 'absolute',
                        bottom: 0,
                    }}
                />
                {position === 'first' && (
                    <Image
                        source={require('../../../../assets/icons/ic-medal.png')}
                        style={{
                            width: 40,
                            height: 40,
                            zIndex: 2,
                        }}
                    />
                )}
            </View>

            <Text
                style={{
                    textAlign: 'center',
                    marginTop: 4,
                    fontFamily: 'Rubik700',
                    fontSize: scaleFontSize(24),
                    color: '#2F8D00',
                }}
                numberOfLines={1}
                ellipsizeMode='clip'
            >
                {capitalizeWords(name ?? '')}
            </Text>

            <View
                style={{
                    backgroundColor: '#2F8D00',
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginTop: 8,
                }}
            >
                <Text
                    style={{
                        color: '#fff',
                        fontFamily: 'Rubik500',
                        fontSize: scaleFontSize(22),
                    }}
                >
                    {new Intl.NumberFormat('en-US').format(point)}
                </Text>
            </View>

            <Image
                source={rankImages[position]}
                style={{
                    resizeMode: 'contain',
                    // aspectRatio: rankAspectRatio(),
                    marginTop: rankMarginTop(),
                    width: (screen.width - 48) * 0.3,
                    height: screen.width * 0.715,
                    marginLeft: position === 'third' ? screen.width * 0.01 : 0,
                }}
            />
        </View>
    );
}

export default LeaderboardPosition;
