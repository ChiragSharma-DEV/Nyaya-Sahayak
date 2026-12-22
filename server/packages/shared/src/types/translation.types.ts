export interface TranslationRequest {
  documentId: string;
  text?: string;
  sourceLanguage: string;
  targetLanguage: string;
  preserveFormatting?: boolean;
}

export interface TranslatedDocument {
  translationId: string;
  documentId: string;
  sourceLanguage: string;
  targetLanguage: string;
  translatedText: string;
  translatedAt: string;
  glossaryTerms?: GlossaryTerm[];
}

export interface GlossaryTerm {
  source: string;
  target: string;
  context?: string;
}

export type SupportedLanguage = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'mr' | 'gu' | 'kn' | 'ml' | 'pa';
