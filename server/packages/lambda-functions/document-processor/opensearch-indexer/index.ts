import { Context } from 'aws-lambda';
import { Client } from '@opensearch-project/opensearch';
import { DynamoDBClient, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { DocumentChunk, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface IndexEvent {
  chunks: DocumentChunk[];
}

const opensearch = new Client({
  node: process.env.OPENSEARCH_ENDPOINT!,
  auth: {
    username: process.env.OPENSEARCH_USER || 'admin',
    password: process.env.OPENSEARCH_PASSWORD || 'admin',
  },
});

const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });

export const handler = async (event: IndexEvent, context: Context) => {
  try {
    logger.info('Indexing document chunks', { chunkCount: event.chunks.length });

    // Index vectors in OpenSearch
    const bulkBody = event.chunks.flatMap(chunk => [
      { index: { _index: 'legal-documents-vectors', _id: chunk.chunkId } },
      {
        embedding: chunk.embedding,
        text: chunk.text,
        documentId: chunk.documentId,
        pageNumber: chunk.pageNumber,
        startOffset: chunk.startOffset,
        endOffset: chunk.endOffset,
      },
    ]);

    const bulkResponse = await opensearch.bulk({ body: bulkBody });
    
    if (bulkResponse.body.errors) {
      logger.error('OpenSearch bulk indexing errors', { errors: bulkResponse.body.items });
      throw new Error('Failed to index some chunks');
    }

    const indexedCount = event.chunks.length;
    logger.info('Chunks indexed successfully', { indexedCount });

    // Update document status in DynamoDB to 'completed'
    const uniqueDocIds = [...new Set(event.chunks.map(c => c.documentId))];
    
    for (const docId of uniqueDocIds) {
      const updateCommand = new UpdateItemCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        Key: {
          documentId: { S: docId },
        },
        UpdateExpression: 'SET #status = :completed, #indexedAt = :timestamp',
        ExpressionAttributeNames: {
          '#status': 'status',
          '#indexedAt': 'indexedAt',
        },
        ExpressionAttributeValues: {
          ':completed': { S: 'completed' },
          ':timestamp': { S: new Date().toISOString() },
        },
      });
      await dynamodb.send(updateCommand);
    }

    logger.info('Document status updated to completed', { documentCount: uniqueDocIds.length });

    return formatSuccessResponse({ 
      indexed: indexedCount,
      status: 'completed' 
    });
  } catch (error) {
    logger.error('OpenSearch indexer error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to index chunks', 500);
  }
};
