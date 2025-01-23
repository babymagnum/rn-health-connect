import { Animated, StyleSheet } from 'react-native';
import React, { useEffect, useRef } from 'react';

type TSkeletonLoaderProps = {
    width: number;
    height: number;
    borderRadius?: number;
    marginTop?: number;
};

export const SkeletonLoader = ({
    width,
    marginTop,
    borderRadius,
    height,
}: TSkeletonLoaderProps) => {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();

        // Cleanup animation on unmount
        return () => animation.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                {
                    width,
                    height,
                    borderRadius: borderRadius ?? 1000,
                    marginTop,
                    opacity,
                },
            ]}
        />
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    skeleton: {
        backgroundColor: '#e0e0e0',
    },
});
