import { Modal, Text, TouchableOpacity, View } from 'react-native';

type TrackingPermissionsDialogProps = {
    visible: boolean;
    onClose: () => void;
    onAllow: () => void;
};

export default function TrackingPermissionsDialog({
    visible,
    onClose,
    onAllow,
}: TrackingPermissionsDialogProps) {
    return (
        <Modal
            transparent
            animationType='fade'
            visible={visible}
            onRequestClose={onClose} // Handles back button press on Android
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <View
                    style={{
                        width: 300,
                        backgroundColor: '#fff',
                        paddingTop: 8,
                        borderRadius: 10,
                    }}
                >
                    <Text
                        style={{
                            fontFamily: 'Nunito700',
                            paddingHorizontal: 12,
                            fontSize: 18,
                            textAlign: 'center',
                        }}
                    >
                        FitConnect Needs Your Permission to Track Activity
                    </Text>
                    <Text
                        style={{
                            fontFamily: 'Nunito400',
                            fontSize: 16,
                            paddingHorizontal: 12,
                            marginTop: 8,
                        }}
                    >{`To help you track your fitness progress, FitConnect needs access to:
✅ Steps – To measure your daily activity levels.
✅ Distance – To track how far you’ve moved.
✅ Speed – To provide insights on your pace.`}</Text>
                    <Text
                        style={{
                            fontFamily: 'Nunito400',
                            fontSize: 16,
                            paddingHorizontal: 12,
                            marginTop: 4,
                        }}
                    >
                        We do not share your data with third parties, and all
                        information stays private.
                    </Text>
                    <Text
                        style={{
                            fontFamily: 'Nunito400',
                            fontSize: 16,
                            paddingHorizontal: 12,
                            marginTop: 4,
                        }}
                    >
                        Tap "Allow" on the next screen to enable activity
                        tracking.
                    </Text>
                    <View
                        style={{
                            backgroundColor: '#E6E6E6',
                            height: 1,
                            width: '100%',
                            marginTop: 8,
                        }}
                    />
                    <View
                        style={{
                            flexDirection: 'row',
                            width: '100%',
                        }}
                    >
                        <TouchableOpacity style={{ flex: 1 }} onPress={onClose}>
                            <Text
                                style={{
                                    fontFamily: 'Nunito600',
                                    fontSize: 16,
                                    textAlign: 'center',
                                    paddingVertical: 8,
                                }}
                            >
                                Close
                            </Text>
                        </TouchableOpacity>
                        <View
                            style={{
                                height: '100%',
                                width: 1,
                                backgroundColor: '#E6E6E6',
                            }}
                        />
                        <TouchableOpacity style={{ flex: 1 }} onPress={onAllow}>
                            <Text
                                style={{
                                    fontFamily: 'Nunito600',
                                    fontSize: 16,
                                    textAlign: 'center',
                                    paddingVertical: 8,
                                }}
                            >
                                Allow
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
