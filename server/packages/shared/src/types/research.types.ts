export interface SearchQuery {
  query: string;
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
}

export interface SearchFilters {
  courts?: string[];
  dateRange?: DateRange;
  sections?: string[];
  acts?: string[];
}

export interface DateRange {
  from: string;
  to: string;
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
  url?: string;
}

export interface CitationMetadata {
  caseName: string;
  citation: string;
  court: string;
  date: string;
  judges?: string[];
}
