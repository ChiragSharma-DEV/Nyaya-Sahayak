import { Context } from 'aws-lambda';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { DocumentChunk, chunkText, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface EmbeddingEvent {
  documentId: string;
  text: string;
  pageNumber: number;
}

const bedrock = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || 'us-east-1' });

export const handler = async (event: EmbeddingEvent, context: Context) => {
  try {
    logger.info('Generating embeddings', { documentId: event.documentId });

    // Chunk the text
    const chunks = chunkText(event.text, event.documentId, event.pageNumber);

    // Generate embeddings using Bedrock Titan
    const chunksWithEmbeddings: DocumentChunk[] = [];
    
    for (const chunk of chunks) {
      const embedCommand = new InvokeModelCommand({
        modelId: 'amazon.titan-embed-text-v1',
        body: JSON.stringify({ inputText: chunk.text }),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await bedrock.send(embedCommand);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      
      chunksWithEmbeddings.push({
        ...chunk,
        embedding: responseBody.embedding,
      });
    }

    logger.info('Embeddings generated', { 
      documentId: event.documentId, 
      chunkCount: chunksWithEmbeddings.length 
    });

    return formatSuccessResponse({ chunks: chunksWithEmbeddings });
  } catch (error) {
    logger.error('Embedding generator error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to generate embeddings', 500);
  }
};
