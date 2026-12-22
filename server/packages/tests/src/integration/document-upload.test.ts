/**
 * Integration Test: Document Upload Pipeline
 *
 * Tests the full document upload flow:
 *   1. Handler logic (validation, metadata generation)
 *   2. S3 storage via LocalStack
 *   3. DynamoDB persistence via LocalStack
 *
 * Prerequisites: `npm run docker:up` (LocalStack must be running)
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

// ---- Import the handler under test ----
import { handler } from '../../../lambda-functions/document-processor/upload-handler/index';

// ---- Shared mock context ----
const mockContext = {
    requestId: 'test-upload-001',
    functionName: 'upload-handler',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:ap-south-1:000000000000:function:upload-handler',
    memoryLimitInMB: '512',
    awsRequestId: 'test-upload-001',
    logGroupName: '/aws/lambda/upload-handler',
    logStreamName: '2026/03/01/[$LATEST]test',
    getRemainingTimeInMillis: () => 30000,
    done: () => { },
    fail: () => { },
    succeed: () => { },
    callbackWaitsForEmptyEventLoop: false,
};

// ---- Helper: build a minimal S3Event ----
function buildS3Event(key: string, size: number, bucket = TEST_BUCKETS.documents) {
    return {
        Records: [
            {
                eventVersion: '2.1',
                eventSource: 'aws:s3',
                awsRegion: 'ap-south-1',
                eventTime: new Date().toISOString(),
                eventName: 'ObjectCreated:Put',
                userIdentity: { principalId: 'test-user-001' },
                s3: {
                    s3SchemaVersion: '1.0',
                    configurationId: 'test',
                    bucket: { name: bucket, ownerIdentity: { principalId: 'test-user-001' }, arn: '' },
                    object: { key, size, eTag: 'mock-etag', sequencer: '0' },
                },
            },
        ],
    } as any;
}

// ---------------------------------------------------------------
// Setup / Teardown
// ---------------------------------------------------------------
beforeAll(async () => {
    await waitForLocalStack();
}, 30_000);

// ---------------------------------------------------------------
// Tests
// ---------------------------------------------------------------
describe('Document Upload Handler — Business Logic', () => {
    test('returns success response for a valid PDF upload', async () => {
        const event = buildS3Event('uploads/test-case.pdf', 1_024_000); // 1 MB
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.success).toBe(true);
        expect(body.data).toMatchObject({
            documentId: 'test-upload-001',
            fileName: 'test-case.pdf',
            fileType: 'pdf',
            fileSize: 1_024_000,
            uploadedBy: 'test-user-001',
            status: 'pending',
            s3Key: 'uploads/test-case.pdf',
        });
        expect(body.data.uploadedAt).toBeTruthy();
    });

    test('returns success for a valid DOCX upload', async () => {
        const event = buildS3Event('uploads/legal-brief.docx', 512_000);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.data.fileType).toBe('docx');
    });

    test('returns success for a valid image upload (PNG)', async () => {
        const event = buildS3Event('uploads/evidence-photo.png', 2_000_000);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.data.fileType).toBe('image');
    });

    test('rejects unsupported file types (e.g. .exe)', async () => {
        const event = buildS3Event('uploads/malware.exe', 1_000);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.error.code).toBe('INVALID_FILE_TYPE');
    });

    test('rejects files larger than 100 MB', async () => {
        const oversized = 101 * 1024 * 1024; // 101 MB
        const event = buildS3Event('uploads/big-file.pdf', oversized);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.error.code).toBe('FILE_TOO_LARGE');
    });

    test('rejects zero-byte files', async () => {
        const event = buildS3Event('uploads/empty.pdf', 0);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.error.code).toBe('FILE_TOO_LARGE');
    });
});

describe('Document Upload Handler — S3 Integration (LocalStack)', () => {
    const testKey = 'integration-test/sample.pdf';
    const testContent = Buffer.from('Mock PDF content for integration test');

    afterEach(async () => {
        // Cleanup uploaded test object
        await testS3Client.send(
            new DeleteObjectCommand({ Bucket: TEST_BUCKETS.documents, Key: testKey }),
        ).catch(() => { });
    });

    test('can upload a file to LocalStack S3 and retrieve it', async () => {
        // Upload
        await testS3Client.send(
            new PutObjectCommand({
                Bucket: TEST_BUCKETS.documents,
                Key: testKey,
                Body: testContent,
                ContentType: 'application/pdf',
            }),
        );

        // Retrieve
        const result = await testS3Client.send(
            new GetObjectCommand({ Bucket: TEST_BUCKETS.documents, Key: testKey }),
        );

        expect(result.ContentType).toBe('application/pdf');
        // Body is a stream; verify it exists
        expect(result.Body).toBeDefined();
    });

    test('handler processes event built from real S3 key', async () => {
        // First upload to LocalStack
        await testS3Client.send(
            new PutObjectCommand({
                Bucket: TEST_BUCKETS.documents,
                Key: testKey,
                Body: testContent,
                ContentType: 'application/pdf',
            }),
        );

        // Then invoke handler with matching event
        const event = buildS3Event(testKey, testContent.length);
        const response = await handler(event, mockContext as any);

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        expect(body.data.s3Key).toBe(testKey);
    });
});

describe('Document Upload Handler — DynamoDB Integration (LocalStack)', () => {
    const testDocumentId = 'dynamo-test-doc-001';

    afterEach(async () => {
        await testDocumentClient.send(
            new DeleteCommand({
                TableName: TEST_TABLES.documents,
                Key: { documentId: testDocumentId },
            }),
        ).catch(() => { });
    });

    test('can write and read document metadata from LocalStack DynamoDB', async () => {
        const metadata = {
            documentId: testDocumentId,
            fileName: 'test-case.pdf',
            fileType: 'pdf',
            fileSize: 1_024_000,
            uploadedBy: 'test-user-001',
            uploadedAt: new Date().toISOString(),
            s3Key: 'uploads/test-case.pdf',
            status: 'pending',
        };

        // Write
        await testDocumentClient.send(
            new PutCommand({ TableName: TEST_TABLES.documents, Item: metadata }),
        );

        // Read back
        const result = await testDocumentClient.send(
            new GetCommand({
                TableName: TEST_TABLES.documents,
                Key: { documentId: testDocumentId },
            }),
        );

        expect(result.Item).toBeDefined();
        expect(result.Item?.documentId).toBe(testDocumentId);
        expect(result.Item?.fileName).toBe('test-case.pdf');
        expect(result.Item?.status).toBe('pending');
    });
});
