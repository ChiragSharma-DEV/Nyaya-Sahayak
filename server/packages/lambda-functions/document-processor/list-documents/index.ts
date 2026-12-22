import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { DynamoDBClient, ScanCommand, QueryCommand } from '@aws-sdk/client-dynamodb';
import { formatSuccessResponse, formatErrorResponse, logger } from '../../../shared/src';

const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  try {
    const userId = event.queryStringParameters?.userId;

    let command;
    if (userId) {
      command = new QueryCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        IndexName: 'OwnerIndex',
        KeyConditionExpression: 'ownerId = :userId',
        ExpressionAttributeValues: {
          ':userId': { S: userId },
        },
      });
    } else {
      command = new ScanCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        Limit: 50,
      });
    }

    const result = await dynamodb.send(command);

    const documents = (result.Items || []).map(item => ({
      documentId: item.documentId?.S,
      fileName: item.fileName?.S,
      fileType: item.fileType?.S,
      fileSize: Number(item.fileSize?.N),
      uploadedBy: item.uploadedBy?.S,
      uploadedAt: item.uploadedAt?.S,
      status: item.status?.S,
    }));

    logger.info('Documents retrieved', { count: documents.length });

    return formatSuccessResponse({ items: documents, total: documents.length, page: 1, pageSize: 50 });
  } catch (error) {
    logger.error('List documents error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to retrieve documents', 500);
  }
};
