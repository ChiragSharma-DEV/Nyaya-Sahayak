# Bedrock Knowledge Base Integration for Contradiction Analysis

## Overview
Since you already have Bedrock Knowledge Bases set up (Constitution, BNS, BNSS), we will integrate them into the contradiction analysis workflow.

## Architecture

### Current Setup (Already Exists)
- **Knowledge Bases**: Constitution, BNS, BNSS (in `ai-stack.ts`)
- **Vector Store**: OpenSearch/AOSS for embeddings
- **S3 Data Sources**: Legal documents indexed in knowledge bases

### Contradiction Analysis Flow

1. User selects documents
2. Lambda receives document IDs
3. Fetch document text from DynamoDB
4. Retrieve relevant legal context from Knowledge Base (optional)
5. Send to Bedrock (Claude) for contradiction analysis
6. Parse results & store in DynamoDB
7. Return analysis to frontend

## Implementation

### Option 1: With Knowledge Base (Recommended for Legal Context)

```typescript
import { BedrockAgentRuntimeClient, RetrieveCommand } from '@aws-sdk/client-bedrock-agent-runtime';

const bedrockAgentClient = new BedrockAgentRuntimeClient({ 
  region: process.env.BEDROCK_REGION || 'us-east-1' 
});

export const handler = async (event) => {
  const { documentIds, analysisType, notes, userId } = event;
  
  // 1. Fetch user documents from DynamoDB
  const documents = await fetchDocumentsFromDynamoDB(documentIds);
  
  // 2. Retrieve relevant legal context from Knowledge Base
  const legalContext = await retrieveFromKnowledgeBase(
    documents.map(d => d.extractedText).join(' '),
    process.env.KNOWLEDGE_BASE_ID
  );
  
  // 3. Build prompt with both document content AND legal context
  const prompt = buildPromptWithContext(documents, legalContext, analysisType, notes);
  
  // 4. Call Bedrock (Claude) for analysis
  const analysisResult = await callBedrock(prompt);
  
  // 5. Store results
  await storeAnalysisResult(analysisResult);
  
  return analysisResult;
};

async function retrieveFromKnowledgeBase(queryText: string, kbId: string) {
  const command = new RetrieveCommand({
    knowledgeBaseId: kbId,
    retrievalQuery: {
      text: queryText.substring(0, 10000)
    },
    retrievalConfiguration: {
      vectorSearchConfiguration: {
        numberOfResults: 5
      }
    }
  });
  
  const response = await bedrockAgentClient.send(command);
  return response.retrievalResults?.map(r => r.content?.text || '').join('\n\n') || '';
}
```

### Option 2: Direct Documents Only (Simpler)

```typescript
const prompt = `Analyze these legal documents for contradictions:

${documents.map((doc, i) => `Document ${i+1}: ${doc.extractedText}`).join('\n\n---\n\n')}

Analysis Type: ${analysisType}
${notes ? `Additional Notes: ${notes}` : ''}

Find all contradictions and return JSON.`;
```

## Files to Update

| File | Changes |
|------|---------|
| `server/packages/lambda-functions/contradiction-analyzer/analyze-handler/index.ts` | Implement with Knowledge Base retrieval |
| `server/packages/infrastructure/lib/compute-stack.ts` | Add Knowledge Base permissions to Lambda |
| `server/packages/infrastructure/lib/ai-stack.ts` | (Already exists) Knowledge Base setup |

## Environment Variables Needed

```
KNOWLEDGE_BASE_ID=          # Your existing KB ID (from ai-stack outputs)
BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0
DOCUMENTS_TABLE_NAME=nyaya-documents
```

## IAM Permissions Required

Add to Lambda role in `compute-stack.ts`:

```typescript
contradictionAnalyzer.addToRolePolicy(new iam.PolicyStatement({
  effect: iam.Effect.ALLOW,
  actions: [
    'bedrock:InvokeModel',
    'bedrock:Retrieve'
  ],
  resources: [
    `arn:aws:bedrock:${region}::foundation-model/anthropic.claude-3-5-sonnet-20241022-v2:0`,
    `arn:aws:bedrock:${region}:${account}:knowledge-base/*`
  ]
}));
```

## Recommendation

For contradiction analysis, I recommend **Option 1 (with Knowledge Base)** because:
1. It provides legal context (IPC sections, relevant statutes)
2. Helps identify if contradictions relate to legal provisions
3. You already have the infrastructure set up

However, if you want faster/simpler implementation, use **Option 2** (direct documents) first, then upgrade to Option 1 later.

## Next Steps

Would you like me to:
1. Implement Option 1 (with Knowledge Base retrieval)?
2. Implement Option 2 (direct documents only)?
3. Start with Option 2 and add Knowledge Base later?
