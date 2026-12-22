import type {
  Document,
  DocumentDownloadLink,
  DocumentListQuery,
  DocumentUploadRequest,
  DocumentUploadSession,
  UpdateDocumentRequest
} from '@features/document-management/types/document.types';

import { apiClient } from '@shared/api/axios';
import type { PaginatedResponse } from '@shared/api/pagination.types';
import { mapUnknownErrorToServiceError, type ServiceError } from '@shared/api/serviceError';
import type { ApiResponse } from '@shared/api/types';

const DOCUMENT_ENDPOINTS = {
  base: '/documents',
  upload: '/documents/upload-url'
} as const;

export class DocumentServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(error: ServiceError) {
    super(error.message);
    this.name = 'DocumentServiceError';
    this.code = error.code;
    this.status = error.status;
    this.details = error.details;
  }
}

const normalizeDocumentError = (error: unknown): DocumentServiceError => {
  const mappedError = mapUnknownErrorToServiceError(
    error,
    'DOCUMENT_SERVICE_ERROR',
    'Document request failed.'
  );

  return new DocumentServiceError(mappedError);
};

const unwrap = <T>(response: ApiResponse<T>): T => response.data;

export const documentService = {
  list: async (query: DocumentListQuery = {}): Promise<PaginatedResponse<Document>> => {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Document>>>(
        DOCUMENT_ENDPOINTS.base,
        {
          params: query
        }
      );

      return unwrap(response.data);
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  },

  getById: async (documentId: string): Promise<Document> => {
    try {
      const response = await apiClient.get<ApiResponse<{ document: Document }>>(
        `${DOCUMENT_ENDPOINTS.base}/${documentId}`
      );

      return unwrap(response.data).document;
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  },

  requestUploadUrl: async (payload: DocumentUploadRequest): Promise<DocumentUploadSession> => {
    try {
      const response = await apiClient.post<ApiResponse<{ upload: DocumentUploadSession }>>(
        DOCUMENT_ENDPOINTS.upload,
        payload
      );

      return unwrap(response.data).upload;
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  },

  update: async (documentId: string, payload: UpdateDocumentRequest): Promise<Document> => {
    try {
      const response = await apiClient.patch<ApiResponse<{ document: Document }>>(
        `${DOCUMENT_ENDPOINTS.base}/${documentId}`,
        payload
      );

      return unwrap(response.data).document;
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  },

  delete: async (documentId: string): Promise<void> => {
    try {
      await apiClient.delete(`${DOCUMENT_ENDPOINTS.base}/${documentId}`);
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  },

  getDownloadLink: async (documentId: string): Promise<DocumentDownloadLink> => {
    try {
      const response = await apiClient.get<ApiResponse<{ download: DocumentDownloadLink }>>(
        `${DOCUMENT_ENDPOINTS.base}/${documentId}/download`
      );

      return unwrap(response.data).download;
    } catch (error: unknown) {
      throw normalizeDocumentError(error);
    }
  }
};
