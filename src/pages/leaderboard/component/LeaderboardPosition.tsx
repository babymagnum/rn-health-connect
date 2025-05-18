import React from 'react';
import { Dimensions, Image, Text, View } from 'react-native';
import { capitalizeWords, scaleFontSize } from '../../../utils/utils';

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
                return screen.height * 0.035;
            default:
                return screen.height * 0.07;
        }
    }

    function rankMarginTop() {
        switch (position) {
            case 'first':
                return -(screen.height * 0.045);
            case 'second':
                return -(screen.height * 0.0475);
            default:
                return -(screen.height * 0.0475);
        }
    }

    function rankAspectRatio() {
        switch (position) {
            case 'first':
                return 0.3;
            case 'second':
                return 0.325;
            default:
                return 0.325;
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

            <Text
                style={{
                    color: '#fff',
                    backgroundColor: '#2F8D00',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginTop: 8,
                    fontFamily: 'Rubik500',
                    fontSize: scaleFontSize(22),
                }}
            >
                {new Intl.NumberFormat('en-US').format(point)}
            </Text>

            <Image
                source={rankImages[position]}
                style={{
                    resizeMode: 'contain',
                    aspectRatio: rankAspectRatio(),
                    marginTop: rankMarginTop(),
                    marginRight: position === 'second' ? -12 : 0,
                    marginLeft: position === 'third' ? -11 : 0,
                }}
            />
        </View>
    );
}

export default LeaderboardPosition;
