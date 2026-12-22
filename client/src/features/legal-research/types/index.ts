export interface SearchLogEntry {
    query: string;
    timestamp: string;
}

export interface AdvancedSearchFilters {
    court: string;
    dateRange: {
        from: string | null;
        to: string | null;
    };
    sections: string[]; // Legal sections e.g., 'IPC', 'BNS'
    caseTypes: string[]; // e.g., 'Criminal', 'Civil'
    relevanceThreshold: number; // 0-100
}

export interface LegalResearchSearchState {
    query: string;
    advancedSearchEnabled: boolean;
    filters: AdvancedSearchFilters;
}

export interface LegalCase {
    id: string;
    caseName: string;
    court: string;
    date: string; // ISO format
    citation: string;
    sections: string[];
    caseType: string;
    relevanceScore: number; // 0-100
    summary: string;
    fullText: string;
}
