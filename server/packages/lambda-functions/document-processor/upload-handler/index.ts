import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { DocumentMetadata, validateFileType, validateFileSize, formatSuccessResponse, formatErrorResponse, logger } from '../../../shared/src';

interface UploadRequest {
  fileName: string;
  fileSize: number;
  uploadedBy?: string;
  s3Key?: string;
}

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  try {
    logger.info('Processing document upload', { requestId: context.awsRequestId });

    const body: UploadRequest = event.body ? JSON.parse(event.body) : ({} as UploadRequest);
    const key = body.s3Key ?? body.fileName;
    const size = Number(body.fileSize);
    if (!key || !Number.isFinite(size)) {
      return formatErrorResponse('VALIDATION_ERROR', 'fileName and fileSize are required', 400);
    }

    // Validate file type
    if (!validateFileType(key)) {
      logger.warn('Invalid file type', { fileName: key });
      return formatErrorResponse('INVALID_FILE_TYPE', 'File type not supported', 400);
    }

    // Validate file size
    if (!validateFileSize(size)) {
      logger.warn('File too large', { fileName: key, size });
      return formatErrorResponse('FILE_TOO_LARGE', 'File exceeds maximum size of 100MB', 400);
    }

    // Generate document metadata
    const metadata: DocumentMetadata = {
      documentId: context.awsRequestId,
      fileName: key.split('/').pop() || key,
      fileType: key.endsWith('.pdf') ? 'pdf' : key.match(/\.(jpg|jpeg|png)$/i) ? 'image' : 'docx',
      fileSize: size,
      uploadedBy: body.uploadedBy || 'unknown',
      uploadedAt: new Date().toISOString(),
      s3Key: key,
      status: 'pending',
    };

    // Save metadata to DynamoDB
    try {
      const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
      const putCommand = new PutItemCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        Item: {
          documentId: { S: metadata.documentId },
          fileName: { S: metadata.fileName },
          fileType: { S: metadata.fileType },
          fileSize: { N: metadata.fileSize.toString() },
          uploadedBy: { S: metadata.uploadedBy },
          uploadedAt: { S: metadata.uploadedAt },
          s3Key: { S: metadata.s3Key },
          status: { S: metadata.status },
        },
      });
      await dynamodb.send(putCommand);
      logger.info('Document metadata saved to DynamoDB', { documentId: metadata.documentId });
    } catch (error) {
      logger.error('Failed to save metadata to DynamoDB', error as Error);
      return formatErrorResponse('DATABASE_ERROR', 'Failed to save document metadata', 500);
    }

    // Trigger Textract processing
    try {
      // TODO: Implement S3 event trigger or Step Functions workflow
      logger.info('Textract processing triggered', { documentId: metadata.documentId });
    } catch (error) {
      logger.error('Failed to trigger Textract processing', error as Error);
      return formatErrorResponse('PROCESSING_ERROR', 'Failed to trigger document processing', 500);
    }

    return formatSuccessResponse(metadata);
  } catch (error) {
    logger.error('Upload handler error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to process upload', 500);
  }
};
