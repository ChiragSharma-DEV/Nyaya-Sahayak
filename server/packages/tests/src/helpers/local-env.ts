/**
 * packages/tests/src/helpers/local-env.ts
 *
 * Helper module for integration tests.
 * Provides pre-configured clients that connect to LocalStack
 * and local OpenSearch instead of real AWS services.
 */

import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { SQSClient } from '@aws-sdk/client-sqs';

const LOCALSTACK_ENDPOINT = process.env.AWS_ENDPOINT_URL ?? 'http://localhost:4566';
const OPENSEARCH_ENDPOINT = process.env.OPENSEARCH_ENDPOINT ?? 'http://localhost:9200';
const AWS_REGION = process.env.AWS_REGION ?? 'ap-south-1';

/** Shared AWS credential config for LocalStack */
const localstackCredentials = {
    region: AWS_REGION,
    endpoint: LOCALSTACK_ENDPOINT,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'test',
    },
    forcePathStyle: true, // Required for LocalStack S3
};

/** Pre-configured S3 client → LocalStack */
export const testS3Client = new S3Client(localstackCredentials);

/** Pre-configured DynamoDB client → LocalStack */
export const testDynamoDBClient = new DynamoDBClient(localstackCredentials);

/** Pre-configured DynamoDB Document client → LocalStack */
export const testDocumentClient = DynamoDBDocumentClient.from(testDynamoDBClient);

/** Pre-configured SQS client → LocalStack */
export const testSQSClient = new SQSClient(localstackCredentials);

/** OpenSearch endpoint for integration tests */
export const testOpenSearchEndpoint = OPENSEARCH_ENDPOINT;

// ----------------------------------------------------------------
// Table & bucket name helpers (read from env, fall back to defaults)
// ----------------------------------------------------------------
export const TEST_TABLES = {
    documents: process.env.DOCUMENTS_TABLE ?? 'nyaya-documents-local',
    users: process.env.USERS_TABLE ?? 'nyaya-users-local',
    queryHistory: process.env.QUERY_HISTORY_TABLE ?? 'nyaya-query-history-local',
} as const;

export const TEST_BUCKETS = {
    documents: process.env.DOCUMENT_BUCKET ?? 'nyaya-documents-local',
    drafts: process.env.DRAFTS_BUCKET ?? 'nyaya-drafts-local',
    exports: process.env.EXPORTS_BUCKET ?? 'nyaya-exports-local',
} as const;

export const TEST_INDEXES = {
    documents: process.env.OPENSEARCH_INDEX_DOCUMENTS ?? 'nyaya-documents',
    legal: process.env.OPENSEARCH_INDEX_LEGAL ?? 'nyaya-legal-corpus',
} as const;

// ----------------------------------------------------------------
// Readiness checks — call these in beforeAll() hooks
// ----------------------------------------------------------------

/** Polls LocalStack until S3 is ready (max 30s) */
export async function waitForLocalStack(timeoutMs = 30_000): Promise<void> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(`${LOCALSTACK_ENDPOINT}/_localstack/health`);
            if (res.ok) return;
        } catch (_) {
            // Not ready yet
        }
        await new Promise((r) => setTimeout(r, 1000));
    }
    throw new Error(`LocalStack not ready after ${timeoutMs}ms`);
}

/** Polls OpenSearch until cluster health is green/yellow (max 60s) */
export async function waitForOpenSearch(timeoutMs = 60_000): Promise<void> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(`${OPENSEARCH_ENDPOINT}/_cluster/health`);
            if (res.ok) {
                const data = (await res.json()) as { status: string };
                if (data.status === 'green' || data.status === 'yellow') return;
            }
        } catch (_) {
            // Not ready yet
        }
        await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error(`OpenSearch not ready after ${timeoutMs}ms`);
}

/** Creates an OpenSearch index if it doesn't exist yet */
export async function ensureOpenSearchIndex(
    index: string,
    mappings: Record<string, unknown> = {},
): Promise<void> {
    const res = await fetch(`${OPENSEARCH_ENDPOINT}/${index}`, { method: 'HEAD' });
    if (res.status === 404) {
        await fetch(`${OPENSEARCH_ENDPOINT}/${index}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mappings: {
                    properties: {
                        documentId: { type: 'keyword' },
                        content: { type: 'text' },
                        embedding: { type: 'knn_vector', dimension: 1536 },
                        ...mappings,
                    },
                },
                settings: {
                    index: {
                        knn: true,
                        number_of_shards: 1,
                        number_of_replicas: 0,
                    },
                },
            }),
        });
    }
}
