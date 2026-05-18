import axios from 'axios';
import { getStoredTokens, setStoredTokens } from '@/contexts/AuthContext';

// ── Tenant ─────────────────────────────────────────────────────────────────

export function getTenantId(): string {
    const hostname = window.location.hostname;
    const parts = hostname.split('.');

    if (hostname === 'localhost' || parts.length < 2) {
        return 'demo';
    }

    return parts[0];
}

// ── Instância axios ────────────────────────────────────────────────────────

const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Interceptor de requisição: Tenant + Authorization ─────────────────────

api.interceptors.request.use((config) => {
    config.headers['X-Tenant-ID'] = getTenantId();

    const { accessToken } = getStoredTokens();
    if (accessToken) {
        config.headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return config;
});

// ── Interceptor de resposta: refresh automático em 401 ────────────────────

let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

function processQueue(error: unknown, token: string | null) {
    failedQueue.forEach(({ resolve, reject }) => {
        if (token) resolve(token);
        else reject(error);
    });
    failedQueue = [];
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            const { refreshToken } = getStoredTokens();

            if (!refreshToken) {
                window.location.href = '/login';
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers['Authorization'] = `Bearer ${token}`;
                    return api(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const { data } = await api.post('/auth/refresh', { refreshToken });
                setStoredTokens(data.accessToken, data.refreshToken);
                processQueue(null, data.accessToken);
                originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                window.location.href = '/login';
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;