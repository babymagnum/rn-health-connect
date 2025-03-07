import { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, Text, View } from 'react-native';
import WebView from 'react-native-webview';
import { UiState } from '../../utils/types/UiState';
import { SkeletonLoader } from '../../component/SkeletonLoader';
import CustomError from '../../component/CustomError';

export default function PrimaChatPage() {
    const [state, setState] = useState<UiState>(UiState.IDLE);
    const [isKeyboardShow, setIsKeyboardShow] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const webRef = useRef<WebView>(null);

    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            'keyboardDidShow',
            (e) => {
                setIsKeyboardShow(true);
                setKeyboardHeight(e.endCoordinates.height);
            }
        );

        const keyboardHideListener = Keyboard.addListener(
            'keyboardDidHide',
            (e) => {
                setIsKeyboardShow(false);
                setKeyboardHeight(0);
            }
        );

        // Clean up listeners when component unmounts
        return () => {
            keyboardShowListener.remove();
            keyboardHideListener.remove();
        };
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            {state === UiState.LOADING && <ChatLoading />}
            {state === UiState.ERROR && (
                <CustomError
                    error='Failed to load chatbot'
                    onRetry={() => webRef.current?.reload()}
                />
            )}
            <WebView
                ref={webRef}
                originWhitelist={['*']}
                source={{
                    uri: `https://dify.cpp.co.id/chatbot/4YyBk1OUHYyc9xPq`,
                }}
                javaScriptEnabled={true}
                onError={(syntheticEvent) => {
                    setState(UiState.ERROR);
                }}
                style={{
                    marginBottom: isKeyboardShow ? keyboardHeight : undefined,
                }}
                domStorageEnabled={true}
                scrollEnabled={false}
                nestedScrollEnabled={true}
                pullToRefreshEnabled={true}
                onLoadProgress={(event) => {
                    event.nativeEvent.progress < 1 && setState(UiState.LOADING);
                }}
                onLoadEnd={(event) => {
                    setState(
                        event.nativeEvent.loading
                            ? UiState.LOADING
                            : UiState.IDLE
                    );
                }}
            />
        </View>
    );
}

function ChatLoading() {
    const screen = Dimensions.get('screen');

    return (
        <View
            style={{
                flexDirection: 'column',
                width: '100%',
                height: '100%',
                flex: 1,
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 10,
            }}
        >
            {/* chat content */}
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    marginHorizontal: 16,
                }}
            >
                {/* item 1 */}
                <View
                    style={{
                        flexDirection: 'row',
                        gap: 16,
                        width: '100%',
                        marginTop: 16,
                        justifyContent: 'flex-end',
                    }}
                >
                    <SkeletonLoader
                        width={screen.width * 0.4}
                        height={screen.height * 0.05}
                        borderRadius={10}
                    />
                    <SkeletonLoader
                        width={screen.width * 0.1}
                        height={screen.width * 0.1}
                    />
                </View>
                {/* item 2 */}
                <View
                    style={{
                        flexDirection: 'row',
                        marginTop: 16,
                        width: '100%',
                        gap: 16,
                    }}
                >
                    <SkeletonLoader
                        width={screen.width * 0.1}
                        height={screen.width * 0.1}
                    />
                    <SkeletonLoader
                        width={screen.width * 0.5}
                        height={screen.height * 0.05}
                        borderRadius={10}
                    />
                </View>
            </View>
            {/* footer */}
            <View
                style={{
                    flexDirection: 'row',
                    width: '100%',
                    paddingHorizontal: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 8,
                }}
            >
                <SkeletonLoader
                    width={screen.width - 32}
                    height={screen.height * 0.05}
                    borderRadius={10}
                />
            </View>
        </View>
    );
}
