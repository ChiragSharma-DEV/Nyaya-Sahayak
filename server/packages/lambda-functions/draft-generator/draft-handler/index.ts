import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { DraftRequest, GeneratedDraft, formatSuccessResponse, formatErrorResponse, logger } from '../../../shared/src';

const bedrock = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || 'us-east-1' });

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  try {
    const body: DraftRequest = event.body ? JSON.parse(event.body) : ({} as DraftRequest);
    logger.info('Generating legal draft', { documentType: body.documentType });

    // Use Bedrock to generate draft with citations
    const prompt = `Generate a ${body.documentType} legal document with the following details:\n${JSON.stringify(body.caseFacts)}\n\nInclude relevant legal citations and follow Indian legal format.`;
    
    const command = new InvokeModelCommand({
      modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 8000,
      }),
      contentType: 'application/json',
      accept: 'application/json',
    });

    const response = await bedrock.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const generatedContent = responseBody.content[0].text;

    // Extract citations from generated content
    const citations = extractCitations(generatedContent);

    const draft: GeneratedDraft = {
      draftId: context.awsRequestId,
      documentType: body.documentType,
      content: generatedContent,
      citations,
      generatedAt: new Date().toISOString(),
      metadata: {
        wordCount: generatedContent.split(/\s+/).length,
        citationCount: citations.length,
        sections: extractSections(generatedContent),
      },
    };

    logger.info('Draft generated', { draftId: draft.draftId });

    return formatSuccessResponse(draft);
  } catch (error) {
    logger.error('Draft handler error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to generate draft', 500);
  }
};

function extractCitations(text: string): string[] {
  const citationPattern = /AIR\s+\d{4}\s+[A-Z]+\s+\d+|\d{4}\s+SCC\s+\d+/g;
  return text.match(citationPattern) || [];
}

function extractSections(text: string): string[] {
  const sectionPattern = /^#+\s+(.+)$/gm;
  const matches = text.matchAll(sectionPattern);
  return Array.from(matches, m => m[1]);
}
