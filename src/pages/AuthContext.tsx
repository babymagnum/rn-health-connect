import { createContext, useContext, type PropsWithChildren } from 'react';
import { useStorageState } from '../utils/hooks/useStorageState';
import {
    BASE_URL_KEY,
    BODY_TEMP_LAST_SYNC_KEY,
    DISTANCE_LAST_SYNC_KEY,
    HEART_RATE_LAST_SYNC_KEY,
    HEIGHT_LAST_SYNC_KEY,
    IS_LOGIN_KEY,
    REFF_KEY,
    SPEED_LAST_SYNC_KEY,
    STEPS_CADENCE_LAST_SYNC_KEY,
    STEPS_LAST_SYNC_KEY,
    TOKEN_KEY,
    WEIGHT_LAST_SYNC_KEY,
} from '../utils/constant';
import { Platform, View } from 'react-native';
import { deleteItemAsync } from 'expo-secure-store';
import Toast from 'react-native-toast-message';
import HCGateway from '../utils/HCGateway';

type TAuthContext = {
    isLogin: boolean | null;
    baseUrl: string | null;
    setIsLogin: (value: string | null) => Promise<void>;
    setBaseUrl: (value: string | null) => Promise<void>;
    logout: (onSuccessLogout: () => void) => void;
};

const AuthContext = createContext<TAuthContext | null>(null);

export function useAuth() {
    const value = useContext(AuthContext);

    if (!value) {
        throw new Error('useAuth must be used inside an <AuthProvider />');
    }

    return value;
}

export function AuthProvider({ children }: PropsWithChildren) {
    const [[loadingIsLogin, isLogin], setIsLogin] =
        useStorageState(IS_LOGIN_KEY);
    const [[loadingBaseUrl, baseUrl], setBaseUrl] =
        useStorageState(BASE_URL_KEY);

    if (loadingIsLogin || loadingBaseUrl) return <View />;

    return (
        <AuthContext.Provider
            value={{
                setBaseUrl: async (value: string | null) => {
                    await setBaseUrl(value);
                },
                setIsLogin: async (value: string | null) => {
                    await setIsLogin(value);
                },
                isLogin: isLogin === 'true',
                baseUrl: baseUrl,
                logout: async (onSuccessLogout: () => void) => {
                    // remove last sync related
                    await deleteItemAsync(BODY_TEMP_LAST_SYNC_KEY);
                    await deleteItemAsync(DISTANCE_LAST_SYNC_KEY);
                    await deleteItemAsync(HEART_RATE_LAST_SYNC_KEY);
                    await deleteItemAsync(HEIGHT_LAST_SYNC_KEY);
                    await deleteItemAsync(SPEED_LAST_SYNC_KEY);
                    await deleteItemAsync(STEPS_LAST_SYNC_KEY);
                    await deleteItemAsync(STEPS_CADENCE_LAST_SYNC_KEY);
                    await deleteItemAsync(WEIGHT_LAST_SYNC_KEY);

                    await deleteItemAsync(TOKEN_KEY);
                    await deleteItemAsync(REFF_KEY);
                    await setIsLogin(null);

                    if (Platform.OS === 'android') {
                        HCGateway.cancelPeriodicBackgroundWorker();
                    }

                    Toast.show({
                        type: 'success',
                        text1: 'Logged out successfully',
                    });

                    onSuccessLogout();
                },
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
