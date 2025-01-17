import {
    createContext,
    useContext,
    useMemo,
    type PropsWithChildren,
} from 'react';
import { useStorageState } from '../utils/hooks/useStorageState';
import { BASE_URL_KEY, IS_LOGIN_KEY, TOKEN_KEY } from '../utils/constant';
import { View } from 'react-native';

type TAuthContext = {
    token: string | null;
    isLogin: boolean | null;
    baseUrl: string | null;
    setIsLogin: (value: string | null) => Promise<void>;
    setToken: (value: string | null) => Promise<void>;
    setBaseUrl: (value: string | null) => Promise<void>;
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
    const [[loading, token], setToken] = useStorageState(TOKEN_KEY);
    const [[loadingIsLogin, isLogin], setIsLogin] =
        useStorageState(IS_LOGIN_KEY);
    const [[loadingBaseUrl, baseUrl], setBaseUrl] =
        useStorageState(BASE_URL_KEY);

    if (loading || loadingBaseUrl) return <View />;

    return (
        <AuthContext.Provider
            value={{
                token: token,
                setToken: async (value: string | null) => {
                    await setToken(value);
                },
                setBaseUrl: async (value: string | null) => {
                    await setBaseUrl(value);
                },
                setIsLogin: async (value: string | null) => {
                    await setIsLogin(value);
                },
                isLogin: isLogin === 'true',
                baseUrl: baseUrl,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
