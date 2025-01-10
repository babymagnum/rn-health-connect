import {
    createContext,
    useContext,
    useMemo,
    type PropsWithChildren,
} from 'react';
import { useStorageState } from '../utils/hooks/useStorageState';
import { BASE_URL_KEY, LOGIN_KEY } from '../utils/constant';
import { View } from 'react-native';
import axios, { AxiosInstance } from 'axios';
import {
    onRequest,
    onErrorResponse,
    onResponse,
} from '../utils/networking/axios-logger';

type TAuthContext = {
    token: string | null;
    baseUrl: string | null;
    setToken: (value: string | null) => Promise<void>;
    setBaseUrl: (value: string | null) => Promise<void>;
    axiosInstance: AxiosInstance;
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
    const [[loading, token], setToken] = useStorageState(LOGIN_KEY);
    const [[loadingBaseUrl, baseUrl], setBaseUrl] =
        useStorageState(BASE_URL_KEY);

    const axiosInstance = useMemo(() => {
        const instance = axios.create({
            baseURL: baseUrl ?? 'https://expressjs-lovely-family.vercel.app',
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (token) {
            instance.defaults.headers.Authorization = `Bearer ${token}`;
        } else {
            delete instance.defaults.headers.Authorization;
        }

        instance.interceptors.request.use(onRequest, onErrorResponse);
        instance.interceptors.response.use(onResponse, onErrorResponse);

        return instance;
    }, [token, baseUrl]);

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
                baseUrl: baseUrl,
                axiosInstance: axiosInstance,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
