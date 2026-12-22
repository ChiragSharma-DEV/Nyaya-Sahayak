import { Context } from 'aws-lambda';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { GeneratedDraft, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface StorageRequest {
  draft: GeneratedDraft;
}

export const handler = async (event: StorageRequest, context: Context) => {
  try {
    logger.info('Storing draft', { draftId: event.draft.draftId });

    // Save draft to DynamoDB
    try {
      const dynamodb = new DynamoDBClient({ region: 'us-east-1' });
      const putCommand = new PutItemCommand({
        TableName: process.env.DRAFTS_TABLE,
        Item: {
          draftId: { S: event.draft.draftId },
          documentType: { S: event.draft.documentType },
          content: { S: event.draft.content },
          citations: { S: JSON.stringify(event.draft.citations) },
          generatedAt: { S: event.draft.generatedAt },
          status: { S: 'completed' },
        },
      });
      await dynamodb.send(putCommand);
      logger.info('Draft metadata saved to DynamoDB', { draftId: event.draft.draftId });
    } catch (error) {
      logger.error('Failed to save draft metadata to DynamoDB', error as Error);
      return formatErrorResponse('DATABASE_ERROR', 'Failed to save draft metadata', 500);
    }

    // Save draft file to S3
    try {
      const s3 = new S3Client({ region: 'us-east-1' });
      const putObjectCommand = new PutObjectCommand({
        Bucket: process.env.DRAFTS_BUCKET,
        Key: `drafts/${event.draft.draftId}.docx`,
        Body: event.draft.content,
        ContentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      await s3.send(putObjectCommand);
      
      const s3Url = `https://s3.us-east-1.amazonaws.com/${process.env.DRAFTS_BUCKET}/drafts/${event.draft.draftId}.docx`;
      logger.info('Draft file saved to S3', { draftId: event.draft.draftId, url: s3Url });

      return formatSuccessResponse({ draftId: event.draft.draftId, url: s3Url });
    } catch (error) {
      logger.error('Failed to save draft file to S3', error as Error);
      return formatErrorResponse('STORAGE_ERROR', 'Failed to save draft file', 500);
    }
  } catch (error) {
    logger.error('Draft storage error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to store draft', 500);
  }
};
