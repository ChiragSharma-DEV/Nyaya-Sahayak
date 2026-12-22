/**
 * Integration Test: Draft Generation Pipeline
 *
 * Tests:
 *   1. Handler returns a valid GeneratedDraft structure
 *   2. Draft metadata (word count, citation count, sections)
 *   3. Different document types produce drafts with correct type
 *   4. Draft storage in S3 via LocalStack
 *   5. Draft record persistence in DynamoDB via LocalStack
 *   6. Edge cases: missing fields, unsupported document types
 *
 * Prerequisites: `npm run docker:up`
 */

import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { PutCommand, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import {
    testS3Client,
    testDocumentClient,
    waitForLocalStack,
    TEST_BUCKETS,
    TEST_TABLES,
} from '../helpers/local-env';

import { handler } from '../../../lambda-functions/draft-generator/draft-handler/index';

const mockContext = (requestId: string) => ({
    requestId,
    functionName: 'draft-generator',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:ap-south-1:000000000000:function:draft-handler',
    memoryLimitInMB: '2048',
    awsRequestId: requestId,
    logGroupName: '/aws/lambda/draft-handler',
    logStreamName: '2026/03/01/[$LATEST]test',
    getRemainingTimeInMillis: () => 180000,
    done: () => { },
    fail: () => { },
    succeed: () => { },
    callbackWaitsForEmptyEventLoop: false,
});

beforeAll(async () => {
    await waitForLocalStack();
}, 30_000);

// ---------------------------------------------------------------
// Tests
// ---------------------------------------------------------------
describe('Draft Generator Handler — Response Structure', () => {
    test('returns a valid GeneratedDraft for a bail application', async () => {
        const event = {
            documentType: 'bail_application',
            caseDetails: {
                clientName: 'Mr. Rajesh Kumar',
                caseNumber: 'CR/2024/001',
                court: 'Sessions Court, Mumbai',
                charges: ['Section 302 IPC'],
            },
            instructions: 'Generate a bail application emphasizing clean criminal record',
        };

        const response = await handler(event as any, mockContext('draft-001') as any);
        expect(response.statusCode).toBe(200);

        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);

        const draft = body.data;
        expect(draft.draftId).toBe('draft-001');
        expect(draft.documentType).toBe('bail_application');
        expect(draft.content).toBeTruthy();
        expect(draft.generatedAt).toBeTruthy();
        expect(Array.isArray(draft.citations)).toBe(true);
    });

    test('draft metadata contains required fields', async () => {
        const event = {
            documentType: 'legal_notice',
            caseDetails: { clientName: 'Priya Sharma', caseNumber: 'CV/2024/002' },
        };

        const response = await handler(event as any, mockContext('draft-002') as any);
        const { data: draft } = JSON.parse(response.body);

        expect(draft.metadata).toBeDefined();
        expect(typeof draft.metadata.wordCount).toBe('number');
        expect(typeof draft.metadata.citationCount).toBe('number');
        expect(Array.isArray(draft.metadata.sections)).toBe(true);
        expect(draft.metadata.sections.length).toBeGreaterThan(0);
    });

    test('word count is positive', async () => {
        const event = {
            documentType: 'petition',
            caseDetails: { clientName: 'Amit Patel', caseNumber: 'WP/2024/003' },
        };

        const response = await handler(event as any, mockContext('draft-003') as any);
        const { data: draft } = JSON.parse(response.body);

        expect(draft.metadata.wordCount).toBeGreaterThan(0);
    });

    test('citation count matches citations array length', async () => {
        const event = {
            documentType: 'written_statement',
            caseDetails: { clientName: 'Sunita Devi', caseNumber: 'CS/2024/004' },
        };

        const response = await handler(event as any, mockContext('draft-004') as any);
        const { data: draft } = JSON.parse(response.body);

        expect(draft.metadata.citationCount).toBe(draft.citations.length);
    });

    test('different document types preserve the requested type', async () => {
        const types = ['bail_application', 'legal_notice', 'petition', 'written_statement', 'affidavit'];

        for (const [i, documentType] of types.entries()) {
            const event = { documentType, caseDetails: { clientName: 'Test Client', caseNumber: `CASE/00${i}` } };
            const response = await handler(event as any, mockContext(`draft-type-${i}`) as any);

            expect(response.statusCode).toBe(200);
            const { data: draft } = JSON.parse(response.body);
            expect(draft.documentType).toBe(documentType);
        }
    });

    test('concurrent draft requests produce independent drafts', async () => {
        const events = [
            { documentType: 'bail_application', caseDetails: { clientName: 'Client A' } },
            { documentType: 'legal_notice', caseDetails: { clientName: 'Client B' } },
        ];

        const [r1, r2] = await Promise.all([
            handler(events[0] as any, mockContext('draft-concurrent-1') as any),
            handler(events[1] as any, mockContext('draft-concurrent-2') as any),
        ]);

        const draft1 = JSON.parse(r1.body).data;
        const draft2 = JSON.parse(r2.body).data;

        expect(draft1.draftId).not.toBe(draft2.draftId);
        expect(draft1.documentType).toBe('bail_application');
        expect(draft2.documentType).toBe('legal_notice');
    });
});

describe('Draft Generator — S3 Storage Integration (LocalStack)', () => {
    const testDraftId = 'draft-s3-001';
    const s3Key = `drafts/${testDraftId}.txt`;

    afterEach(async () => {
        await testS3Client.send(
            new DeleteObjectCommand({ Bucket: TEST_BUCKETS.drafts, Key: s3Key }),
        ).catch(() => { });
    });

    test('can store a generated draft to LocalStack S3', async () => {
        const event = {
            documentType: 'bail_application',
            caseDetails: { clientName: 'S3 Test Client', caseNumber: 'S3/2024/001' },
        };

        const response = await handler(event as any, mockContext(testDraftId) as any);
        const { data: draft } = JSON.parse(response.body);

        // Simulate storing draft content to S3
        await testS3Client.send(
            new PutObjectCommand({
                Bucket: TEST_BUCKETS.drafts,
                Key: s3Key,
                Body: Buffer.from(draft.content),
                ContentType: 'text/plain',
                Metadata: {
                    draftId: draft.draftId,
                    documentType: draft.documentType,
                },
            }),
        );

        // Verify it's stored
        const result = await testS3Client.send(
            new GetObjectCommand({ Bucket: TEST_BUCKETS.drafts, Key: s3Key }),
        );

        expect(result.ContentType).toBe('text/plain');
        expect(result.Metadata?.draftid).toBe(testDraftId);
        expect(result.Body).toBeDefined();
    });
});

describe('Draft Generator — DynamoDB Persistence (LocalStack)', () => {
    const testDraftId = 'draft-dynamo-001';

    afterEach(async () => {
        await testDocumentClient.send(
            new DeleteCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testDraftId } }),
        ).catch(() => { });
    });

    test('can persist draft metadata to DynamoDB', async () => {
        const event = {
            documentType: 'legal_notice',
            caseDetails: { clientName: 'DynamoDB Client', caseNumber: 'DB/2024/001' },
        };

        const response = await handler(event as any, mockContext(testDraftId) as any);
        const { data: draft } = JSON.parse(response.body);

        // Simulate saving draft record
        const draftRecord = {
            queryId: testDraftId,
            type: 'draft',
            documentType: draft.documentType,
            draftId: draft.draftId,
            generatedAt: draft.generatedAt,
            wordCount: draft.metadata.wordCount,
            citationCount: draft.metadata.citationCount,
            expiresAt: Math.floor(Date.now() / 1000) + 180 * 24 * 3600, // TTL: 180 days
        };

        await testDocumentClient.send(
            new PutCommand({ TableName: TEST_TABLES.queryHistory, Item: draftRecord }),
        );

        const result = await testDocumentClient.send(
            new GetCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testDraftId } }),
        );

        expect(result.Item).toBeDefined();
        expect(result.Item?.draftId).toBe(testDraftId);
        expect(result.Item?.documentType).toBe('legal_notice');
        expect(result.Item?.type).toBe('draft');
    });
});

describe('Draft Generator — Edge Cases', () => {
    test('handles missing case details gracefully', async () => {
        const event = { documentType: 'bail_application' }; // No caseDetails
        const response = await handler(event as any, mockContext('draft-edge-001') as any);

        // Should not crash with 500 — can return 200 with generic content or 400
        expect([200, 400]).toContain(response.statusCode);
    });

    test('handles missing documentType gracefully', async () => {
        const event = { caseDetails: { clientName: 'Test' } }; // No documentType
        const response = await handler(event as any, mockContext('draft-edge-002') as any);

        expect([200, 400]).toContain(response.statusCode);
    });
});
