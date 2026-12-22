import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { DynamoDBClient, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { formatSuccessResponse, formatErrorResponse, logger } from '../../../shared/src';

const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });

export const handler = async (event: APIGatewayProxyEvent, _context: Context) => {
  try {
    const documentId = event.pathParameters?.documentId;

    if (!documentId) {
      return formatErrorResponse('VALIDATION_ERROR', 'documentId is required', 400);
    }

    await dynamodb.send(
      new DeleteItemCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        Key: {
          documentId: { S: documentId },
        },
      }),
    );

    logger.info('Document deleted from DynamoDB', { documentId });

    return formatSuccessResponse({ documentId, deleted: true });
  } catch (error) {
    logger.error('Delete document error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to delete document', 500);
  }
};

