import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { formatSuccessResponse, formatErrorResponse, logger, validateFileType, validateFileSize } from '../../../shared/src';

const s3 = new S3Client({ region: process.env.AWS_REGION || 'us-east-1' });
const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { fileName, fileSize, uploadedBy } = body;

    if (!fileName || !fileSize) {
      return formatErrorResponse('VALIDATION_ERROR', 'fileName and fileSize required', 400);
    }

    if (!validateFileType(fileName)) {
      return formatErrorResponse('INVALID_FILE_TYPE', 'File type not supported', 400);
    }

    if (!validateFileSize(Number(fileSize))) {
      return formatErrorResponse('FILE_TOO_LARGE', 'File exceeds 100MB', 400);
    }

    const documentId = uuidv4();
    const s3Key = `uploads/${documentId}/${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.DOCUMENT_BUCKET,
      Key: s3Key,
      ContentType: fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    await dynamodb.send(new PutItemCommand({
      TableName: process.env.DOCUMENTS_TABLE,
      Item: {
        documentId: { S: documentId },
        fileName: { S: fileName },
        fileType: { S: fileName.endsWith('.pdf') ? 'pdf' : 'image' },
        fileSize: { N: fileSize.toString() },
        uploadedBy: { S: uploadedBy || 'unknown' },
        uploadedAt: { S: new Date().toISOString() },
        s3Key: { S: s3Key },
        status: { S: 'pending' },
      },
    }));

    logger.info('Presigned URL generated', { documentId });

    return formatSuccessResponse({ upload: { documentId, uploadUrl, s3Key } });
  } catch (error) {
    logger.error('Upload URL generation error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to generate upload URL', 500);
  }
};
