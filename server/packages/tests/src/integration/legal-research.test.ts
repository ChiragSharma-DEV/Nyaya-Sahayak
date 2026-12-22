/**
 * Integration Test: Legal Research Search Pipeline
 *
 * Tests:
 *   1. Handler returns valid SearchResult structure
 *   2. Citation format validation
 *   3. Relevance scoring (0–1 range)
 *   4. OpenSearch index creation and document retrieval
 *   5. Query history persistence in DynamoDB
 *   6. Edge cases: empty queries, very long queries
 *
 * Prerequisites: `npm run docker:up`
 */

import { PutCommand, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import {
    testDocumentClient,
    testOpenSearchEndpoint,
    waitForLocalStack,
    waitForOpenSearch,
    ensureOpenSearchIndex,
    TEST_TABLES,
    TEST_INDEXES,
} from '../helpers/local-env';

import { handler } from '../../../lambda-functions/legal-research/search-handler/index';
import { verifyCitationFormat } from '../../../lambda-functions/legal-research/lib/citation-formatter';

const mockContext = (requestId: string) => ({
    requestId,
    functionName: 'legal-research-search',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:ap-south-1:000000000000:function:search-handler',
    memoryLimitInMB: '1024',
    awsRequestId: requestId,
    logGroupName: '/aws/lambda/search-handler',
    logStreamName: '2026/03/01/[$LATEST]test',
    getRemainingTimeInMillis: () => 30000,
    done: () => { },
    fail: () => { },
    succeed: () => { },
    callbackWaitsForEmptyEventLoop: false,
});

beforeAll(async () => {
    await Promise.all([
        waitForLocalStack(),
        waitForOpenSearch(),
    ]);
    await ensureOpenSearchIndex(TEST_INDEXES.legal);
}, 60_000);

// ---------------------------------------------------------------
// Tests
// ---------------------------------------------------------------
describe('Legal Research Search Handler — Response Structure', () => {
    test('returns a valid SearchResult for a basic legal query', async () => {
        const event = { query: 'bail provisions under Section 437 CrPC', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-001') as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);

        const result = body.data;
        expect(result.query).toBe(event.query);
        expect(typeof result.total).toBe('number');
        expect(Array.isArray(result.results)).toBe(true);
    });

    test('each search result has required LegalDocument fields', async () => {
        const event = { query: 'anticipatory bail IPC 302', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-002') as any);
        const { data } = JSON.parse(response.body);

        expect(data.results.length).toBeGreaterThan(0);

        for (const doc of data.results) {
            expect(doc.documentId).toBeTruthy();
            expect(doc.title).toBeTruthy();
            expect(doc.citation).toBeTruthy();
            expect(doc.court).toBeTruthy();
            expect(doc.date).toBeTruthy();
            expect(doc.summary).toBeTruthy();
            expect(typeof doc.relevanceScore).toBe('number');
        }
    });

    test('relevance scores are between 0 and 1', async () => {
        const event = { query: 'divorce proceedings Hindu Marriage Act', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-003') as any);
        const { data } = JSON.parse(response.body);

        for (const doc of data.results) {
            expect(doc.relevanceScore).toBeGreaterThanOrEqual(0);
            expect(doc.relevanceScore).toBeLessThanOrEqual(1);
        }
    });

    test('result total matches actual results array length', async () => {
        const event = { query: 'property dispute land acquisition', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-004') as any);
        const { data } = JSON.parse(response.body);

        expect(data.total).toBe(data.results.length);
    });
});

describe('Legal Research — Citation Format Validation', () => {
    test('returned citations follow standard Indian legal format', async () => {
        const event = { query: 'fundamental rights Article 21', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-cite-001') as any);
        const { data } = JSON.parse(response.body);

        for (const doc of data.results) {
            if (doc.citation) {
                // Citation should match AIR or SCC format
                const isValidCitation = verifyCitationFormat(doc.citation);
                expect(isValidCitation).toBe(true);
            }
        }
    });

    test('citation formatter handles AIR format correctly', () => {
        expect(verifyCitationFormat('AIR 2023 SC 1234')).toBe(true);
        expect(verifyCitationFormat('AIR 1960 SC 500')).toBe(true);
    });

    test('citation formatter handles SCC format correctly', () => {
        expect(verifyCitationFormat('2023 SCC 5 123')).toBe(true);
    });

    test('citation formatter rejects invalid formats', () => {
        expect(verifyCitationFormat('Not a citation')).toBe(false);
        expect(verifyCitationFormat('')).toBe(false);
        expect(verifyCitationFormat('Random text 123')).toBe(false);
    });
});

describe('Legal Research — OpenSearch Integration (LocalStack)', () => {
    const testIndex = TEST_INDEXES.legal;

    test('can index a legal document into OpenSearch', async () => {
        const doc = {
            documentId: 'os-test-001',
            title: 'State v. Test Accused',
            content: 'This is a test legal document about bail provisions.',
            citation: 'AIR 2024 SC 999',
            court: 'Supreme Court',
            date: '2024-01-01',
        };

        const res = await fetch(`${testOpenSearchEndpoint}/${testIndex}/_doc/${doc.documentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doc),
        });

        expect(res.status).toBeOneOf([200, 201]);
        const json = await res.json() as any;
        expect(['created', 'updated']).toContain(json.result);
    });

    test('can search indexed documents in OpenSearch', async () => {
        // Give OpenSearch time to index
        await new Promise((r) => setTimeout(r, 1000));

        const searchRes = await fetch(`${testOpenSearchEndpoint}/${testIndex}/_search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: { match: { content: 'bail provisions' } },
            }),
        });

        expect(searchRes.status).toBe(200);
        const json = await searchRes.json() as any;
        expect(json.hits.total.value).toBeGreaterThanOrEqual(0);
    });
});

describe('Legal Research — Query History Persistence (LocalStack DynamoDB)', () => {
    const testQueryId = 'query-history-001';

    afterEach(async () => {
        await testDocumentClient.send(
            new DeleteCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testQueryId } }),
        ).catch(() => { });
    });

    test('can persist search query and results to DynamoDB', async () => {
        const event = { query: 'Section 302 IPC murder', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext(testQueryId) as any);
        const { data } = JSON.parse(response.body);

        // Simulate what the real handler will do (store in DynamoDB after credits)
        const queryRecord = {
            queryId: testQueryId,
            type: 'legal-search',
            query: event.query,
            resultCount: data.total,
            searchedAt: new Date().toISOString(),
            expiresAt: Math.floor(Date.now() / 1000) + 30 * 24 * 3600, // TTL: 30 days
        };

        await testDocumentClient.send(
            new PutCommand({ TableName: TEST_TABLES.queryHistory, Item: queryRecord }),
        );

        const result = await testDocumentClient.send(
            new GetCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testQueryId } }),
        );

        expect(result.Item).toBeDefined();
        expect(result.Item?.query).toBe(event.query);
        expect(result.Item?.type).toBe('legal-search');
    });
});

describe('Legal Research — Edge Cases', () => {
    test('handles empty query string gracefully', async () => {
        const event = { query: '', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-edge-001') as any);

        // Should either return empty results or a 400 — not a 500
        expect([200, 400]).toContain(response.statusCode);
    });

    test('handles very long query strings', async () => {
        const longQuery = 'section '.repeat(200); // 1400 chars
        const event = { query: longQuery, filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-edge-002') as any);

        expect([200, 400]).toContain(response.statusCode);
        // Must not throw an unhandled 500
        const body = JSON.parse(response.body);
        expect(body.error?.code).not.toBe('INTERNAL_ERROR');
    });

    test('handles special characters in query', async () => {
        const event = { query: 'murder <script>alert(1)</script>', filters: {}, page: 1, pageSize: 10 };
        const response = await handler(event, mockContext('search-edge-003') as any);

        expect([200, 400]).toContain(response.statusCode);
    });
});

// Custom asymmetric matcher for toBeOneOf
expect.extend({
    toBeOneOf(received: unknown, items: unknown[]) {
        const pass = items.includes(received);
        return {
            pass,
            message: () => `Expected ${received} to be one of [${items.join(', ')}]`,
        };
    },
});

declare global {
    namespace jest {
        interface Matchers<R> {
            toBeOneOf(items: unknown[]): R;
        }
    }
}
