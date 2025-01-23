import { Dimensions, Image, View } from 'react-native';

import React from 'react';
import { SkeletonLoader } from '../../../component/SkeletonLoader';

export default function EventLoading() {
    const screen = Dimensions.get('screen');

    return (
        <View
            style={{
                marginTop: 12,
                flexDirection: 'column',
                alignItems: 'center',
            }}
        >
            <SkeletonLoader width={screen.width * 0.5} height={20} />
            <SkeletonLoader
                width={screen.width * 0.35}
                height={14}
                marginTop={4}
            />

            <Image
                source={require('../../../../assets/icons/material-symbols_crown.png')}
                style={{
                    width: screen.width * 0.15,
                    height: screen.width * 0.12,
                    marginTop: 20,
                }}
            />

            <SkeletonLoader
                width={screen.width * 0.35}
                height={40}
                borderRadius={6}
                marginTop={4}
            />
            <SkeletonLoader
                width={screen.width * 0.35}
                height={14}
                marginTop={4}
            />
        </View>
    );
}
