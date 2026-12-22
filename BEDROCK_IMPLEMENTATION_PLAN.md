# AWS Bedrock Implementation Plan for Contradiction Analysis

## Overview
This document outlines the complete implementation plan to integrate AWS Bedrock (Claude 3.5 Sonnet) into the contradiction analysis feature. Currently, the feature has the frontend UI but lacks the backend AI-powered analysis.

---

## Current Architecture

### Existing Components:
1. **Frontend** (`client/src/features/contradiction-analysis/`)
   - `DocumentSelector.tsx` - Document selection UI
   - `AnalysisRequestForm.tsx` - Analysis configuration form
   - `services/analysisService.ts` - API service to call backend
   - `types/analysis.types.ts` - TypeScript types

2. **Backend Lambda** (`server/packages/lambda-functions/contradiction-analyzer/`)
   - `analyze-handler/index.ts` - Lambda handler (needs implementation)
   - Has Bedrock SDK imported but not used

3. **Infrastructure** (`server/packages/infrastructure/`)
   - `lib/compute-stack.ts` - Lambda definitions
   - `lib/storage-stack.ts` - DynamoDB tables

---

## Implementation Plan

### Phase 1: Infrastructure Updates

#### 1.1 Update Compute Stack (IAM Permissions)
**File:** `server/packages/infrastructure/lib/compute-stack.ts`

Add Bedrock invoke permissions to the contradiction analyzer Lambda:

```typescript
import * as iam from 'aws-cdk-lib/aws-iam';

// Add to contradictionAnalyzer role
contradictionAnalyzer.addToRolePolicy(new iam.PolicyStatement({
  effect: iam.Effect.ALLOW,
  actions: [
    'bedrock:InvokeModel',
    'bedrock:ListFoundationModels'
  ],
  resources: [
    `arn:aws:bedrock:${process.env.CDK_DEFAULT_REGION || 'us-east-1'}::foundation-model/anthropic.claude-3-5-sonnet-20241022-v2:0`
  ]
}));
```

#### 1.2 Update Storage Stack (Analysis Results Table)
**File:** `server/packages/infrastructure/lib/storage-stack.ts`

Add a new DynamoDB table for storing analysis results:

```typescript
// Add to storage-stack.ts
const analysesTable = new dynamodb.Table(this, 'AnalysesTable', {
  tableName: `${serviceName}-analyses`,
  partitionKey: { name: 'analysisId', type: dynamodb.AttributeType.STRING },
  sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
  removalPolicy: cdk.RemovalPolicy.RETAIN,
});

// Add GSI for querying by user/document
analysesTable.addGlobalSecondaryIndex({
  indexName: 'byUser',
  partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
  sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
});
```

---

### Phase 2: Lambda Handler Implementation

#### 2.1 Update Environment Variables
**File:** `server/packages/infrastructure/lib/compute-stack.ts`

```typescript
// Add environment variables to Lambda
contradictionAnalyzer.addEnvironment('BEDROCK_REGION', process.env.BEDROCK_REGION || 'us-east-1');
contradictionAnalyzer.addEnvironment('BEDROCK_MODEL_ID', 'anthropic.claude-3-5-sonnet-20241022-v2:0');
contradictionAnalyzer.addEnvironment('DOCUMENTS_TABLE_NAME', documentsTable.tableName);
contradictionAnalyzer.addEnvironment('ANALYSES_TABLE_NAME', analysesTable.tableName);
```

#### 2.2 Implement Lambda Handler
**File:** `server/packages/lambda-functions/contradiction-analyzer/analyze-handler/index.ts`

Full implementation needed:

```typescript
import { DynamoDBClient, GetItemCommand, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { v4 as uuidv4 } from 'uuid';

const dynamodbClient = new DynamoDBClient({});
const bedrockClient = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || 'us-east-1' });

interface Document {
  documentId: string;
  fileName: string;
  extractedText: string;
  documentType: string;
}

interface Contradiction {
  contradictionId: string;
  severity: 'critical' | 'moderate' | 'minor';
  description: string;
  confidence: number;
  evidence: {
    documentId: string;
    pageNumber: number;
    text: string;
    lineNumbers: number[];
  }[];
}

export const handler = async (event: {
  documentIds: string[];
  analysisType: string;
  notes?: string;
  userId: string;
}) => {
  const { documentIds, analysisType, notes, userId } = event;
  
  // 1. Fetch documents from DynamoDB
  const documents: Document[] = await Promise.all(
    documentIds.map(async (docId) => {
      const result = await dynamodbClient.send(new GetItemCommand({
        TableName: process.env.DOCUMENTS_TABLE_NAME,
        Key: { documentId: { S: docId } }
      }));
      return result.Item;
    })
  );

  // 2. Build prompt for Bedrock
  const prompt = buildAnalysisPrompt(documents, analysisType, notes);

  // 3. Call Bedrock
  const bedrockResponse = await bedrockClient.send(new InvokeModelCommand({
    modelId: process.env.BEDROCK_MODEL_ID,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })
  }));

  // 4. Parse response
  const responseBody = JSON.parse(new TextDecoder().decode(bedrockResponse.body));
  const contradictions = parseContradictions(responseBody);

  // 5. Store results in DynamoDB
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

  return { analysisId, contradictions };
};

function buildAnalysisPrompt(documents: Document[], analysisType: string, notes?: string): string {
  const docContent = documents.map((doc, i) => 
    `Document ${i + 1} (${doc.fileName}):\n${doc.extractedText}`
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
      return parsed.contradictions || [];
    }
  } catch (e) {
    console.error('Failed to parse Bedrock response:', e);
  }
  return [];
}
```

---

### Phase 3: API Integration

#### 3.1 Verify API Endpoint
**File:** `server/packages/infrastructure/lib/api-stack.ts`

Ensure the API Gateway endpoint is correctly configured:

```typescript
// Add route for contradiction analysis
const contradictionResource = api.root.addResource('analysis');
contradictionResource.addMethod('POST', new LambdaIntegration(contradictionAnalyzer));
```

---

### Phase 4: Frontend Updates (Optional Error Handling)

#### 4.1 Add Error State Display
**File:** `client/src/features/contradiction-analysis/components/AnalysisRequestForm.tsx`

The form should handle API errors gracefully:

```typescript
const [error, setError] = useState<string | null>(null);

const handleSubmit = async (e: React.FormEvent) => {
  // ... existing code ...
  try {
    const result = await analysisService.startContradictionAnalysis(...);
    navigate(...);
  } catch (err) {
    setError('Failed to start analysis. Please try again or ensure documents are processed.');
  }
};

// Add error display in JSX
{error && <Alert severity="error">{error}</Alert>}
```

---

## Environment Variables Required

| Variable | Description | Example |
|----------|-------------|---------|
| `BEDROCK_REGION` | AWS region for Bedrock | `us-east-1` |
| `BEDROCK_MODEL_ID` | Bedrock model ID | `anthropic.claude-3-5-sonnet-20241022-v2:0` |
| `DOCUMENTS_TABLE_NAME` | DynamoDB table for documents | `nyaya-documents` |
| `ANALYSES_TABLE_NAME` | DynamoDB table for analyses | `nyaya-analyses` |

---

## Testing Plan

### Unit Tests
1. Test prompt building for each analysis type
2. Test response parsing logic
3. Test error handling for API failures

### Integration Tests
1. Test Lambda with sample documents
2. Verify DynamoDB storage
3. Test end-to-end flow with frontend

### Manual Testing
1. Upload test documents
2. Select documents for analysis
3. Verify analysis completes
4. Check results in report view

---

## Cost Estimation

- **Bedrock (Claude 3.5 Sonnet)**: ~$3.00 per 1M input tokens, ~$15.00 per 1M output tokens
- **DynamoDB**: Minimal cost for storage
- **Lambda**: Minimal for typical usage

For 2 documents with ~10 pages each: approximately ₹50-100 per analysis

---

## Dependencies to Install

```bash
# In server/packages/lambda-functions/contradiction-analyzer/
npm install @aws-sdk/client-dynamodb @aws-sdk/client-bedrock-runtime uuid
npm install --save-dev @types/uuid
```

---

## Files to Modify Summary

| File | Changes |
|------|---------|
| `server/packages/infrastructure/lib/compute-stack.ts` | Add IAM permissions, env vars |
| `server/packages/infrastructure/lib/storage-stack.ts` | Add analyses DynamoDB table |
| `server/packages/infrastructure/lib/api-stack.ts` | Verify API endpoint |
| `server/packages/lambda-functions/contradiction-analyzer/analyze-handler/index.ts` | Full implementation |
| `client/src/features/contradiction-analysis/components/AnalysisRequestForm.tsx` | Optional error handling |

---

## Implementation Order

1. **First**: Update infrastructure (IAM, DynamoDB table)
2. **Second**: Implement Lambda handler with Bedrock
