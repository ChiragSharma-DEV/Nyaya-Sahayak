import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { TranslateClient, TranslateTextCommand } from '@aws-sdk/client-translate';
import { formatSuccessResponse, formatErrorResponse, logger } from '../../../shared/src';

const translate = new TranslateClient({ region: process.env.AWS_REGION || 'ap-south-1' });

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    logger.info('Translating document', {
      documentId: body.documentId,
      targetLanguage: body.targetLanguage,
    });

    // Use AWS Translate
    const command = new TranslateTextCommand({
      Text: body.text || '',
      SourceLanguageCode: body.sourceLanguage || 'en',
      TargetLanguageCode: body.targetLanguage,
    });

    const response = await translate.send(command);

    const translatedDoc = {
      translationId: context.awsRequestId,
      documentId: body.documentId,
      sourceLanguage: body.sourceLanguage ?? 'en',
      targetLanguage: body.targetLanguage,
      translatedText: response.TranslatedText || '',
      translatedAt: new Date().toISOString(),
      glossaryTerms: [],
    };

    logger.info('Translation completed', { translationId: translatedDoc.translationId });

    return formatSuccessResponse(translatedDoc);
  } catch (error) {
    logger.error('Translation handler error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to translate document', 500);
  }
};
