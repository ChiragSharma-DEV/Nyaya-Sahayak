import type {
  Research,
  ResearchListQuery,
  ResearchRequest,
  UpdateResearchRequest
} from '@features/legal-research/types/research.types';

import { apiClient } from '@shared/api/axios';
import type { PaginatedResponse } from '@shared/api/pagination.types';
import { mapUnknownErrorToServiceError, type ServiceError } from '@shared/api/serviceError';
import type { ApiResponse } from '@shared/api/types';

const RESEARCH_ENDPOINTS = {
  base: '/research'
} as const;

export class ResearchServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ServiceError) {
    super(error.message);
    this.name = 'ResearchServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeResearchError = (error: unknown): ResearchServiceError => {
  const mappedError = mapUnknownErrorToServiceError(
    error,
    'RESEARCH_SERVICE_ERROR',
    'Research request failed.'
  );

  return new ResearchServiceError(mappedError);
};

const unwrap = <T>(response: ApiResponse<T>): T => response.data;

// Define the search types locally since they're not in shared API types
export interface SearchQuery {
  query: string;
  filters?: {
    courts?: string[];
    dateRange?: {
      from: string;
      to: string;
    };
    sections?: string[];
    acts?: string[];
  };
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  results: LegalDocument[];
  total: number;
  query: string;
}

export interface LegalDocument {
  documentId: string;
  title: string;
  citation: string;
  court: string;
  date: string;
  summary: string;
  relevanceScore: number;
  sections?: string[];
}

export const researchService = {
  list: async (query: ResearchListQuery = {}): Promise<PaginatedResponse<Research>> => {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Research>>>(
        RESEARCH_ENDPOINTS.base,
        {
          params: query
        }
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeResearchError(error);
    }
  },

  getById: async (researchId: string): Promise<Research> => {
    try {
      const response = await apiClient.get<ApiResponse<{ research: Research }>>(
        `${RESEARCH_ENDPOINTS.base}/${researchId}`
      );

      return unwrap(response.data).research;
    } catch (error: unknown) {
      throw normalizeResearchError(error);
    }
  },

  run: async (payload: SearchQuery): Promise<SearchResult> => {
    try {
      const response = await apiClient.post<ApiResponse<SearchResult>>(
        `${RESEARCH_ENDPOINTS.base}/search`,
        payload
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeResearchError(error);
    }
  },

  update: async (researchId: string, payload: UpdateResearchRequest): Promise<Research> => {
    try {
      const response = await apiClient.patch<ApiResponse<{ research: Research }>>(
        `${RESEARCH_ENDPOINTS.base}/${researchId}`,
        payload
      );

      return unwrap(response.data).research;
    } catch (error: unknown) {
      throw normalizeResearchError(error);
    }
  },

  delete: async (researchId: string): Promise<void> => {
    try {
      await apiClient.delete(`${RESEARCH_ENDPOINTS.base}/${researchId}`);
    } catch (error: unknown) {
      throw normalizeResearchError(error);
    }
  }
};
