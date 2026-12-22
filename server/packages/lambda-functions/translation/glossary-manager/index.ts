import { Context } from 'aws-lambda';
import { DynamoDBClient, QueryCommand } from '@aws-sdk/client-dynamodb';
import { GlossaryTerm, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface GlossaryRequest {
  sourceLanguage: string;
  targetLanguage: string;
}

export const handler = async (event: GlossaryRequest, context: Context) => {
  try {
    logger.info('Retrieving glossary terms', { 
      sourceLanguage: event.sourceLanguage, 
      targetLanguage: event.targetLanguage 
    });

    // Retrieve legal terminology from DynamoDB
    try {
      const dynamodb = new DynamoDBClient({ region: 'us-east-1' });
      const queryCommand = new QueryCommand({
        TableName: process.env.GLOSSARY_TABLE,
        IndexName: 'LanguageIndex',
        KeyConditionExpression: 'sourceLanguage = :source AND targetLanguage = :target',
        ExpressionAttributeValues: {
          ':source': { S: event.sourceLanguage },
          ':target': { S: event.targetLanguage },
        },
      });

      const result = await dynamodb.send(queryCommand);
      
      const terms: GlossaryTerm[] = result.Items?.map(item => ({
        source: item.source.S || '',
        target: item.target.S || '',
        context: item.context.S || 'general',
      })) || [];

      logger.info('Glossary terms retrieved from DynamoDB', { termCount: terms.length });

      return formatSuccessResponse({ terms });
    } catch (error) {
      logger.error('Failed to retrieve glossary terms from DynamoDB', error as Error);
      return formatErrorResponse('DATABASE_ERROR', 'Failed to retrieve glossary terms', 500);
    }
  } catch (error) {
    logger.error('Glossary manager error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to retrieve glossary', 500);
  }
};
