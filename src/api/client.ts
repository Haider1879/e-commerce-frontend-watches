import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:5000/api/v1';

const CUSTOMER_TOKEN_KEY = 'watch_store_token';
const ADMIN_TOKEN_KEY = 'watch_store_admin_token';

export const tokenStorage = {
  getCustomerToken: () => localStorage.getItem(CUSTOMER_TOKEN_KEY),
  setCustomerToken: (token: string) => localStorage.setItem(CUSTOMER_TOKEN_KEY, token),
  clearCustomerToken: () => localStorage.removeItem(CUSTOMER_TOKEN_KEY),

  getAdminToken: () => localStorage.getItem(ADMIN_TOKEN_KEY),
  setAdminToken: (token: string) => localStorage.setItem(ADMIN_TOKEN_KEY, token),
  clearAdminToken: () => localStorage.removeItem(ADMIN_TOKEN_KEY),
};

// A request is "admin" scoped if it targets /admin (but not the public
// /tracking or non-admin paths) - we mark this explicitly per-call instead
// of sniffing the URL, so it's unambiguous.
declare module 'axios' {
  export interface AxiosRequestConfig {
    _scope?: 'customer' | 'admin' | 'public';
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const scope = config._scope ?? 'customer';
  if (scope === 'admin') {
    const token = tokenStorage.getAdminToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } else if (scope === 'customer') {
    const token = tokenStorage.getCustomerToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface NormalizedApiError {
  message: string;
  status?: number;
}

export function normalizeError(err: unknown): NormalizedApiError {
  const axErr = err as AxiosError<{ message?: string }>;
  if (axErr?.isAxiosError) {
    return {
      message: axErr.response?.data?.message || axErr.message || 'Something went wrong',
      status: axErr.response?.status,
    };
  }
  return { message: err instanceof Error ? err.message : 'Something went wrong' };
}

// 401 handling is left to the calling contexts (customer vs admin) since
// they redirect to different login routes and clear different tokens.
export const AUTH_EVENT = {
  CUSTOMER_UNAUTHORIZED: 'watch-store:customer-unauthorized',
  ADMIN_UNAUTHORIZED: 'watch-store:admin-unauthorized',
};

apiClient.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const scope = (error.config as InternalAxiosRequestConfig | undefined)?._scope;
      if (scope === 'admin') {
        window.dispatchEvent(new Event(AUTH_EVENT.ADMIN_UNAUTHORIZED));
      } else if (scope === 'customer') {
        window.dispatchEvent(new Event(AUTH_EVENT.CUSTOMER_UNAUTHORIZED));
      }
    }
    return Promise.reject(error);
  }
);
