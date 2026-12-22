# Backend Preparation Plan: Nyaya-Sahayak
## Timeline: Now → March 4, 2026

---

## Overview

This plan splits backend development into two phases:
- **Phase 1 (Before AWS Credits)**: Build complete backend structure, business logic, and tests locally
- **Phase 2 (After AWS Credits Arrive)**: Deploy infrastructure and integrate AWS services

**Goal**: Have 80% of backend code ready before AWS credits arrive, so deployment takes hours instead of days.

---

## PHASE 1: BEFORE AWS CREDITS (Do Now)

### Stage 1A: Project Foundation (Day 1)

#### Task 1A.1: Initialize Monorepo Structure
**What to do:**
```bash
# Create project structure
mkdir -p nyaya-sahayak-backend
cd nyaya-sahayak-backend

# Initialize monorepo with workspaces
npm init -y
```

**Directory structure to create:**
```
nyaya-sahayak-backend/
├── packages/
│   ├── infrastructure/          # AWS CDK code
│   ├── lambda-functions/        # All Lambda handlers
│   ├── shared/                  # Shared types, utilities
│   └── tests/                   # Property-based tests
├── package.json                 # Root package.json with workspaces
├── tsconfig.json               # Root TypeScript config
├── .eslintrc.js                # ESLint configuration
└── .prettierrc                 # Prettier configuration
```

**Files to create:**

- `package.json` with workspaces configuration
- `tsconfig.json` with strict mode enabled
- `.eslintrc.js` with TypeScript rules
- `.prettierrc` for code formatting
- `.gitignore` for node_modules, dist, .env

**Dependencies to install:**
```json
{
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "ts-jest": "^29.0.0",
    "fast-check": "^3.0.0"
  }
}
```

**Deliverable:** Empty project structure with build tools configured

---

#### Task 1A.2: Set Up Shared Package
**What to do:**
```bash
cd packages/shared
npm init -y
```

**Create TypeScript interfaces from design.md:**

1. Create `packages/shared/src/types/document.types.ts`
2. Create `packages/shared/src/types/contradiction.types.ts`
3. Create `packages/shared/src/types/research.types.ts`
4. Create `packages/shared/src/types/draft.types.ts`
5. Create `packages/shared/src/types/translation.types.ts`
6. Create `packages/shared/src/types/user.types.ts`

**Copy all TypeScript interfaces from design.md** (DocumentMetadata, ExtractedText, ContradictionReport, etc.)

**Deliverable:** Complete type definitions for all services

---

#### Task 1A.3: Create Utility Functions
**What to do:**

Create `packages/shared/src/utils/`:
- `validation.ts` - File type/size validation, input sanitization
- `chunking.ts` - Text chunking logic (500-1000 tokens)
- `error-handler.ts` - Standardized error handling
- `logger.ts` - Structured logging utility
- `response-formatter.ts` - API response formatting

**These are AWS-independent utilities you can write and test now**

**Deliverable:** Reusable utility functions with unit tests

---

### Stage 1B: Lambda Function Skeletons (Day 2)

#### Task 1B.1: Document Processor Lambda Functions
**What to do:**

Create `packages/lambda-functions/document-processor/`:


1. `upload-handler/index.ts` - S3 upload handler skeleton
2. `textract-processor/index.ts` - OCR processing handler skeleton
3. `embedding-generator/index.ts` - Vector embedding handler skeleton
4. `opensearch-indexer/index.ts` - Vector indexing handler skeleton

**Structure for each handler:**
```typescript
// Example: upload-handler/index.ts
import { S3Event, Context } from 'aws-lambda';
import { DocumentMetadata } from '@nyaya/shared/types';

export const handler = async (event: S3Event, context: Context) => {
  // TODO: Will integrate with S3 after credits arrive
  // For now, implement business logic that validates and processes input
  
  // 1. Extract file info from event
  // 2. Validate file type and size
  // 3. Generate document metadata
  // 4. Return structured response
  
  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Document uploaded' })
  };
};
```

**Write the business logic, leave AWS SDK calls as TODOs**

**Deliverable:** All Lambda function skeletons with business logic

---

#### Task 1B.2: Contradiction Analyzer Lambda Functions
**What to do:**

Create `packages/lambda-functions/contradiction-analyzer/`:
1. `analyze-handler/index.ts` - Main contradiction detection handler
2. `context-retriever/index.ts` - OpenSearch query handler
3. `report-generator/index.ts` - Report generation handler

**Deliverable:** Contradiction service handlers with logic

---

#### Task 1B.3: Legal Research Lambda Functions
**What to do:**

Create `packages/lambda-functions/legal-research/`:
1. `search-handler/index.ts` - Hybrid search handler
2. `citation-verifier/index.ts` - Citation verification handler
3. `summary-generator/index.ts` - Research summary handler

**Deliverable:** Research service handlers with logic

---

#### Task 1B.4: Draft Generator Lambda Functions
**What to do:**

Create `packages/lambda-functions/draft-generator/`:
1. `draft-handler/index.ts` - Main draft generation handler
2. `template-manager/index.ts` - Template retrieval handler
3. `draft-storage/index.ts` - Draft storage handler

**Deliverable:** Draft service handlers with logic

---

#### Task 1B.5: Translation Lambda Functions
**What to do:**

Create `packages/lambda-functions/translation/`:
1. `translate-handler/index.ts` - Translation handler
2. `glossary-manager/index.ts` - Legal terminology handler

**Deliverable:** Translation service handlers with logic

---

### Stage 1C: AWS CDK Infrastructure Code (Day 3)

#### Task 1C.1: Set Up CDK Project
**What to do:**
```bash
cd packages/infrastructure
npx aws-cdk init app --language=typescript
```

**Install CDK dependencies:**
```bash
npm install @aws-cdk/aws-s3 @aws-cdk/aws-lambda @aws-cdk/aws-dynamodb \
  @aws-cdk/aws-opensearchserverless @aws-cdk/aws-apigateway \
  @aws-cdk/aws-cognito @aws-cdk/aws-kms @aws-cdk/aws-iam
```

**Deliverable:** CDK project initialized

---

#### Task 1C.2: Write Storage Stack
**What to do:**

Create `packages/infrastructure/lib/storage-stack.ts`:


```typescript
import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

export class StorageStack extends cdk.Stack {
  public readonly documentBucket: s3.Bucket;
  public readonly documentsTable: dynamodb.Table;
  public readonly usersTable: dynamodb.Table;
  public readonly queryHistoryTable: dynamodb.Table;

  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // KMS key for encryption
    const encryptionKey = new kms.Key(this, 'NyayaEncryptionKey', {
      enableKeyRotation: true,
      description: 'Encryption key for Nyaya-Sahayak documents',
    });

    // S3 bucket with encryption and intelligent tiering
    this.documentBucket = new s3.Bucket(this, 'DocumentBucket', {
      encryption: s3.BucketEncryption.KMS,
      encryptionKey: encryptionKey,
      versioned: true,
      lifecycleRules: [
        {
          transitions: [
            {
              storageClass: s3.StorageClass.INTELLIGENT_TIERING,
              transitionAfter: cdk.Duration.days(0),
            },
          ],
        },
      ],
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    });

    // DynamoDB tables
    this.documentsTable = new dynamodb.Table(this, 'DocumentsTable', {
      partitionKey: { name: 'documentId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: encryptionKey,
      pointInTimeRecovery: true,
    });

    // Add GSIs for documents table
    this.documentsTable.addGlobalSecondaryIndex({
      indexName: 'OwnerIndex',
      partitionKey: { name: 'ownerId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'uploadedAt', type: dynamodb.AttributeType.STRING },
    });

    // Users table
    this.usersTable = new dynamodb.Table(this, 'UsersTable', {
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: encryptionKey,
    });

    // Query history table with TTL
    this.queryHistoryTable = new dynamodb.Table(this, 'QueryHistoryTable', {
      partitionKey: { name: 'queryId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'expiresAt',
    });
  }
}
```

**Deliverable:** Complete storage infrastructure code (won't deploy yet)

---

#### Task 1C.3: Write Compute Stack
**What to do:**

Create `packages/infrastructure/lib/compute-stack.ts`:

Define all Lambda functions with:
- Function configurations (memory, timeout)
- IAM roles and policies
- Environment variables
- Event triggers (S3, API Gateway)

**Example structure:**
```typescript
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3 from 'aws-cdk-lib/aws-s3';

export class ComputeStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props: ComputeStackProps) {
    super(scope, id, props);

    // Document upload handler
    const uploadHandler = new lambda.Function(this, 'UploadHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../lambda-functions/document-processor/upload-handler'),
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
        DOCUMENT_BUCKET: props.documentBucket.bucketName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    // Grant permissions
    props.documentBucket.grantReadWrite(uploadHandler);
    props.documentsTable.grantReadWriteData(uploadHandler);

    // Add S3 event trigger
    props.documentBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(uploadHandler)
    );

    // TODO: Add all other Lambda functions
  }
}
```

**Deliverable:** Complete Lambda infrastructure code

---

#### Task 1C.4: Write API Stack
**What to do:**

Create `packages/infrastructure/lib/api-stack.ts`:

Define:
- API Gateway REST API
- Cognito User Pool
- API resources and methods
- CORS configuration
- Request/response models
- Rate limiting

**Deliverable:** Complete API infrastructure code

---

#### Task 1C.5: Write AI/ML Stack
**What to do:**

Create `packages/infrastructure/lib/ai-stack.ts`:

Define:
- OpenSearch Serverless collection
- Bedrock Knowledge Bases (IPC, BNS, case law)
- Bedrock Guardrails configuration
- IAM roles for Bedrock access

**Note:** This stack will reference Bedrock services but won't create them (managed service)

**Deliverable:** AI/ML infrastructure code

---

#### Task 1C.6: Write Security Stack
**What to do:**

Create `packages/infrastructure/lib/security-stack.ts`:

Define:
- VPC with private subnets
- PrivateLink endpoints
- Security groups
- CloudTrail configuration
- GuardDuty setup
- CloudWatch alarms

**Deliverable:** Security infrastructure code

---

### Stage 1D: Business Logic Implementation (Day 4-5)

#### Task 1D.1: Implement Text Chunking Logic
**What to do:**

In `packages/shared/src/utils/chunking.ts`:


```typescript
export interface TextChunk {
  chunkId: string;
  text: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
}

export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 200
): TextChunk[] {
  // Implement semantic chunking algorithm
  // Split on sentence boundaries
  // Maintain context with overlap
  // Return array of chunks with metadata
}

export function preserveContext(
  chunks: TextChunk[],
  contextWindow: number = 2
): TextChunk[] {
  // Add preceding/following text for context
}
```

**This is pure TypeScript logic - no AWS needed**

**Deliverable:** Working chunking algorithm with unit tests

---

#### Task 1D.2: Implement Validation Logic
**What to do:**

In `packages/shared/src/utils/validation.ts`:

```typescript
export function validateFileType(filename: string): boolean {
  const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.docx'];
  // Implementation
}

export function validateFileSize(sizeInBytes: number): boolean {
  const maxSize = 100 * 1024 * 1024; // 100MB
  return sizeInBytes <= maxSize;
}

export function sanitizeInput(input: string): string {
  // Remove potentially harmful characters
  // Prevent injection attacks
}

export function validateDocumentMetadata(metadata: any): boolean {
  // Validate required fields
  // Check data types
}
```

**Deliverable:** Validation utilities with tests

---

#### Task 1D.3: Implement Error Handling
**What to do:**

In `packages/shared/src/utils/error-handler.ts`:

```typescript
export class NyayaError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message);
  }
}

export function handleError(error: Error): ErrorResponse {
  // Map errors to user-friendly messages
  // Log errors with context
  // Return standardized error response
}

export function createErrorResponse(
  code: string,
  message: string,
  statusCode: number
): ErrorResponse {
  return {
    error: {
      code,
      message,
      timestamp: new Date().toISOString(),
    },
    statusCode,
  };
}
```

**Deliverable:** Error handling framework

---

#### Task 1D.4: Implement Response Formatting
**What to do:**

In `packages/shared/src/utils/response-formatter.ts`:

```typescript
export function formatSuccessResponse<T>(data: T, statusCode: number = 200) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function formatPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  pageSize: number
) {
  // Implementation
}
```

**Deliverable:** Response formatting utilities

---

#### Task 1D.5: Implement Contradiction Detection Logic
**What to do:**

In `packages/lambda-functions/contradiction-analyzer/lib/`:

Create `contradiction-detector.ts`:
```typescript
export interface ContradictionCandidate {
  statement1: string;
  statement2: string;
  field: 'timestamp' | 'location' | 'description';
  confidence: number;
}

export function extractFactualClaims(text: string): FactualClaim[] {
  // Parse text and extract claims
  // Identify timestamps, locations, descriptions
}

export function compareStatements(
  claims1: FactualClaim[],
  claims2: FactualClaim[]
): ContradictionCandidate[] {
  // Compare claims across documents
  // Identify inconsistencies
  // Calculate confidence scores
}

export function categorizeSeverity(
  contradiction: ContradictionCandidate
): 'critical' | 'moderate' | 'minor' {
  // Categorization logic based on field and confidence
}
```

**This is business logic you can write and test without AWS**

**Deliverable:** Contradiction detection algorithms

---

#### Task 1D.6: Implement Citation Formatting
**What to do:**

In `packages/lambda-functions/legal-research/lib/`:

Create `citation-formatter.ts`:
```typescript
export function formatCitation(document: LegalDocument): string {
  // Format: Case Name, Citation, Court, Date
  // Example: "State v. Kumar, AIR 2023 SC 1234, Supreme Court, 15-Jan-2023"
}

export function extractCitationMetadata(text: string): CitationMetadata {
  // Parse citation string
  // Extract case name, court, date, section
}

export function verifyCitationFormat(citation: string): boolean {
  // Validate citation follows standard format
}
```

**Deliverable:** Citation utilities

---

### Stage 1E: Property-Based Testing (Day 6)

#### Task 1E.1: Set Up Fast-Check Framework
**What to do:**

In `packages/tests/`:

Create test generators:
```typescript
import * as fc from 'fast-check';

// Generator for document metadata
export const documentMetadataArb = fc.record({
  documentId: fc.uuid(),
  fileName: fc.string({ minLength: 1, maxLength: 255 }),
  fileType: fc.constantFrom('pdf', 'image', 'docx'),
  uploadedBy: fc.uuid(),
  uploadedAt: fc.date().map(d => d.toISOString()),
  pageCount: fc.integer({ min: 1, max: 1000 }),
});

// Generator for text chunks
export const textChunkArb = fc.record({
  chunkId: fc.uuid(),
  text: fc.lorem({ maxCount: 100 }),
  pageNumber: fc.integer({ min: 1, max: 100 }),
  startOffset: fc.integer({ min: 0 }),
  endOffset: fc.integer({ min: 0 }),
});
```

**Deliverable:** Test data generators

---

#### Task 1E.2: Write Property Tests for Chunking
**What to do:**

Create `packages/tests/chunking.property.test.ts`:


```typescript
import * as fc from 'fast-check';
import { chunkText } from '@nyaya/shared/utils/chunking';

describe('Text Chunking Properties', () => {
  test('Property 4: Page Order Invariant', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), (text) => {
        const chunks = chunkText(text);
        
        // Verify chunks maintain order
        for (let i = 1; i < chunks.length; i++) {
          expect(chunks[i].startOffset).toBeGreaterThanOrEqual(
            chunks[i - 1].endOffset
          );
        }
      })
    );
  });

  test('Chunking preserves all text', () => {
    fc.assert(
      fc.property(fc.lorem({ maxCount: 1000 }), (text) => {
        const chunks = chunkText(text);
        const reconstructed = chunks.map(c => c.text).join('');
        
        // All text should be preserved (accounting for overlap)
        expect(reconstructed.length).toBeGreaterThanOrEqual(text.length * 0.9);
      })
    );
  });
});
```

**Deliverable:** Property tests for core utilities

---

#### Task 1E.3: Write Property Tests for Validation
**What to do:**

Create property tests for:
- File type validation
- File size validation
- Input sanitization
- Metadata validation

**Deliverable:** Validation property tests

---

#### Task 1E.4: Write Property Tests for Error Handling
**What to do:**

Test that:
- All errors produce valid error responses
- Error codes are consistent
- Stack traces are sanitized in production
- Errors are logged correctly

**Deliverable:** Error handling property tests

---

### Stage 1F: Mock AWS Services (Day 7)

#### Task 1F.1: Create Mock S3 Client
**What to do:**

In `packages/tests/mocks/s3-mock.ts`:

```typescript
export class MockS3Client {
  private storage: Map<string, Buffer> = new Map();

  async putObject(params: { Bucket: string; Key: string; Body: Buffer }) {
    this.storage.set(`${params.Bucket}/${params.Key}`, params.Body);
    return { ETag: 'mock-etag' };
  }

  async getObject(params: { Bucket: string; Key: string }) {
    const data = this.storage.get(`${params.Bucket}/${params.Key}`);
    if (!data) throw new Error('NoSuchKey');
    return { Body: data };
  }

  async deleteObject(params: { Bucket: string; Key: string }) {
    this.storage.delete(`${params.Bucket}/${params.Key}`);
    return {};
  }
}
```

**Use this to test Lambda functions locally**

**Deliverable:** Mock S3 client

---

#### Task 1F.2: Create Mock DynamoDB Client
**What to do:**

In `packages/tests/mocks/dynamodb-mock.ts`:

```typescript
export class MockDynamoDBClient {
  private tables: Map<string, Map<string, any>> = new Map();

  async putItem(params: { TableName: string; Item: any }) {
    if (!this.tables.has(params.TableName)) {
      this.tables.set(params.TableName, new Map());
    }
    const table = this.tables.get(params.TableName)!;
    const key = JSON.stringify(params.Item);
    table.set(key, params.Item);
    return {};
  }

  async getItem(params: { TableName: string; Key: any }) {
    const table = this.tables.get(params.TableName);
    if (!table) return { Item: undefined };
    const key = JSON.stringify(params.Key);
    return { Item: table.get(key) };
  }

  async query(params: { TableName: string; KeyConditionExpression: string }) {
    // Mock query implementation
  }
}
```

**Deliverable:** Mock DynamoDB client

---

#### Task 1F.3: Create Mock Bedrock Client
**What to do:**

In `packages/tests/mocks/bedrock-mock.ts`:

```typescript
export class MockBedrockClient {
  async invokeModel(params: { modelId: string; body: string }) {
    // Return mock responses based on input
    const input = JSON.parse(params.body);
    
    if (params.modelId.includes('claude')) {
      return {
        body: JSON.stringify({
          completion: 'Mock Claude response',
          stop_reason: 'end_turn',
        }),
      };
    }
    
    if (params.modelId.includes('titan-embed')) {
      return {
        body: JSON.stringify({
          embedding: Array(1536).fill(0).map(() => Math.random()),
        }),
      };
    }
  }
}
```

**Deliverable:** Mock Bedrock client

---

#### Task 1F.4: Create Mock OpenSearch Client
**What to do:**

In `packages/tests/mocks/opensearch-mock.ts`:

```typescript
export class MockOpenSearchClient {
  private indexes: Map<string, any[]> = new Map();

  async index(params: { index: string; body: any }) {
    if (!this.indexes.has(params.index)) {
      this.indexes.set(params.index, []);
    }
    this.indexes.get(params.index)!.push(params.body);
    return { result: 'created' };
  }

  async search(params: { index: string; body: any }) {
    const docs = this.indexes.get(params.index) || [];
    // Mock semantic search with random scores
    return {
      hits: {
        hits: docs.slice(0, 10).map(doc => ({
          _source: doc,
          _score: Math.random(),
        })),
      },
    };
  }
}
```

**Deliverable:** Mock OpenSearch client

---

### Stage 1G: Integration Testing Setup (Day 8)

#### Task 1G.1: Set Up Local Testing Environment
**What to do:**

Create `docker-compose.yml` for local testing:

```yaml
version: '3.8'
services:
  localstack:
    image: localstack/localstack:latest
    ports:
      - "4566:4566"
    environment:
      - SERVICES=s3,dynamodb,lambda,apigateway
      - DEBUG=1
    volumes:
      - "./localstack-data:/tmp/localstack"

  opensearch:
    image: opensearchproject/opensearch:latest
    ports:
      - "9200:9200"
    environment:
      - discovery.type=single-node
      - DISABLE_SECURITY_PLUGIN=true
```

**This lets you test AWS services locally**

**Deliverable:** Local testing environment

---

#### Task 1G.2: Write Integration Test Scripts
**What to do:**

Create `packages/tests/integration/`:


- `document-upload.test.ts` - Test full upload pipeline
- `contradiction-detection.test.ts` - Test contradiction analysis
- `legal-research.test.ts` - Test search functionality
- `draft-generation.test.ts` - Test draft creation
- `translation.test.ts` - Test translation flow

**Use LocalStack and mocks to simulate AWS services**

**Deliverable:** Integration test suite

---

### Stage 1H: Documentation (Day 9)

#### Task 1H.1: Write API Documentation
**What to do:**

Create `docs/api-reference.md`:
- Document all API endpoints
- Request/response schemas
- Authentication requirements
- Error codes
- Example requests

**Deliverable:** Complete API documentation

---

#### Task 1H.2: Write Deployment Guide
**What to do:**

Create `docs/deployment-guide.md`:
- Prerequisites (AWS account, credits, CLI setup)
- Step-by-step deployment instructions
- Environment variable configuration
- Troubleshooting common issues

**Deliverable:** Deployment documentation

---

#### Task 1H.3: Write Development Guide
**What to do:**

Create `docs/development-guide.md`:
- Local development setup
- Running tests
- Code structure explanation
- Contributing guidelines

**Deliverable:** Developer documentation

---

## PHASE 1 DELIVERABLES CHECKLIST

By the time AWS credits arrive, you should have:

- ✅ Complete monorepo structure
- ✅ All TypeScript types and interfaces
- ✅ All Lambda function skeletons with business logic
- ✅ Complete AWS CDK infrastructure code (undeployed)
- ✅ Utility functions (chunking, validation, error handling)
- ✅ Business logic (contradiction detection, citation formatting)
- ✅ Property-based test suite
- ✅ Mock AWS clients for local testing
- ✅ Integration test scripts
- ✅ Complete documentation
- ✅ LocalStack environment for testing

**Estimated completion: 80% of backend code ready**

---

## PHASE 2: AFTER AWS CREDITS ARRIVE (Deploy & Integrate)

### Stage 2A: AWS Account Setup (Hour 1)

#### Task 2A.1: Configure AWS CLI
**What to do:**
```bash
aws configure
# Enter AWS Access Key ID
# Enter AWS Secret Access Key
# Enter default region: ap-south-1 (Mumbai)
# Enter output format: json
```

**Deliverable:** AWS CLI configured

---

#### Task 2A.2: Bootstrap CDK
**What to do:**
```bash
cd packages/infrastructure
npx cdk bootstrap aws://ACCOUNT-ID/ap-south-1
```

**This sets up CDK deployment resources**

**Deliverable:** CDK bootstrapped

---

### Stage 2B: Infrastructure Deployment (Hour 2-3)

#### Task 2B.1: Deploy Storage Stack
**What to do:**
```bash
npx cdk deploy NyayaStorageStack
```

**This creates:**
- S3 bucket with encryption
- DynamoDB tables
- KMS keys

**Verify:**
```bash
aws s3 ls | grep nyaya
aws dynamodb list-tables
```

**Deliverable:** Storage infrastructure deployed

---

#### Task 2B.2: Deploy Security Stack
**What to do:**
```bash
npx cdk deploy NyayaSecurityStack
```

**This creates:**
- VPC and subnets
- Security groups
- PrivateLink endpoints
- CloudTrail
- GuardDuty

**Deliverable:** Security infrastructure deployed

---

#### Task 2B.3: Deploy AI/ML Stack
**What to do:**
```bash
npx cdk deploy NyayaAIStack
```

**This creates:**
- OpenSearch Serverless collection
- Bedrock Knowledge Base configurations

**Note:** You'll need to manually upload legal databases to S3 for Knowledge Bases

**Deliverable:** AI/ML infrastructure deployed

---

#### Task 2B.4: Deploy Compute Stack
**What to do:**
```bash
# Build Lambda functions
cd packages/lambda-functions
npm run build

# Deploy
cd ../infrastructure
npx cdk deploy NyayaComputeStack
```

**This creates:**
- All Lambda functions
- IAM roles and policies
- S3 event triggers

**Deliverable:** Lambda functions deployed

---

#### Task 2B.5: Deploy API Stack
**What to do:**
```bash
npx cdk deploy NyayaAPIStack
```

**This creates:**
- API Gateway
- Cognito User Pool
- API endpoints

**Save the API Gateway URL from output**

**Deliverable:** API deployed

---

### Stage 2C: AWS Service Integration (Hour 4-5)

#### Task 2C.1: Integrate S3 SDK
**What to do:**

Replace mock S3 calls with real AWS SDK:

```typescript
// Before (mock)
const s3 = new MockS3Client();

// After (real)
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
const s3 = new S3Client({ region: 'ap-south-1' });
```

**Update all Lambda functions that use S3**

**Deliverable:** S3 integration complete

---

#### Task 2C.2: Integrate DynamoDB SDK
**What to do:**

Replace mock DynamoDB calls:

```typescript
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
const dynamodb = new DynamoDBClient({ region: 'ap-south-1' });
```

**Update all Lambda functions that use DynamoDB**

**Deliverable:** DynamoDB integration complete

---

#### Task 2C.3: Integrate Textract SDK
**What to do:**

In `textract-processor/index.ts`:

```typescript
import { TextractClient, AnalyzeDocumentCommand } from '@aws-sdk/client-textract';

const textract = new TextractClient({ region: 'ap-south-1' });

export const handler = async (event: S3Event) => {
  const bucket = event.Records[0].s3.bucket.name;
  const key = event.Records[0].s3.object.key;

  const command = new AnalyzeDocumentCommand({
    Document: {
      S3Object: { Bucket: bucket, Name: key },
    },
    FeatureTypes: ['TABLES', 'FORMS'],
  });

  const response = await textract.send(command);
  // Process response...
};
```

**Deliverable:** Textract integration complete

---

#### Task 2C.4: Integrate Bedrock SDK
**What to do:**

In embedding and generation handlers:

```typescript
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

const bedrock = new BedrockRuntimeClient({ region: 'us-east-1' }); // Bedrock region

// For embeddings
const embedCommand = new InvokeModelCommand({
  modelId: 'amazon.titan-embed-text-v1',
  body: JSON.stringify({ inputText: text }),
});

// For generation
const generateCommand = new InvokeModelCommand({
  modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
  body: JSON.stringify({
    anthropic_version: 'bedrock-2023-05-31',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 4096,
  }),
});
```

**Deliverable:** Bedrock integration complete

---

#### Task 2C.5: Integrate OpenSearch SDK
**What to do:**

In search handlers:

```typescript
import { Client } from '@opensearch-project/opensearch';

const opensearch = new Client({
  node: process.env.OPENSEARCH_ENDPOINT,
  auth: {
    username: process.env.OPENSEARCH_USER,
    password: process.env.OPENSEARCH_PASSWORD,
  },
});

// Index vectors
await opensearch.index({
  index: 'legal-documents-vectors',
  body: {
    embedding: vectorEmbedding,
    text: chunkText,
    documentId: docId,
  },
});

// Search
const results = await opensearch.search({
  index: 'legal-documents-vectors',
  body: {
    query: {
      knn: {
        embedding: {
          vector: queryEmbedding,
          k: 10,
        },
      },
    },
  },
});
```

**Deliverable:** OpenSearch integration complete

---

#### Task 2C.6: Integrate Translate SDK
**What to do:**

In translation handlers:

```typescript
import { TranslateClient, TranslateTextCommand } from '@aws-sdk/client-translate';

const translate = new TranslateClient({ region: 'ap-south-1' });

const command = new TranslateTextCommand({
  Text: textToTranslate,
  SourceLanguageCode: 'en',
  TargetLanguageCode: 'hi',
  TerminologyNames: ['legal-terminology'],
});

const response = await translate.send(command);
```

**Deliverable:** Translate integration complete

---

### Stage 2D: Legal Database Setup (Hour 6)

#### Task 2D.1: Upload Legal Databases to S3
**What to do:**

```bash
# Create folders for legal databases
aws s3 mb s3://nyaya-legal-databases

# Upload IPC statutes
aws s3 cp ./legal-data/ipc/ s3://nyaya-legal-databases/ipc/ --recursive

# Upload BNS statutes
aws s3 cp ./legal-data/bns/ s3://nyaya-legal-databases/bns/ --recursive

# Upload case law
aws s3 cp ./legal-data/case-law/ s3://nyaya-legal-databases/case-law/ --recursive
```

**Deliverable:** Legal databases uploaded

---

#### Task 2D.2: Create Bedrock Knowledge Bases
**What to do:**

```bash
# Create Knowledge Base for IPC
aws bedrock-agent create-knowledge-base \
  --name "IPC-Statutes" \
  --role-arn "arn:aws:iam::ACCOUNT:role/BedrockKBRole" \
  --knowledge-base-configuration '{
    "type": "VECTOR",
    "vectorKnowledgeBaseConfiguration": {
      "embeddingModelArn": "arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v1"
    }
  }'

# Create data source
aws bedrock-agent create-data-source \
  --knowledge-base-id "KB_ID" \
  --name "IPC-S3-Source" \
  --data-source-configuration '{
    "type": "S3",
    "s3Configuration": {
      "bucketArn": "arn:aws:s3:::nyaya-legal-databases",
      "inclusionPrefixes": ["ipc/"]
    }
  }'

# Start ingestion
aws bedrock-agent start-ingestion-job \
  --knowledge-base-id "KB_ID" \
  --data-source-id "DS_ID"
```

**Repeat for BNS and case law**

**Deliverable:** Knowledge Bases created and indexed

---

### Stage 2E: Testing & Validation (Hour 7-8)

#### Task 2E.1: Test Document Upload Pipeline
**What to do:**

```bash
# Upload test document
curl -X POST https://API_GATEWAY_URL/documents \
  -H "Authorization: Bearer TOKEN" \
  -F "file=@test-fir.pdf"

# Check S3
aws s3 ls s3://nyaya-documents/

# Check DynamoDB
aws dynamodb scan --table-name nyaya-documents

# Check CloudWatch logs
aws logs tail /aws/lambda/upload-handler --follow
```

**Verify:** Document processed successfully

**Deliverable:** Upload pipeline tested

---

#### Task 2E.2: Test Contradiction Detection
**What to do:**

```bash
curl -X POST https://API_GATEWAY_URL/analyze/contradictions \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "documentIds": ["doc1", "doc2"]
  }'
```

**Verify:** Contradictions detected and reported

**Deliverable:** Contradiction detection tested

---

#### Task 2E.3: Test Legal Research
**What to do:**

```bash
curl -X POST https://API_GATEWAY_URL/research/search \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "bail provisions in NDPS Act",
    "filters": {
      "courts": ["Supreme Court"]
    }
  }'
```

**Verify:** Relevant precedents returned with citations

**Deliverable:** Legal research tested

---

#### Task 2E.4: Test Draft Generation
**What to do:**

```bash
curl -X POST https://API_GATEWAY_URL/drafts/generate \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "documentType": "bail_application",
    "caseFacts": {
      "parties": [...],
      "facts": "...",
      "reliefSought": "..."
    }
  }'
```

**Verify:** Draft generated with citations

**Deliverable:** Draft generation tested

---

#### Task 2E.5: Test Translation
**What to do:**

```bash
curl -X POST https://API_GATEWAY_URL/translate \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "doc1",
    "targetLanguage": "hi"
  }'
```

**Verify:** Translation preserves legal terms

**Deliverable:** Translation tested

---

### Stage 2F: Frontend Integration (Hour 9)

#### Task 2F.1: Update Frontend API Configuration
**What to do:**

In frontend `.env`:
```
REACT_APP_API_URL=https://YOUR_API_GATEWAY_URL
REACT_APP_COGNITO_USER_POOL_ID=YOUR_USER_POOL_ID
REACT_APP_COGNITO_CLIENT_ID=YOUR_CLIENT_ID
REACT_APP_REGION=ap-south-1
```

**Deliverable:** Frontend configured

---

#### Task 2F.2: Test End-to-End Flows
**What to do:**

1. Open frontend application
2. Login with Cognito
3. Upload a document
4. Run contradiction analysis
5. Perform legal research
6. Generate a draft
7. Translate a document

**Verify all features work**

**Deliverable:** End-to-end testing complete

---

### Stage 2G: Monitoring & Optimization (Hour 10)

#### Task 2G.1: Set Up CloudWatch Dashboards
**What to do:**

```bash
# Create dashboard
aws cloudwatch put-dashboard \
  --dashboard-name "Nyaya-Sahayak-Metrics" \
  --dashboard-body file://dashboard-config.json
```

**Monitor:**
- Lambda invocations and errors
- API Gateway requests and latency
- DynamoDB read/write capacity
- S3 storage usage
- Bedrock API calls and costs

**Deliverable:** Monitoring dashboards

---

#### Task 2G.2: Configure Alarms
**What to do:**

```bash
# Lambda error alarm
aws cloudwatch put-metric-alarm \
  --alarm-name "Lambda-Errors-High" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold

# API latency alarm
aws cloudwatch put-metric-alarm \
  --alarm-name "API-Latency-High" \
  --metric-name Latency \
  --namespace AWS/ApiGateway \
  --statistic Average \
  --period 300 \
  --threshold 3000 \
  --comparison-operator GreaterThanThreshold
```

**Deliverable:** Alarms configured

---

#### Task 2G.3: Optimize Lambda Functions
**What to do:**

- Review CloudWatch Insights for slow functions
- Adjust memory allocation based on usage
- Enable Lambda Insights for detailed metrics
- Implement caching where appropriate

**Deliverable:** Performance optimized

---

## PHASE 2 DELIVERABLES CHECKLIST

After AWS credits arrive and deployment:

- ✅ AWS account configured
- ✅ All CDK stacks deployed
- ✅ AWS SDK integrated in all Lambda functions
- ✅ Legal databases uploaded and indexed
- ✅ Bedrock Knowledge Bases created
- ✅ All services tested individually
- ✅ End-to-end testing complete
- ✅ Frontend integrated with backend
- ✅ Monitoring and alarms configured
- ✅ Performance optimized

**Estimated time: 10 hours from credits arrival to production**

---

## TIMELINE SUMMARY

### Before AWS Credits (9 days)
- Day 1: Project foundation
- Day 2: Lambda skeletons
- Day 3: CDK infrastructure code
- Day 4-5: Business logic
- Day 6: Property tests
- Day 7: Mock services
- Day 8: Integration tests
- Day 9: Documentation

### After AWS Credits (10 hours)
- Hour 1: AWS setup
- Hour 2-3: Infrastructure deployment
- Hour 4-5: Service integration
- Hour 6: Legal database setup
- Hour 7-8: Testing
- Hour 9: Frontend integration
- Hour 10: Monitoring

**Total: 9 days prep + 10 hours deployment = Production ready by March 4th**

---

## RISK MITIGATION

### If AWS Credits Delayed Beyond March 4th

**Option 1: Use LocalStack**
- Deploy to LocalStack for demo
- Switch to real AWS when credits arrive

**Option 2: Use AWS Free Tier**
- Deploy minimal infrastructure
- Scale up when credits arrive

**Option 3: Use Alternative Services**
- Replace Bedrock with OpenAI API (temporary)
- Replace Textract with Tesseract OCR (temporary)
- Replace OpenSearch with local Elasticsearch

---

## COST ESTIMATION (With Credits)

Expected monthly costs:
- Lambda: $50-100 (pay per invocation)
- S3: $20-50 (storage + requests)
- DynamoDB: $25-75 (on-demand pricing)
- OpenSearch Serverless: $700-1000 (fixed cost)
- Bedrock: $200-500 (per API call)
- Textract: $100-200 (per page processed)
- Translate: $50-100 (per character)

**Total: ~$1,145-2,025/month**

With AWS credits, this should be covered for 6-12 months depending on credit amount.

---

## SUCCESS CRITERIA

By March 4th, you should have:

1. ✅ Complete backend codebase (80% ready before credits)
2. ✅ All infrastructure deployed to AWS
3. ✅ Frontend integrated with backend APIs
4. ✅ All core features working (upload, analyze, research, draft, translate)
5. ✅ Monitoring and logging operational
6. ✅ Documentation complete
7. ✅ Demo-ready system

---

## NEXT STEPS

1. **Start Phase 1 immediately** - Don't wait for AWS credits
2. **Follow this plan day by day** - Each task builds on the previous
3. **Test continuously** - Use mocks and LocalStack
4. **Document as you go** - Don't leave it for the end
5. **When credits arrive** - Execute Phase 2 in one focused session

**Questions? Issues? Track them in a separate issues.md file as you work through the plan.**

Good luck! You've got this. 🚀
