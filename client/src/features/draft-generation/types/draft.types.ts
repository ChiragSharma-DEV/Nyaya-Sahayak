import type { PaginationQuery } from '@shared/api/pagination.types';

export enum DraftStatus {
  Draft = 'draft',
  Generating = 'generating',
  ReadyForReview = 'ready_for_review',
  Finalized = 'finalized'
}

export enum DraftKind {
  Petition = 'petition',
  Contract = 'contract',
  Notice = 'notice',
  Opinion = 'opinion',
  Other = 'other'
}

export interface Draft {
  id: string;
  title: string;
  kind: DraftKind;
  status: DraftStatus;
  content: string;
  sourceDocumentIds: string[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDraftRequest {
  title: string;
  kind: DraftKind;
  prompt: string;
  sourceDocumentIds: string[];
}

export interface UpdateDraftRequest {
  title?: string;
  status?: DraftStatus;
  content?: string;
}

export interface DraftListQuery extends PaginationQuery {
  kind?: DraftKind;
  status?: DraftStatus;
  search?: string;
}