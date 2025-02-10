import {
    Modal,
    Platform,
    StyleSheet,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';

type DropdownMenuProps = {
    visible: boolean;
    handleClose: () => void;
    handleOpen: () => void;
    trigger: React.ReactNode;
    children: React.ReactNode;
    leftPosition?: number;
    rightPosition?: number;
    dropdownWidth?: number;
    useTriggerWidth?: boolean;
};

export default function DropdownMenu({
    visible,
    handleOpen,
    handleClose,
    trigger,
    children,
    leftPosition,
    rightPosition,
    dropdownWidth,
    useTriggerWidth = false,
}: DropdownMenuProps) {
    const triggerRef = useRef<View>(null);
    const defaultContentRef = useRef<View>(null);
    const [position, setPosition] = useState({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
    });

    const [defaultContentWidth, setDefaultContentWidth] = useState<
        number | undefined
    >();

    useEffect(() => {
        if (triggerRef.current && visible) {
            triggerRef.current.measure((fx, fy, width, height, px, py) => {
                setPosition({
                    x: px,
                    y: py,
                    width: width,
                    height: height,
                });
            });
        }
    }, [visible]);

    useEffect(() => {
        if (dropdownWidth) {
            setDefaultContentWidth(dropdownWidth);
        }
    }, []);

    return (
        <View>
            <TouchableWithoutFeedback onPress={handleOpen}>
                <View ref={triggerRef}>{trigger}</View>
            </TouchableWithoutFeedback>
            {visible && (
                <Modal
                    transparent={true}
                    visible={visible}
                    animationType='fade'
                    onRequestClose={handleClose}
                >
                    <TouchableWithoutFeedback onPress={handleClose}>
                        <View style={styles.modalOverlay}>
                            <View
                                ref={defaultContentRef}
                                style={[
                                    styles.menu,
                                    {
                                        top:
                                            (Platform.OS === 'android'
                                                ? position.y
                                                : position.y +
                                                  position.height) + 4,
                                        left: rightPosition
                                            ? undefined
                                            : leftPosition ??
                                              position.x - position.width,
                                        right: rightPosition,
                                        width: useTriggerWidth
                                            ? position.width
                                            : defaultContentWidth,
                                    },
                                ]}
                            >
                                {children}
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    menu: {
        position: 'absolute',
        width: 80,
        backgroundColor: 'white',
        borderRadius: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    menuOption: {
        padding: 5,
    },
});
