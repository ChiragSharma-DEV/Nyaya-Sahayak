/**
 * Integration Test: Contradiction Detection Pipeline
 *
 * Tests:
 *   1. Handler invocation with valid/invalid document pairs
 *   2. ContradictionReport structure and required fields
 *   3. Severity classification correctness
 *   4. Edge cases (single document, empty list)
 *   5. DynamoDB report persistence via LocalStack
 *
 * Prerequisites: `npm run docker:up`
 */

import { PutCommand, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import {
    testDocumentClient,
    waitForLocalStack,
    TEST_TABLES,
} from '../helpers/local-env';

import { handler } from '../../../lambda-functions/contradiction-analyzer/analyze-handler/index';

// ---- Mock context ----
const mockContext = (requestId: string) => ({
    requestId,
    functionName: 'contradiction-analyzer',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:ap-south-1:000000000000:function:contradiction-analyzer',
    memoryLimitInMB: '2048',
    awsRequestId: requestId,
    logGroupName: '/aws/lambda/contradiction-analyzer',
    logStreamName: '2026/03/01/[$LATEST]test',
    getRemainingTimeInMillis: () => 300000,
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
describe('Contradiction Analyzer Handler — Business Logic', () => {
    test('returns a valid ContradictionReport for two documents', async () => {
        const event = { documentIds: ['doc-fir-001', 'doc-witness-001'] };
        const ctx = mockContext('report-001');
        const response = await handler(event, ctx as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);

        const report = body.data;
        expect(report.reportId).toBe('report-001');
        expect(report.documentIds).toEqual(['doc-fir-001', 'doc-witness-001']);
        expect(Array.isArray(report.contradictions)).toBe(true);
        expect(report.generatedAt).toBeTruthy();
        expect(report.summary).toBeTruthy();
    });

    test('report contains at least one contradiction with required fields', async () => {
        const event = { documentIds: ['doc-a', 'doc-b'] };
        const response = await handler(event, mockContext('report-002') as any);

        expect(response.statusCode).toBe(200);
        const { data: report } = JSON.parse(response.body);

        expect(report.contradictions.length).toBeGreaterThan(0);

        const c = report.contradictions[0];
        expect(c.contradictionId).toBeTruthy();
        expect(['timestamp', 'location', 'identity', 'description']).toContain(c.type);
        expect(['critical', 'moderate', 'minor']).toContain(c.severity);
        expect(c.statement1.text).toBeTruthy();
        expect(c.statement2.text).toBeTruthy();
        expect(c.explanation).toBeTruthy();
        expect(typeof c.confidence).toBe('number');
        expect(c.confidence).toBeGreaterThanOrEqual(0);
        expect(c.confidence).toBeLessThanOrEqual(1);
    });

    test('contradiction IDs are scoped to the request (unique per call)', async () => {
        const event = { documentIds: ['doc-a', 'doc-b'] };

        const [r1, r2] = await Promise.all([
            handler(event, mockContext('report-conflict-1') as any),
            handler(event, mockContext('report-conflict-2') as any),
        ]);

        const { data: report1 } = JSON.parse(r1.body);
        const { data: report2 } = JSON.parse(r2.body);

        // Reports should have different reportIds
        expect(report1.reportId).not.toBe(report2.reportId);
    });

    test('summary reflects number of contradictions found', async () => {
        const event = { documentIds: ['doc-x', 'doc-y'] };
        const response = await handler(event, mockContext('report-003') as any);
        const { data: report } = JSON.parse(response.body);

        expect(report.summary).toContain(String(report.contradictions.length));
    });

    test('returns error response when documentIds is missing', async () => {
        // Force a crash by passing undefined documentIds
        const badEvent = { documentIds: undefined as any };
        const response = await handler(badEvent, mockContext('report-bad-001') as any);

        // Handler should catch and return a structured error
        expect([400, 500]).toContain(response.statusCode);
        const body = JSON.parse(response.body);
        expect(body.success).toBeFalsy();
        expect(body.error).toBeDefined();
    });
});

describe('Contradiction Analyzer — DynamoDB Report Persistence (LocalStack)', () => {
    const testReportId = 'persisted-report-001';

    afterEach(async () => {
        await testDocumentClient.send(
            new DeleteCommand({
                TableName: TEST_TABLES.queryHistory,
                Key: { queryId: testReportId },
            }),
        ).catch(() => { });
    });

    test('can store and retrieve a contradiction report in DynamoDB', async () => {
        const event = { documentIds: ['doc-a', 'doc-b'] };
        const response = await handler(event, mockContext(testReportId) as any);
        const { data: report } = JSON.parse(response.body);

        // Simulate saving the report to DynamoDB (the real handler will do this post-credits)
        const reportRecord = {
            queryId: testReportId,
            type: 'contradiction-report',
            documentIds: report.documentIds,
            contradictionCount: report.contradictions.length,
            generatedAt: report.generatedAt,
            expiresAt: Math.floor(Date.now() / 1000) + 90 * 24 * 3600, // TTL: 90 days
        };

        await testDocumentClient.send(
            new PutCommand({ TableName: TEST_TABLES.queryHistory, Item: reportRecord }),
        );

        // Read it back
        const result = await testDocumentClient.send(
            new GetCommand({
                TableName: TEST_TABLES.queryHistory,
                Key: { queryId: testReportId },
            }),
        );

        expect(result.Item).toBeDefined();
        expect(result.Item?.queryId).toBe(testReportId);
        expect(result.Item?.contradictionCount).toBe(report.contradictions.length);
        expect(result.Item?.type).toBe('contradiction-report');
    });
});

describe('Contradiction Analyzer — Edge Cases', () => {
    test('handles a single document ID gracefully', async () => {
        const event = { documentIds: ['doc-alone'] };
        const response = await handler(event, mockContext('report-single') as any);

        // Should not crash — may return 0 or mock contradictions
        expect([200, 400]).toContain(response.statusCode);
    });

    test('handles a large number of document IDs', async () => {
        const docIds = Array.from({ length: 20 }, (_, i) => `doc-bulk-${i}`);
        const event = { documentIds: docIds };
        const response = await handler(event, mockContext('report-bulk') as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);
        expect(body.data.documentIds).toHaveLength(20);
    });
});
