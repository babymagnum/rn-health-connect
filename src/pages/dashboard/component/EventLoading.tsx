import { Dimensions, View } from 'react-native';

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
            <SkeletonLoader
                width={screen.width * 0.75}
                height={screen.height * 0.35}
                borderRadius={4}
            />
            <SkeletonLoader
                width={screen.width * 0.5}
                height={20}
                marginTop={12}
            />
            <SkeletonLoader
                width={screen.width * 0.35}
                height={14}
                marginTop={4}
            />
        </View>
    );
}
