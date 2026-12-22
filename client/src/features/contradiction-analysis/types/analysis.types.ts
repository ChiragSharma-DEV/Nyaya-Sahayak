import type { PaginationQuery } from '@shared/api/pagination.types';

export enum AnalysisStatus {
  Queued = 'queued',
  Running = 'running',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled'
}

export enum ContradictionSeverity {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical'
}

export interface ContradictionMatch {
  id: string;
  statementA: string;
  statementB: string;
  explanation: string;
  severity: ContradictionSeverity;
  confidenceScore: number;
  sourceReferences: string[];
}

export interface Analysis {
  id: string;
  documentId: string;
  status: AnalysisStatus;
  summary?: string;
  contradictions: ContradictionMatch[];
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  updatedAt: string;
}

export interface StartAnalysisRequest {
  documentId: string;
  includeCrossDocumentChecks?: boolean;
  threshold?: number;
}

export interface AnalysisListQuery extends PaginationQuery {
  documentId?: string;
  status?: AnalysisStatus;
}

export interface Evidence {
  documentId: string;
  pageNumber: number;
  text: string;
  lineNumbers: number[];
}

export interface Contradiction {
  contradictionId: string;
  severity: 'critical' | 'moderate' | 'minor';
  description: string;
  confidence: number;
  evidence: Evidence[];
}

export interface ContradictionReport {
  reportId: string;
  documentIds: string[];
  contradictions: Contradiction[];
  generatedAt: string;
}