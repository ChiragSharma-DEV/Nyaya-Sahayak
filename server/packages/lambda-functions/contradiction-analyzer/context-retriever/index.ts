import { Context } from 'aws-lambda';
import { Evidence, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface ContextRequest {
  query: string;
  documentIds: string[];
}

export const handler = async (event: ContextRequest, context: Context) => {
  try {
    logger.info('Retrieving context from OpenSearch', { query: event.query });

    // TODO: Query OpenSearch for relevant chunks after credits arrive

    // Mock context retrieval
    const evidence: Evidence[] = [
      {
        documentId: event.documentIds[0],
        pageNumber: 1,
        excerpt: 'Relevant text excerpt from document',
        relevanceScore: 0.85,
      },
    ];

    logger.info('Context retrieved', { evidenceCount: evidence.length });

    return formatSuccessResponse({ evidence });
  } catch (error) {
    logger.error('Context retriever error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to retrieve context', 500);
  }
};
