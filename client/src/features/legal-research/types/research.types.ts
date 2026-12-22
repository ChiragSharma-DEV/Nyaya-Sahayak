import type { PaginationQuery } from '@shared/api/pagination.types';

export enum ResearchStatus {
  Pending = 'pending',
  Running = 'running',
  Completed = 'completed',
  Failed = 'failed'
}

export interface ResearchCitation {
  id: string;
  title: string;
  source: string;
  jurisdiction: string;
  publishedOn?: string;
  url?: string;
  snippet: string;
  relevanceScore: number;
}

export interface Research {
  id: string;
  query: string;
  jurisdiction: string;
  status: ResearchStatus;
  summary?: string;
  citations: ResearchCitation[];
  createdAt: string;
  completedAt?: string;
  updatedAt: string;
}

export interface ResearchRequest {
  query: string;
  jurisdiction: string;
  filters?: {
    fromDate?: string;
    toDate?: string;
    courts?: string[];
    statutes?: string[];
  };
}

export interface UpdateResearchRequest {
  summary?: string;
  pinnedCitationIds?: string[];
}

export interface ResearchListQuery extends PaginationQuery {
  query?: string;
  jurisdiction?: string;
  status?: ResearchStatus;
}