import { Context } from 'aws-lambda';
import { DynamoDBClient, GetItemCommand } from '@aws-sdk/client-dynamodb';
import { Template, formatSuccessResponse, formatErrorResponse, logger } from '@nyaya/shared';

interface TemplateRequest {
  documentType: string;
}

export const handler = async (event: TemplateRequest, context: Context) => {
  try {
    logger.info('Retrieving template', { documentType: event.documentType });

    // Retrieve template from DynamoDB
    try {
      const dynamodb = new DynamoDBClient({ region: 'us-east-1' });
      const getCommand = new GetItemCommand({
        TableName: process.env.TEMPLATES_TABLE,
        Key: {
          documentType: { S: event.documentType },
        },
      });

      const result = await dynamodb.send(getCommand);
      
      if (!result.Item) {
        logger.warn('Template not found', { documentType: event.documentType });
        return formatErrorResponse('TEMPLATE_NOT_FOUND', 'Template not found for document type', 404);
      }

      const template: Template = {
        templateId: result.Item.templateId.S || 'default-template',
        name: result.Item.name.S || `${event.documentType} Template`,
        documentType: event.documentType,
        structure: result.Item.structure.S || 'Default template structure',
      };

      logger.info('Template retrieved from DynamoDB', { templateId: template.templateId });

      return formatSuccessResponse(template);
    } catch (error) {
      logger.error('Failed to retrieve template from DynamoDB', error as Error);
      return formatErrorResponse('DATABASE_ERROR', 'Failed to retrieve template', 500);
    }
  } catch (error) {
    logger.error('Template manager error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to retrieve template', 500);
  }
};
