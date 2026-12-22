import type {
  TranslateRequest,
  Translation,
  TranslationListQuery
} from '@features/translation/types/translation.types';

import { apiClient } from '@shared/api/axios';
import type { PaginatedResponse } from '@shared/api/pagination.types';
import { mapUnknownErrorToServiceError, type ServiceError } from '@shared/api/serviceError';
import type { ApiResponse } from '@shared/api/types';

const TRANSLATION_ENDPOINTS = {
  base: '/translations'
} as const;

export class TranslationServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ServiceError) {
    super(error.message);
    this.name = 'TranslationServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeTranslationError = (error: unknown): TranslationServiceError => {
  const mappedError = mapUnknownErrorToServiceError(
    error,
    'TRANSLATION_SERVICE_ERROR',
    'Translation request failed.'
  );

  return new TranslationServiceError(mappedError);
};

const unwrap = <T>(response: ApiResponse<T>): T => response.data;

export const translationService = {
  list: async (query: TranslationListQuery = {}): Promise<PaginatedResponse<Translation>> => {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Translation>>>(
        TRANSLATION_ENDPOINTS.base,
        {
          params: query
        }
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeTranslationError(error);
    }
  },

  getById: async (translationId: string): Promise<Translation> => {
    try {
      const response = await apiClient.get<ApiResponse<{ translation: Translation }>>(
        `${TRANSLATION_ENDPOINTS.base}/${translationId}`
      );

      return unwrap(response.data).translation;
    } catch (error: unknown) {
      throw normalizeTranslationError(error);
    }
  },

  create: async (payload: TranslateRequest): Promise<Translation> => {
    try {
      const response = await apiClient.post<ApiResponse<{ translation: Translation }>>(
        TRANSLATION_ENDPOINTS.base,
        payload
      );

      return unwrap(response.data).translation;
    } catch (error: unknown) {
      throw normalizeTranslationError(error);
    }
  },

  retry: async (translationId: string): Promise<Translation> => {
    try {
      const response = await apiClient.post<ApiResponse<{ translation: Translation }>>(
        `${TRANSLATION_ENDPOINTS.base}/${translationId}/retry`
      );

      return unwrap(response.data).translation;
    } catch (error: unknown) {
      throw normalizeTranslationError(error);
    }
  },

  cancel: async (translationId: string): Promise<void> => {
    try {
      await apiClient.post(`${TRANSLATION_ENDPOINTS.base}/${translationId}/cancel`);
    } catch (error: unknown) {
      throw normalizeTranslationError(error);
    }
  }
};
