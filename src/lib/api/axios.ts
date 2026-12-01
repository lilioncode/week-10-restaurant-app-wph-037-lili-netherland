import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth';
import type { ApiErrorResponse } from '@/types';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'https://be-restaurant-production.up.railway.app';

export const apiClient = axios.create({
  baseURL: `${BASE_URL.replace(/\/$/, '')}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: sisipkan Bearer token dari Zustand
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: tangani 401 secara global
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? '';

    // Jangan paksa logout jika error berasal dari endpoint login/register
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      const { token, logout } = useAuthStore.getState();

      if (token) {
        logout();
      }
    }

    return Promise.reject(error);
  }
);

// Helper ekstraksi pesan error yang konsisten untuk Toast / UI
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;

    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const firstError = data.errors[0];
      if (typeof firstError === 'string') {
        return firstError;
      }
      if (typeof firstError === 'object' && firstError?.message) {
        return firstError.message;
      }
    }

    if (data?.message) {
      return data.message;
    }

    if (error.message === 'Network Error') {
      return 'Unable to reach the server. Please check your internet connection.';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
