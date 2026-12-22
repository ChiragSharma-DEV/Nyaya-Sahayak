import axios from 'axios';

import type {
  ApiError,
  ApiResponse,
  AuthPayload,
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
  User
} from '@features/auth/types/auth.types';

import { apiClient } from '@shared/api/axios';
import { ApiClientError } from '@shared/api/types';


const AUTH_ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  refreshToken: '/auth/refresh-token',
  currentUser: '/auth/me',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  updateProfile: '/auth/profile',
  changePassword: '/auth/change-password'
} as const;

export class AuthServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ApiError & { status: number }) {
    super(error.message);
    this.name = 'AuthServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeError = (error: unknown): AuthServiceError => {
  if (error instanceof AuthServiceError) {
    return error;
  }

  if (error instanceof ApiClientError) {
    return new AuthServiceError({
      code: error.code,
      message: error.message,
      status: error.status,
      details: error.details
    });
  }

  if (axios.isAxiosError<ApiError>(error)) {
    const responseData = error.response?.data;

    return new AuthServiceError({
      code: responseData?.code ?? 'AUTH_UNKNOWN_ERROR',
      message: responseData?.message ?? 'Authentication request failed.',
      status: error.response?.status ?? 0,
      details: responseData?.details
    });
  }

  if (error instanceof Error) {
    return new AuthServiceError({
      code: 'AUTH_UNKNOWN_ERROR',
      message: error.message,
      status: 0
    });
  }

  return new AuthServiceError({
    code: 'AUTH_UNKNOWN_ERROR',
    message: 'Authentication request failed.',
    status: 0
  });
};

const unwrapResponse = <T>(response: ApiResponse<T>): T => response.data;

export const authService = {
  login: async (payload: LoginRequest): Promise<AuthPayload> => {
    try {
      const response = await apiClient.post<ApiResponse<AuthPayload>>(AUTH_ENDPOINTS.login, payload, {
        skipAuthRefresh: true
      });

      return unwrapResponse(response.data);
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  register: async (payload: RegisterRequest): Promise<AuthPayload> => {
    try {
      const response = await apiClient.post<ApiResponse<AuthPayload>>(
        AUTH_ENDPOINTS.register,
        payload,
        {
          skipAuthRefresh: true
        }
      );

      return unwrapResponse(response.data);
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post(AUTH_ENDPOINTS.logout, undefined, {
        skipAuthRefresh: true
      });
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  refreshToken: async (refreshTokenValue: string): Promise<AuthTokens> => {
    try {
      const response = await apiClient.post<ApiResponse<{ tokens: AuthTokens }>>(
        AUTH_ENDPOINTS.refreshToken,
        {
          refreshToken: refreshTokenValue
        },
        {
          skipAuthRefresh: true
        }
      );

      return unwrapResponse(response.data).tokens;
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await apiClient.get<ApiResponse<{ user: User }>>(AUTH_ENDPOINTS.currentUser);

      return unwrapResponse(response.data).user;
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  forgotPassword: async (payload: ForgotPasswordRequest): Promise<void> => {
    try {
      await apiClient.post(AUTH_ENDPOINTS.forgotPassword, payload, {
        skipAuthRefresh: true
      });
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  resetPassword: async (payload: ResetPasswordRequest): Promise<void> => {
    try {
      await apiClient.post(AUTH_ENDPOINTS.resetPassword, payload, {
        skipAuthRefresh: true
      });
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  updateProfile: async (payload: UpdateProfileRequest): Promise<User> => {
    try {
      const response = await apiClient.put<ApiResponse<{ user: User }>>(
        AUTH_ENDPOINTS.updateProfile,
        payload
      );
      return unwrapResponse(response.data).user;
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  },

  changePassword: async (payload: ChangePasswordRequest): Promise<void> => {
    try {
      await apiClient.post(AUTH_ENDPOINTS.changePassword, payload);
    } catch (error: unknown) {
      throw normalizeError(error);
    }
  }
};
