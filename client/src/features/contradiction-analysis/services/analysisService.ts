import type {
  Analysis,
  AnalysisListQuery,
  StartAnalysisRequest
} from '@features/contradiction-analysis/types/analysis.types';

import { apiClient } from '@shared/api/axios';
import type { PaginatedResponse } from '@shared/api/pagination.types';
import { mapUnknownErrorToServiceError, type ServiceError } from '@shared/api/serviceError';
import type { ApiResponse } from '@shared/api/types';

const ANALYSIS_ENDPOINTS = {
  base: '/analysis',
  contradictions: '/analysis/contradictions'
} as const;

export class AnalysisServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ServiceError) {
    super(error.message);
    this.name = 'AnalysisServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeAnalysisError = (error: unknown): AnalysisServiceError => {
  const mappedError = mapUnknownErrorToServiceError(
    error,
    'ANALYSIS_SERVICE_ERROR',
    'Analysis request failed.'
  );

  return new AnalysisServiceError(mappedError);
};

const unwrap = <T>(response: ApiResponse<T>): T => response.data;

export const analysisService = {
  list: async (query: AnalysisListQuery = {}): Promise<PaginatedResponse<Analysis>> => {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Analysis>>>(
        ANALYSIS_ENDPOINTS.base,
        {
          params: query
        }
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  getById: async (analysisId: string): Promise<Analysis> => {
    try {
      const response = await apiClient.get<ApiResponse<{ analysis: Analysis }>>(
        `${ANALYSIS_ENDPOINTS.base}/${analysisId}`
      );

      return unwrap(response.data).analysis;
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  start: async (payload: StartAnalysisRequest): Promise<Analysis> => {
    try {
      const response = await apiClient.post<ApiResponse<{ analysis: Analysis }>>(
        ANALYSIS_ENDPOINTS.base,
        payload
      );

      return unwrap(response.data).analysis;
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  retry: async (analysisId: string): Promise<Analysis> => {
    try {
      const response = await apiClient.post<ApiResponse<{ analysis: Analysis }>>(
        `${ANALYSIS_ENDPOINTS.base}/${analysisId}/retry`
      );

      return unwrap(response.data).analysis;
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  cancel: async (analysisId: string): Promise<void> => {
    try {
      await apiClient.post(`${ANALYSIS_ENDPOINTS.base}/${analysisId}/cancel`);
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  /**
   * Start a contradiction analysis for the selected documents
   * @param documentIds Array of document IDs to analyze
   * @param analysisType Type of analysis to perform
   * @param notes Optional notes for the analysis
   */
  startContradictionAnalysis: async (
    documentIds: string[],
    analysisType: string,
    notes?: string
  ): Promise<{ analysisId: string; status: string }> => {
    try {
      const response = await apiClient.post<ApiResponse<{ analysisId: string; status: string }>>(
        ANALYSIS_ENDPOINTS.contradictions,
        {
          documentIds,
          analysisType,
          notes
        }
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  },

  /**
   * Get analysis result by ID
   */
  getAnalysisResult: async (analysisId: string): Promise<{ reportId: string; status: string; contradictions?: any[] }> => {
    try {
      const response = await apiClient.get<ApiResponse<{ reportId: string; status: string; contradictions?: any[] }>>(
        `${ANALYSIS_ENDPOINTS.contradictions}/${analysisId}`
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeAnalysisError(error);
    }
  }
};
