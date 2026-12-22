import { S3Event, Context } from 'aws-lambda';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { DynamoDBClient, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { Client } from '@opensearch-project/opensearch';

const s3 = new S3Client({ region: 'us-east-1' });
const dynamodb = new DynamoDBClient({ region: 'us-east-1' });
const bedrock = new BedrockRuntimeClient({ region: 'us-east-1' });
const opensearch = new Client({
  node: process.env.OPENSEARCH_ENDPOINT!,
  auth: {
    username: process.env.OPENSEARCH_USER || 'admin',
    password: process.env.OPENSEARCH_PASSWORD || 'admin',
  },
});

export const handler = async (event: S3Event, context: Context) => {
  try {
    for (const record of event.Records) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key);
      
      console.log(`Processing document: s3://${bucket}/${key}`);

      // Extract documentId from S3 key (format: uploads/{documentId}/{fileName})
      const documentId = key.split('/')[1];
      
      // Get file from S3
      const getObjectCommand = new GetObjectCommand({ Bucket: bucket, Key: key });
      const response = await s3.send(getObjectCommand);
      const fileContent = await response.Body?.transformToString();

      if (!fileContent) {
        console.error('Failed to read file content');
        continue;
      }

      // Chunk text (simple split for now)
      const chunks = chunkText(fileContent, 1000, 200);
      console.log(`Created ${chunks.length} chunks`);

      // Generate embeddings and index
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        
        // Generate embedding using Bedrock Titan
        const embeddingCommand = new InvokeModelCommand({
          modelId: 'amazon.titan-embed-text-v1',
          body: JSON.stringify({ inputText: chunk.text }),
          contentType: 'application/json',
          accept: 'application/json',
        });

        const embeddingResponse = await bedrock.send(embeddingCommand);
        const embeddingBody = JSON.parse(new TextDecoder().decode(embeddingResponse.body));
        const embedding = embeddingBody.embedding;

        // Index to OpenSearch
        await opensearch.index({
          index: 'legal-documents-vectors',
          id: `${documentId}-chunk-${i}`,
          body: {
            documentId,
            chunkIndex: i,
            text: chunk.text,
            embedding,
            createdAt: new Date().toISOString(),
          },
        });
      }

      // Update document status to completed
      await dynamodb.send(
        new UpdateItemCommand({
          TableName: process.env.DOCUMENTS_TABLE!,
          Key: { documentId: { S: documentId } },
          UpdateExpression: 'SET #status = :status, #indexedAt = :indexedAt',
          ExpressionAttributeNames: {
            '#status': 'status',
            '#indexedAt': 'indexedAt',
          },
          ExpressionAttributeValues: {
            ':status': { S: 'completed' },
            ':indexedAt': { S: new Date().toISOString() },
          },
        })
      );

      console.log(`Document ${documentId} indexed successfully`);
    }
  } catch (error) {
    console.error('Document processor error:', error);
    throw error;
  }
};

function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): Array<{ text: string }> {
  const chunks: Array<{ text: string }> = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({ text: text.substring(start, end) });
    start = end - overlap;
  }

  return chunks;
}
