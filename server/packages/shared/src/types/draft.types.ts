export interface DraftRequest {
  documentType: 'bail_application' | 'charge_sheet' | 'petition' | 'appeal';
  caseFacts: CaseFacts;
  templateId?: string;
}

export interface CaseFacts {
  parties: Party[];
  facts: string;
  reliefSought: string;
  legalProvisions?: string[];
  precedents?: string[];
}

export interface Party {
  name: string;
  role: 'petitioner' | 'respondent' | 'accused' | 'complainant';
  address?: string;
}

export interface GeneratedDraft {
  draftId: string;
  documentType: string;
  content: string;
  citations: string[];
  generatedAt: string;
  metadata: DraftMetadata;
}

export interface DraftMetadata {
  wordCount: number;
  citationCount: number;
  sections: string[];
}

export interface Template {
  templateId: string;
  name: string;
  documentType: string;
  structure: string;
}
