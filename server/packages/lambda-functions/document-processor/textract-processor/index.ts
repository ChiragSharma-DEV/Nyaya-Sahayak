import { S3Event, Context } from 'aws-lambda';
import { TextractClient, AnalyzeDocumentCommand } from '@aws-sdk/client-textract';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { ExtractedText, PageContent, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

export const handler = async (event: S3Event, context: Context) => {
  try {
    logger.info('Processing document with Textract', { requestId: context.awsRequestId });

    const record = event.Records[0];
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

    // Get document from S3
    const s3 = new S3Client({ region: 'us-east-1' });
    const getObjectCommand = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    const s3Response = await s3.send(getObjectCommand);
    const documentBytes = await s3Response.Body?.transformToByteArray();

    if (!documentBytes) {
      throw new Error('Failed to read document from S3');
    }

    // Call AWS Textract
    const textract = new TextractClient({ region: 'us-east-1' });
    const analyzeCommand = new AnalyzeDocumentCommand({
      Document: {
        Bytes: documentBytes,
      },
      FeatureTypes: ['TABLES', 'FORMS'],
    });

    const textractResult = await textract.send(analyzeCommand);

    // Process Textract response
    const extractedText: ExtractedText = {
      documentId: context.awsRequestId,
      fullText: extractTextFromTextract(textractResult),
      pages: extractPagesFromTextract(textractResult),
      extractedAt: new Date().toISOString(),
    };

    logger.info('Text extraction completed', { 
      documentId: extractedText.documentId, 
      pageCount: extractedText.pages.length 
    });

    // Save extracted text to DynamoDB
    try {
      const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
      const putCommand = new PutItemCommand({
        TableName: process.env.DOCUMENTS_TABLE,
        Item: {
          documentId: { S: extractedText.documentId },
          extractedText: { S: extractedText.fullText },
          pages: { S: JSON.stringify(extractedText.pages) },
          extractedAt: { S: extractedText.extractedAt },
          status: { S: 'extracted' },
        },
      });
      await dynamodb.send(putCommand);
      logger.info('Extracted text saved to DynamoDB', { documentId: extractedText.documentId });
    } catch (error) {
      logger.error('Failed to save extracted text to DynamoDB', error as Error);
    }

    // TODO: Trigger embedding generation

    return formatSuccessResponse(extractedText);
  } catch (error) {
    logger.error('Textract processor error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to extract text', 500);
  }
};

// Helper functions to process Textract response
function extractTextFromTextract(textractResult: any): string {
  // Extract text from Textract response
  // This is a simplified implementation
  return textractResult?.Blocks?.filter((block: any) => block.BlockType === 'LINE')
    .map((block: any) => block.Text)
    .join(' ') || '';
}

function extractPagesFromTextract(textractResult: any): PageContent[] {
  // Extract page content from Textract response
  // This is a simplified implementation
  const pages: PageContent[] = [];
  
  // Group blocks by page
  const blocksByPage = textractResult?.Blocks?.reduce((acc: any, block: any) => {
    const page = block.Page || 1;
    if (!acc[page]) acc[page] = [];
    acc[page].push(block);
    return acc;
  }, {}) || {};

  Object.keys(blocksByPage).forEach(pageNum => {
    const pageBlocks = blocksByPage[pageNum];
    const text = pageBlocks
      .filter((block: any) => block.BlockType === 'LINE')
      .map((block: any) => block.Text)
      .join(' ');
    
    pages.push({
      pageNumber: parseInt(pageNum),
      text: text,
      tables: [], // TODO: extract tables
      forms: [],  // TODO: extract forms
    });
  });

  return pages;
}
