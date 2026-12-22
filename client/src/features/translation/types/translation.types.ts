import type { PaginationQuery } from '@shared/api/pagination.types';

export type SupportedLanguageCode = 'en' | 'hi' | 'mr' | 'ta' | 'te' | 'bn' | 'gu';

export interface LanguageInfo {
  code: SupportedLanguageCode;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: Record<SupportedLanguageCode, LanguageInfo> = {
  en: { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  mr: { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  ta: { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  te: { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  bn: { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳' },
  gu: { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
};

export const SUPPORTED_LANGUAGE_LIST = Object.values(SUPPORTED_LANGUAGES);

export enum TranslationStatus {
  Queued = 'queued',
  Translating = 'translating',
  Completed = 'completed',
  Failed = 'failed'
}

export interface Translation {
  id: string;
  sourceLanguage: string;
  targetLanguage: string;
  sourceText: string;
  translatedText?: string;
  status: TranslationStatus;
  confidenceScore?: number;
  createdAt: string;
  completedAt?: string;
  updatedAt: string;
}

export interface TranslateRequest {
  sourceLanguage: string;
  targetLanguage: string;
  sourceText: string;
  glossaryTerms?: {
    source: string;
    target: string;
  }[];
}

export interface TranslationListQuery extends PaginationQuery {
  sourceLanguage?: string;
  targetLanguage?: string;
  status?: TranslationStatus;
}