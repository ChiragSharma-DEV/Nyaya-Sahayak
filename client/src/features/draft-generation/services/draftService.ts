import type {
  CreateDraftRequest,
  Draft,
  DraftListQuery,
  UpdateDraftRequest
} from '@features/draft-generation/types/draft.types';

import { apiClient } from '@shared/api/axios';
import type { PaginatedResponse } from '@shared/api/pagination.types';
import { mapUnknownErrorToServiceError, type ServiceError } from '@shared/api/serviceError';
import type { ApiResponse } from '@shared/api/types';

const DRAFT_ENDPOINTS = {
  base: '/drafts'
} as const;

export class DraftServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ServiceError) {
    super(error.message);
    this.name = 'DraftServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeDraftError = (error: unknown): DraftServiceError => {
  const mappedError = mapUnknownErrorToServiceError(error, 'DRAFT_SERVICE_ERROR', 'Draft request failed.');

  return new DraftServiceError(mappedError);
};

const unwrap = <T>(response: ApiResponse<T>): T => response.data;

export const draftService = {
  list: async (query: DraftListQuery = {}): Promise<PaginatedResponse<Draft>> => {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Draft>>>(DRAFT_ENDPOINTS.base, {
        params: query
      });

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  },

  getById: async (draftId: string): Promise<Draft> => {
    try {
      const response = await apiClient.get<ApiResponse<{ draft: Draft }>>(`${DRAFT_ENDPOINTS.base}/${draftId}`);

      return unwrap(response.data).draft;
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  },

  create: async (payload: CreateDraftRequest): Promise<Draft> => {
    try {
      const response = await apiClient.post<ApiResponse<{ draft: Draft }>>(DRAFT_ENDPOINTS.base, payload);

      return unwrap(response.data).draft;
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  },

  update: async (draftId: string, payload: UpdateDraftRequest): Promise<Draft> => {
    try {
      const response = await apiClient.patch<ApiResponse<{ draft: Draft }>>(
        `${DRAFT_ENDPOINTS.base}/${draftId}`,
        payload
      );

      return unwrap(response.data).draft;
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  },

  regenerate: async (draftId: string, prompt?: string): Promise<Draft> => {
    try {
      const response = await apiClient.post<ApiResponse<{ draft: Draft }>>(
        `${DRAFT_ENDPOINTS.base}/${draftId}/regenerate`,
        {
          prompt
        }
      );

      return unwrap(response.data).draft;
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  },

  delete: async (draftId: string): Promise<void> => {
    try {
      await apiClient.delete(`${DRAFT_ENDPOINTS.base}/${draftId}`);
    } catch (error: unknown) {
      throw normalizeDraftError(error);
    }
  }
};
