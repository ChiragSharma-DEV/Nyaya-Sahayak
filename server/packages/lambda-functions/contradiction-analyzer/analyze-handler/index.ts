import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { DynamoDBClient, GetItemCommand, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { 
  ContradictionReport, 
  Contradiction, 
  formatSuccessResponse, 
  formatErrorResponse, 
  logger
} from '../../../shared/src';

const bedrockClient = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || 'us-east-1' });
const dynamodbClient = new DynamoDBClient({});

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  const httpMethod = event.httpMethod;

  // Handle GET request - retrieve analysis by ID
  if (httpMethod === 'GET') {
    return handleGetRequest(event, context);
  }

  // Handle POST request - create new analysis
  if (httpMethod === 'POST') {
    return handlePostRequest(event, context);
  }

  return formatErrorResponse('METHOD_NOT_ALLOWED', 'Only GET and POST methods are supported', 405);
};

async function handleGetRequest(event: APIGatewayProxyEvent, context: Context): Promise<any> {
  try {
    const analysisId = event.pathParameters?.id;

    if (!analysisId) {
      return formatErrorResponse('INVALID_REQUEST', 'Analysis ID is required', 400);
    }

    const result = await dynamodbClient.send(new GetItemCommand({
      TableName: process.env.ANALYSES_TABLE_NAME,
      Key: { analysisId: { S: analysisId } }
    }));

    if (!result.Item) {
      return formatErrorResponse('NOT_FOUND', 'Analysis not found', 404);
    }

    const report: ContradictionReport = {
      reportId: result.Item.analysisId.S!,
      documentIds: JSON.parse(result.Item.documentIds.S!),
      contradictions: JSON.parse(result.Item.contradictions.S!),
      generatedAt: result.Item.createdAt.S!,
    };

    return formatSuccessResponse(report);
  } catch (error) {
    logger.error('Error retrieving analysis', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to retrieve analysis', 500);
  }
}

async function handlePostRequest(event: APIGatewayProxyEvent, context: Context): Promise<any> {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const documentIds: string[] = Array.isArray(body?.documentIds) ? body.documentIds : [];
    const analysisType = body?.analysisType || 'custom_cross_review';
    const notes = body?.notes || '';
    const userId = body?.userId || 'anonymous';

    logger.info('Analyzing contradictions', { documentIds, analysisType });

    if (documentIds.length < 2) {
      return formatErrorResponse('INVALID_REQUEST', 'At least 2 documents are required for analysis', 400);
    }

    // Fetch documents from DynamoDB
    const documents = await Promise.all(
      documentIds.map(async (docId) => {
        const result = await dynamodbClient.send(new GetItemCommand({
          TableName: process.env.DOCUMENTS_TABLE_NAME,
          Key: { documentId: { S: docId } }
        }));
        return result.Item ? {
          documentId: result.Item.documentId.S!,
          fileName: result.Item.fileName?.S || 'Unknown',
          extractedText: result.Item.extractedText?.S || '',
          documentType: result.Item.documentType?.S || 'general'
        } : null;
      })
    );

    const validDocuments = documents.filter(d => d !== null);
    if (validDocuments.length < 2) {
      return formatErrorResponse('INVALID_REQUEST', 'Could not fetch all documents', 400);
    }

    let contradictions: Contradiction[] = [];

    try {
      // Build prompt for Bedrock
      const prompt = buildAnalysisPrompt(validDocuments, analysisType, notes);

      // Call Bedrock
      const command = new InvokeModelCommand({
        modelId: process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0',
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({
          anthropic_version: 'bedrock-2023-05-31',
          max_tokens: 4000,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      const response = await bedrockClient.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      contradictions = parseContradictions(responseBody);
    } catch (bedrockError: any) {
      logger.warn('Bedrock unavailable, using rule-based analysis', { error: bedrockError.message });
      // Fallback: Simple rule-based contradiction detection
      contradictions = detectContradictionsRuleBased(validDocuments);
    }

    // Store results in DynamoDB
    const analysisId = uuidv4();
    await dynamodbClient.send(new PutItemCommand({
      TableName: process.env.ANALYSES_TABLE_NAME,
      Item: {
        analysisId: { S: analysisId },
        userId: { S: userId },
        documentIds: { S: JSON.stringify(documentIds) },
        analysisType: { S: analysisType },
        contradictions: { S: JSON.stringify(contradictions) },
        status: { S: 'completed' },
        createdAt: { S: new Date().toISOString() }
      }
    }));

    const report: ContradictionReport = {
      reportId: analysisId,
      documentIds,
      contradictions,
      generatedAt: new Date().toISOString(),
    };

    logger.info('Contradiction analysis completed', { 
      reportId: report.reportId, 
      contradictionCount: contradictions.length 
    });

    return formatSuccessResponse(report);
  } catch (error) {
    logger.error('Contradiction analyzer error', error as Error);
    return formatErrorResponse('INTERNAL_ERROR', 'Failed to analyze contradictions', 500);
  }
}

function buildAnalysisPrompt(documents: any[], analysisType: string, notes?: string): string {
  const docContent = documents.map((doc, i) => 
    `Document ${i + 1} (${doc.fileName}):\n${doc.extractedText.substring(0, 5000)}`
  ).join('\n\n---\n\n');

  const analysisTypePrompt = {
    'witness_vs_police': 'Compare witness statements with police reports for contradictions.',
    'multi_witness': 'Cross-compare multiple witness statements for inconsistencies.',
    'timeline_inconsistency': 'Analyze timeline details across all documents for contradictions.',
    'custom_cross_review': 'Perform a comprehensive cross-document review.'
  }[analysisType] || 'Perform a general contradiction analysis.';

  return `You are a legal document analysis expert. ${analysisTypePrompt}

${notes ? `Additional context: ${notes}` : ''}

Analyze the following legal documents for contradictions:

${docContent}

For each contradiction found, identify:
1. The type of contradiction (timeline, location, statement, evidence)
2. Severity level (critical, moderate, minor)
3. The specific conflicting statements
4. Confidence score (0-100)

Return your analysis as JSON with this structure:
{
  "contradictions": [
    {
      "severity": "critical|moderate|minor",
      "description": "Description of the contradiction",
      "confidence": 85,
      "evidence": [
        {
          "documentId": "doc1",
          "pageNumber": 2,
          "text": "Conflicting statement",
          "lineNumbers": [14, 15]
        }
      ]
    }
  ]
}

If no contradictions are found, return an empty contradictions array.`;
}

function parseContradictions(response: any): Contradiction[] {
  try {
    const text = response.content?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const contradictions = parsed.contradictions || [];
      return contradictions.map((c: any, i: number) => ({
        contradictionId: uuidv4(),
        severity: c.severity || 'moderate',
        description: c.description || '',
        confidence: c.confidence || 75,
        evidence: c.evidence || []
      }));
    }
  } catch (e) {
    logger.error('Failed to parse Bedrock response:', e);
  }
  return [];
}

function detectContradictionsRuleBased(documents: any[]): Contradiction[] {
  const contradictions: Contradiction[] = [];
  
  // Simple keyword-based detection
  const doc1Text = documents[0]?.extractedText.toLowerCase() || '';
  const doc2Text = documents[1]?.extractedText.toLowerCase() || '';
  
  // Check for time contradictions
  const timePattern = /(\d{1,2}:\d{2}|\d{1,2}\s*(am|pm))/gi;
  const times1 = doc1Text.match(timePattern) || [];
  const times2 = doc2Text.match(timePattern) || [];
  
  if (times1.length > 0 && times2.length > 0 && times1[0] !== times2[0]) {
    contradictions.push({
      contradictionId: uuidv4(),
      severity: 'moderate',
      description: `Time discrepancy detected: Document 1 mentions "${times1[0]}" while Document 2 mentions "${times2[0]}"`,
      confidence: 65,
      evidence: [
        { documentId: documents[0].documentId, pageNumber: 1, text: `Contains time: ${times1[0]}`, lineNumbers: [1] },
        { documentId: documents[1].documentId, pageNumber: 1, text: `Contains time: ${times2[0]}`, lineNumbers: [1] }
      ]
    });
  }
  
  // If no contradictions found, add a note
  if (contradictions.length === 0) {
    contradictions.push({
      contradictionId: uuidv4(),
      severity: 'minor',
      description: 'Basic analysis complete. For detailed AI-powered analysis, please configure Bedrock access.',
      confidence: 50,
      evidence: []
    });
  }
  
  return contradictions;
}

