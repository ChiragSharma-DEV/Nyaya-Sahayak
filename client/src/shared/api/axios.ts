import axios from 'axios';


import { env } from '@app/config/env';

import { ApiClientError, type ApiErrorBody } from '@shared/api/types';

import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
    skipAuthRefresh?: boolean;
  }

  interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
  }
}

interface AuthInterceptorOptions {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onAuthFailure: () => void;
}

const REQUEST_TIMEOUT_MS = 30_000;

let authInterceptorOptions: AuthInterceptorOptions | null = null;
let refreshPromise: Promise<string | null> | null = null;

const mapAxiosErrorToApiClientError = (error: AxiosError<ApiErrorBody>): ApiClientError => {
  const fallbackMessage = 'Unexpected error occurred. Please try again.';

  if (!error.response) {
    return new ApiClientError({
      code: 'NETWORK_ERROR',
      message: fallbackMessage,
      status: 0
    });
  }

  const { data, status } = error.response;

  return new ApiClientError({
    code: data?.code ?? 'UNKNOWN_API_ERROR',
    message: data?.message ?? fallbackMessage,
    status,
    details: data?.details
  });
};

const setAuthorizationHeader = (
  config: InternalAxiosRequestConfig,
  token: string
): InternalAxiosRequestConfig => {
  const headers = axios.AxiosHeaders.from(config.headers);
  headers.set('Authorization', `Bearer ${token}`);
  config.headers = headers;

  return config;
};

export const configureApiClientAuth = (options: AuthInterceptorOptions): void => {
  authInterceptorOptions = options;
};

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const accessToken = authInterceptorOptions?.getAccessToken() ?? null;

  if (!accessToken) {
    return config;
  }

  return setAuthorizationHeader(config, accessToken);
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError<ApiErrorBody>(error)) {
      return Promise.reject(error);
    }

    const mappedError = mapAxiosErrorToApiClientError(error);
    const originalConfig = error.config;

    if (
      mappedError.status !== 401 ||
      !authInterceptorOptions ||
      !originalConfig ||
      originalConfig._retry ||
      originalConfig.skipAuthRefresh
    ) {
      return Promise.reject(mappedError);
    }

    originalConfig._retry = true;

    if (!refreshPromise) {
      refreshPromise = authInterceptorOptions
        .refreshAccessToken()
        .catch(() => null)
        .finally(() => {
          refreshPromise = null;
        });
    }

    const refreshedToken = await refreshPromise;

    if (!refreshedToken) {
      authInterceptorOptions.onAuthFailure();
      return Promise.reject(mappedError);
    }

    setAuthorizationHeader(originalConfig, refreshedToken);

    return apiClient(originalConfig);
  }
);
