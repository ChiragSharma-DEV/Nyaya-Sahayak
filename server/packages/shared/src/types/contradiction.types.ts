export interface ContradictionReport {
  reportId: string;
  documentIds: string[];
  contradictions: Contradiction[];
  generatedAt: string;
}

export interface Contradiction {
  contradictionId: string;
  severity: 'critical' | 'moderate' | 'minor';
  description: string;
  confidence: number;
  evidence: Evidence[];
}

export interface Evidence {
  documentId: string;
  pageNumber: number;
  text: string;
  lineNumbers: number[];
}

