import { createContext, useContext, type PropsWithChildren } from 'react';
import { useStorageState } from '../utils/hooks/useStorageState';
import { BASE_URL_KEY, IS_LOGIN_KEY } from '../utils/constant';
import { View } from 'react-native';
import { logout } from '../utils/utils';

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
                    await logout();

                    await setIsLogin(null);

                    onSuccessLogout();
                },
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
