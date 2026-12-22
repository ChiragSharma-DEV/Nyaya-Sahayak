export const ROUTE_PATHS = {
  root: '/',
  login: '/auth/login',
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  profile: '/profile',
  unauthorized: '/unauthorized',
  documents: '/documents',
  documentDetail: '/documents/:documentId',
  contradictionAnalysis: '/contradiction-analysis',
  legalResearch: '/legal-research',
  legalResearchCase: '/legal-research/case/:caseId',
  draftGeneration: '/draft-generation',
  translation: '/translation',
  contradictionAnalysisReport: '/analysis/report',
  help: '/help'
} as const;
