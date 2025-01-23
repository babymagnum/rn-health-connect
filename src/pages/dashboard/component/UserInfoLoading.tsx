import { Dimensions, View } from 'react-native';

import React from 'react';
import { SkeletonLoader } from '../../../component/SkeletonLoader';

export default function UserInfoLoading() {
    const screen = Dimensions.get('screen');

    return (
        <View
            style={{
                flexDirection: 'column',
                flex: 1,
                marginTop: 8,
            }}
        >
            <SkeletonLoader width={screen.width * 0.5} height={24} />
            <SkeletonLoader
                width={screen.width * 0.45}
                height={14}
                marginTop={4}
            />
            <SkeletonLoader
                width={screen.width * 0.25}
                height={14}
                marginTop={4}
            />
        </View>
    );
}
