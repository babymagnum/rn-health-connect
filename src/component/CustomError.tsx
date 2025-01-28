import React, { ComponentPropsWithoutRef } from 'react';
import { Text, View } from 'react-native';

import { scaleFontSize } from '../utils/utils';

type TCustomErrorProps = {
    onRetry?: () => void;
    error?: string;
} & ComponentPropsWithoutRef<typeof View>;

export default function CustomError({
    error,
    onRetry,
    ...props
}: TCustomErrorProps) {
    return (
        <View {...props}>
            <Text style={{ fontFamily: 'Nunito500', fontSize: 16 }}>
                {error ?? 'Failed to load data'},{' '}
                <Text
                    onPress={onRetry}
                    style={{
                        fontFamily: 'Nunito700',
                        fontSize: scaleFontSize(28),
                        color: '#B33B3B',
                    }}
                >
                    Retry?
                </Text>
            </Text>
        </View>
    );
}
