import type { Role } from '@features/auth/types/auth.types';

import type { PaginationQuery } from '@shared/api/pagination.types';

export enum DocumentStatus {
  Draft = 'draft',
  Processing = 'processing',
  Ready = 'ready',
  Archived = 'archived',
  Error = 'error'
}

export interface DocumentAuthor {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface DocumentVersion {
  versionNumber: number;
  checksum: string;
  createdAt: string;
  createdBy: DocumentAuthor;
}

export interface Document {
  id: string;
  title: string;
  description?: string;
  mimeType: string;
  language: string;
  sizeInBytes: number;
  status: DocumentStatus;
  tags: string[];
  storageKey: string;
  latestVersion: DocumentVersion;
  createdAt: string;
  updatedAt: string;
  createdBy: DocumentAuthor;
}

export interface DocumentUploadRequest {
  title: string;
  fileName: string;
  mimeType: string;
  sizeInBytes: number;
  language: string;
  tags?: string[];
  description?: string;
}

export interface DocumentUploadSession {
  uploadUrl: string;
  document: Document;
  expiresAt: string;
}

export interface UpdateDocumentRequest {
  title?: string;
  description?: string;
  language?: string;
  tags?: string[];
  status?: DocumentStatus;
}

export interface DocumentDownloadLink {
  url: string;
  fileName: string;
  expiresAt: string;
}

export interface DocumentListQuery extends PaginationQuery {
  search?: string;
  status?: DocumentStatus;
  language?: string;
  tag?: string;
}
