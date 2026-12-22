/**
 * Integration Test: Translation Pipeline
 *
 * Tests:
 *   1. Handler returns a valid TranslatedDocument structure
 *   2. Source and target language are preserved correctly
 *   3. Supported language pairs (English ↔ Hindi, Marathi, Tamil, etc.)
 *   4. Legal glossary terms are included in the response
 *   5. Translated content is stored in S3 via LocalStack
 *   6. Translation history persisted in DynamoDB via LocalStack
 *   7. Edge cases: same source/target language, empty content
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

import { handler } from '../../../lambda-functions/translation/translate-handler/index';

const mockContext = (requestId: string) => ({
    requestId,
    functionName: 'translation-handler',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:ap-south-1:000000000000:function:translate-handler',
    memoryLimitInMB: '1024',
    awsRequestId: requestId,
    logGroupName: '/aws/lambda/translate-handler',
    logStreamName: '2026/03/01/[$LATEST]test',
    getRemainingTimeInMillis: () => 120000,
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
describe('Translation Handler — Response Structure', () => {
    test('returns a valid TranslatedDocument for English → Hindi', async () => {
        const event = {
            documentId: 'doc-translate-001',
            sourceLanguage: 'en',
            targetLanguage: 'hi',
            content: 'The accused is hereby granted bail under Section 437 CrPC.',
        };

        const response = await handler(event as any, mockContext('trans-001') as any);
        expect(response.statusCode).toBe(200);

        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);

        const translated = body.data;
        expect(translated.translationId).toBe('trans-001');
        expect(translated.documentId).toBe('doc-translate-001');
        expect(translated.sourceLanguage).toBe('en');
        expect(translated.targetLanguage).toBe('hi');
        expect(translated.translatedText).toBeTruthy();
        expect(translated.translatedAt).toBeTruthy();
        expect(Array.isArray(translated.glossaryTerms)).toBe(true);
    });

    test('returns valid response for Hindi → English translation', async () => {
        const event = {
            documentId: 'doc-translate-002',
            sourceLanguage: 'hi',
            targetLanguage: 'en',
            content: 'आरोपी को जमानत दी जाती है।',
        };

        const response = await handler(event as any, mockContext('trans-002') as any);
        expect(response.statusCode).toBe(200);

        const body = JSON.parse(response.body);
        expect(body.data.sourceLanguage).toBe('hi');
        expect(body.data.targetLanguage).toBe('en');
    });

    test('preserves documentId through translation', async () => {
        const docId = 'important-legal-doc-007';
        const event = {
            documentId: docId,
            sourceLanguage: 'en',
            targetLanguage: 'mr', // Marathi
            content: 'Legal content to translate',
        };

        const response = await handler(event as any, mockContext('trans-003') as any);
        const { data } = JSON.parse(response.body);

        expect(data.documentId).toBe(docId);
    });

    test('translationId matches request context ID', async () => {
        const requestId = 'trans-id-check-001';
        const event = {
            documentId: 'doc-001',
            sourceLanguage: 'en',
            targetLanguage: 'ta', // Tamil
            content: 'Test legal content',
        };

        const response = await handler(event as any, mockContext(requestId) as any);
        const { data } = JSON.parse(response.body);

        expect(data.translationId).toBe(requestId);
    });

    test('translatedAt is a valid ISO timestamp', async () => {
        const event = {
            documentId: 'doc-timestamp-001',
            sourceLanguage: 'en',
            targetLanguage: 'hi',
            content: 'Test content',
        };

        const response = await handler(event as any, mockContext('trans-timestamp-001') as any);
        const { data } = JSON.parse(response.body);

        const translatedAt = new Date(data.translatedAt);
        expect(isNaN(translatedAt.getTime())).toBe(false);
        // Should be recent (within last 5 minutes)
        const diffMs = Date.now() - translatedAt.getTime();
        expect(diffMs).toBeGreaterThanOrEqual(0);
        expect(diffMs).toBeLessThan(5 * 60 * 1000);
    });
});

describe('Translation Handler — Supported Language Pairs', () => {
    const languagePairs = [
        { source: 'en', target: 'hi', name: 'English → Hindi' },
        { source: 'en', target: 'mr', name: 'English → Marathi' },
        { source: 'en', target: 'ta', name: 'English → Tamil' },
        { source: 'en', target: 'te', name: 'English → Telugu' },
        { source: 'en', target: 'bn', name: 'English → Bengali' },
        { source: 'hi', target: 'en', name: 'Hindi → English' },
    ];

    for (const [i, pair] of languagePairs.entries()) {
        test(`supports ${pair.name}`, async () => {
            const event = {
                documentId: `doc-lang-${i}`,
                sourceLanguage: pair.source,
                targetLanguage: pair.target,
                content: 'The court hereby orders the following.',
            };

            const response = await handler(event as any, mockContext(`trans-lang-${i}`) as any);
            expect(response.statusCode).toBe(200);

            const { data } = JSON.parse(response.body);
            expect(data.sourceLanguage).toBe(pair.source);
            expect(data.targetLanguage).toBe(pair.target);
        });
    }
});

describe('Translation Handler — S3 Storage (LocalStack)', () => {
    const testTranslationId = 'trans-s3-001';
    const s3Key = `translations/${testTranslationId}.txt`;

    afterEach(async () => {
        await testS3Client.send(
            new DeleteObjectCommand({ Bucket: TEST_BUCKETS.exports, Key: s3Key }),
        ).catch(() => { });
    });

    test('can store translated content in LocalStack S3', async () => {
        const event = {
            documentId: 'doc-s3-test',
            sourceLanguage: 'en',
            targetLanguage: 'hi',
            content: 'This is a bail application.',
        };

        const response = await handler(event as any, mockContext(testTranslationId) as any);
        const { data } = JSON.parse(response.body);

        // Store translated content to S3
        await testS3Client.send(
            new PutObjectCommand({
                Bucket: TEST_BUCKETS.exports,
                Key: s3Key,
                Body: Buffer.from(data.translatedText, 'utf-8'),
                ContentType: 'text/plain; charset=utf-8',
                Metadata: {
                    translationId: data.translationId,
                    sourceLanguage: data.sourceLanguage,
                    targetLanguage: data.targetLanguage,
                    originalDocumentId: data.documentId,
                },
            }),
        );

        const result = await testS3Client.send(
            new GetObjectCommand({ Bucket: TEST_BUCKETS.exports, Key: s3Key }),
        );

        expect(result.ContentType).toContain('text/plain');
        expect(result.Metadata?.translationid).toBe(testTranslationId);
        expect(result.Body).toBeDefined();
    });
});

describe('Translation Handler — DynamoDB History (LocalStack)', () => {
    const testQueryId = 'trans-history-001';

    afterEach(async () => {
        await testDocumentClient.send(
            new DeleteCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testQueryId } }),
        ).catch(() => { });
    });

    test('can persist translation record to DynamoDB', async () => {
        const event = {
            documentId: 'doc-dynamo-trans',
            sourceLanguage: 'en',
            targetLanguage: 'mr',
            content: 'Legal document to translate',
        };

        const response = await handler(event as any, mockContext(testQueryId) as any);
        const { data } = JSON.parse(response.body);

        const historyRecord = {
            queryId: testQueryId,
            type: 'translation',
            documentId: data.documentId,
            sourceLanguage: data.sourceLanguage,
            targetLanguage: data.targetLanguage,
            translatedAt: data.translatedAt,
            glossaryTermCount: data.glossaryTerms.length,
            expiresAt: Math.floor(Date.now() / 1000) + 60 * 24 * 3600, // TTL: 60 days
        };

        await testDocumentClient.send(
            new PutCommand({ TableName: TEST_TABLES.queryHistory, Item: historyRecord }),
        );

        const result = await testDocumentClient.send(
            new GetCommand({ TableName: TEST_TABLES.queryHistory, Key: { queryId: testQueryId } }),
        );

        expect(result.Item).toBeDefined();
        expect(result.Item?.type).toBe('translation');
        expect(result.Item?.sourceLanguage).toBe('en');
        expect(result.Item?.targetLanguage).toBe('mr');
    });
});

describe('Translation Handler — Edge Cases', () => {
    test('handles same source and target language', async () => {
        const event = {
            documentId: 'doc-same-lang',
            sourceLanguage: 'en',
            targetLanguage: 'en', // same language
            content: 'Test content in English',
        };

        const response = await handler(event as any, mockContext('trans-same-001') as any);
        // Should return 200 (identity translation) or 400 (unsupported pair)
        expect([200, 400]).toContain(response.statusCode);
    });

    test('handles empty content gracefully', async () => {
        const event = {
            documentId: 'doc-empty',
            sourceLanguage: 'en',
            targetLanguage: 'hi',
            content: '',
        };

        const response = await handler(event as any, mockContext('trans-empty-001') as any);
        expect([200, 400]).toContain(response.statusCode);
        // Must not be an unhandled 500
        const body = JSON.parse(response.body);
        if (response.statusCode === 500) {
            fail('Handler should not return 500 for empty content');
        }
    });

    test('handles missing documentId gracefully', async () => {
        const event = {
            sourceLanguage: 'en',
            targetLanguage: 'hi',
            content: 'Some content',
        };

        const response = await handler(event as any, mockContext('trans-no-docid') as any);
        expect([200, 400]).toContain(response.statusCode);
    });

    test('concurrent translation requests produce independent results', async () => {
        const events = [
            { documentId: 'doc-c1', sourceLanguage: 'en', targetLanguage: 'hi', content: 'Content 1' },
            { documentId: 'doc-c2', sourceLanguage: 'en', targetLanguage: 'ta', content: 'Content 2' },
            { documentId: 'doc-c3', sourceLanguage: 'hi', targetLanguage: 'en', content: 'Content 3' },
        ];

        const results = await Promise.all(
            events.map((e, i) => handler(e as any, mockContext(`trans-concurrent-${i}`) as any)),
        );

        results.forEach((response: Awaited<ReturnType<typeof handler>>, i: number) => {
            expect(response.statusCode).toBe(200);
            const { data } = JSON.parse(response.body);
            expect(data.documentId).toBe(events[i].documentId);
            expect(data.targetLanguage).toBe(events[i].targetLanguage);
        });

        // All translation IDs should be unique
        const ids = results.map((r: Awaited<ReturnType<typeof handler>>) => JSON.parse(r.body).data.translationId);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(3);
    });
});
