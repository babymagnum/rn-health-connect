import axios, {
    AxiosError,
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig,
} from 'axios';
import { getItemAsync } from 'expo-secure-store';
import { TOKEN_KEY, BASE_URL_KEY, DEFAULT_BASE_URL } from '../constant';
import { isValidJSON } from '../utils';

export const onRequest = (
    config: InternalAxiosRequestConfig
): InternalAxiosRequestConfig => {
    const { method, baseURL, url, data } = config;

    // Set Headers Here
    // Check Authentication Here
    // Set Loading Start Here
    if (data) {
        console.log(`🚀 [API] ${method?.toUpperCase()} ${baseURL}${url}`);
        console.log(`Headers: ${JSON.stringify(config.headers)}`);
        console.log(`Request: ${JSON.stringify(data)}`);
    }

    // if (method === 'get') {
    //   config.timeout = 15000;
    // }
    return config;
};

export const onErrorResponse = (
    error: AxiosError | Error
): Promise<AxiosError> => {
    if (axios.isAxiosError(error)) {
        const { message, response } = error;
        const { method, url } = error.config as AxiosRequestConfig;
        const { status } = (error.response as AxiosResponse) ?? {};

        console.log(`🚨 [API] ${method?.toUpperCase()} ${url}`);
        console.log(`Status: ${status}`);
        console.log(`Error: ${message}`);
        console.log(`Response:`);

        if (isValidJSON(JSON.stringify(response?.data))) {
            console.log(response?.data);
        }

        console.log(response?.data);

        switch (status) {
            case 401: {
                // "Login required"
                break;
            }
            case 403: {
                // "Permission denied"
                break;
            }
            case 404: {
                // "Invalid request"
                break;
            }
            case 500: {
                // "Server error"
                break;
            }
            default: {
                // "Unknown error occurred"
                break;
            }
        }

        if (status === 401) {
            // Delete Token & Go To Login Page if you required.
        }
    } else {
        console.log(`🚨 [API] | Error ${error.message}`);
    }

    return Promise.reject(error);
};

export const onResponse = (response: AxiosResponse): AxiosResponse => {
    const { method, url } = response.config;
    const { status } = response;
    // Set Loading End Here
    // Handle Response Data Here
    // Error Handling When Return Success with Error Code Here
    console.log(
        `🚀 [API] ${method?.toUpperCase()} ${url} |\nResponse ${status} => ${JSON.stringify(
            response.data
        )}`
    );

    return response;
};

let axiosInstance: AxiosInstance | null = null;

export const getAxiosInstance = async () => {
    const token = await getItemAsync(TOKEN_KEY);
    const baseUrl = (await getItemAsync(BASE_URL_KEY)) ?? DEFAULT_BASE_URL;

    if (!axiosInstance) {
        axiosInstance = axios.create({
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        axiosInstance.interceptors.request.use(onRequest, onErrorResponse);
        axiosInstance.interceptors.response.use(onResponse, onErrorResponse);
    }

    axiosInstance.defaults.baseURL = baseUrl;

    if (token) {
        axiosInstance.defaults.headers.Authorization = `Bearer ${token}`;
    } else {
        delete axiosInstance.defaults.headers.Authorization;
    }

    return axiosInstance;
};
