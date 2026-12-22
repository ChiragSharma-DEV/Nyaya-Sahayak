import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as path from 'path';
import { Construct } from 'constructs';

interface ComputeStackProps extends cdk.StackProps {
  documentBucket: s3.Bucket;
  documentsTable: dynamodb.Table;
  usersTable: dynamodb.Table;
  draftsTable: dynamodb.Table;
  templatesTable: dynamodb.Table;
  glossaryTable: dynamodb.Table;
  analysesTable: dynamodb.Table;
}

export class ComputeStack extends cdk.Stack {
  public readonly lambdaFunctions: { [key: string]: lambda.IFunction };

  constructor(scope: Construct, id: string, props: ComputeStackProps) {
    super(scope, id, props);

    this.lambdaFunctions = {};

    const depsLockFilePath = path.join(__dirname, '../../../package-lock.json');

    // Upload Handler
    const uploadHandler = new NodejsFunction(this, 'UploadHandler', {
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '../../lambda-functions/document-processor/upload-handler/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
        DOCUMENT_BUCKET: props.documentBucket.bucketName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    props.documentBucket.grantReadWrite(uploadHandler);
    props.documentsTable.grantReadWriteData(uploadHandler);

    this.lambdaFunctions['uploadHandler'] = uploadHandler;

    // Delete Document Handler
    const deleteDocumentHandler = new NodejsFunction(this, 'DeleteDocumentHandler', {
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '../../lambda-functions/document-processor/delete-document/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    props.documentsTable.grantWriteData(deleteDocumentHandler);
    this.lambdaFunctions['deleteDocumentHandler'] = deleteDocumentHandler;

    // List Documents Handler (Python)
    const listDocuments = new lambda.Function(this, 'ListDocuments', {
      runtime: lambda.Runtime.PYTHON_3_10,
      code: lambda.Code.fromAsset(path.join(__dirname, '../../lambda-functions/document-processor/list-documents-py')),
      handler: 'lambda_function.handler',
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    props.documentsTable.grantReadData(listDocuments);
    this.lambdaFunctions['listDocuments'] = listDocuments;

    // Get Upload URL Handler (Python)
    const getUploadUrl = new lambda.Function(this, 'GetUploadUrl', {
      runtime: lambda.Runtime.PYTHON_3_10,
      code: lambda.Code.fromAsset(path.join(__dirname, '../../lambda-functions/document-processor/get-upload-url-py')),
      handler: 'lambda_function.handler',
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
        DOCUMENT_BUCKET: props.documentBucket.bucketName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    props.documentBucket.grantPut(getUploadUrl);
    props.documentsTable.grantWriteData(getUploadUrl);
    this.lambdaFunctions['getUploadUrl'] = getUploadUrl;

    // Textract Processor
    const textractProcessor = new NodejsFunction(this, 'TextractProcessor', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/document-processor/textract-processor/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      timeout: cdk.Duration.minutes(5),
      memorySize: 1024,
    });

    props.documentBucket.grantRead(textractProcessor);
    this.lambdaFunctions['textractProcessor'] = textractProcessor;

    // Contradiction Analyzer
    const contradictionAnalyzer = new NodejsFunction(this, 'ContradictionAnalyzer', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/contradiction-analyzer/analyze-handler/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      timeout: cdk.Duration.minutes(5),
      memorySize: 2048,
      environment: {
        BEDROCK_REGION: process.env.BEDROCK_REGION || 'us-east-1',
        BEDROCK_MODEL_ID: 'anthropic.claude-3-haiku-20240307-v1:0',
        DOCUMENTS_TABLE_NAME: props.documentsTable.tableName,
        ANALYSES_TABLE_NAME: props.analysesTable.tableName,
        OPENSEARCH_ENDPOINT: process.env.OPENSEARCH_ENDPOINT || '',
        OPENSEARCH_USER: process.env.OPENSEARCH_USER || 'admin',
        OPENSEARCH_PASSWORD: process.env.OPENSEARCH_PASSWORD || 'admin',
      },
    });

    // Grant Bedrock permissions
    contradictionAnalyzer.addToRolePolicy(new cdk.aws_iam.PolicyStatement({
      actions: [
        'bedrock:InvokeModel',
        'aws-marketplace:ViewSubscriptions',
        'aws-marketplace:Subscribe'
      ],
      resources: ['*'],
    }));

    // Grant DynamoDB permissions
    props.documentsTable.grantReadData(contradictionAnalyzer);
    props.analysesTable.grantReadWriteData(contradictionAnalyzer);

    this.lambdaFunctions['contradictionAnalyzer'] = contradictionAnalyzer;

    // Legal Research Handler (Python)
    const legalResearchHandler = new lambda.Function(this, 'LegalResearchHandler', {
      runtime: lambda.Runtime.PYTHON_3_10,
      code: lambda.Code.fromAsset(path.join(__dirname, '../../lambda-functions/legal-research/search-handler')),
      handler: 'lambda_function.lambda_handler',
      timeout: cdk.Duration.minutes(2),
      memorySize: 2048,
      environment: {
        KNOWLEDGE_BASE_ID: process.env.KNOWLEDGE_BASE_ID || '',
        OPENSEARCH_COLLECTION_ARN: process.env.OPENSEARCH_COLLECTION_ARN || '',
        OPENSEARCH_VECTOR_INDEX: process.env.OPENSEARCH_VECTOR_INDEX || 'nyaya-legal-index',
        LEGAL_BUCKET_NAME: process.env.LEGAL_BUCKET_NAME || 'nyaya-legal-kb',
      },
    });

    this.lambdaFunctions['legalResearchHandler'] = legalResearchHandler;

    // Draft Generator
    const draftGenerator = new NodejsFunction(this, 'DraftGenerator', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/draft-generator/draft-handler/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      timeout: cdk.Duration.minutes(3),
      memorySize: 2048,
    });

    this.lambdaFunctions['draftGenerator'] = draftGenerator;

    // Translation Handler
    const translationHandler = new NodejsFunction(this, 'TranslationHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/translation/translate-handler/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      timeout: cdk.Duration.minutes(2),
      memorySize: 1024,
    });

    this.lambdaFunctions['translationHandler'] = translationHandler;

    // Draft Storage Handler
    const draftStorageHandler = new NodejsFunction(this, 'DraftStorageHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/draft-generator/draft-storage/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        DRAFTS_TABLE: props.draftsTable.tableName,
        DRAFTS_BUCKET: props.documentBucket.bucketName,
      },
      timeout: cdk.Duration.minutes(2),
      memorySize: 512,
    });

    props.documentBucket.grantReadWrite(draftStorageHandler);
    props.draftsTable.grantReadWriteData(draftStorageHandler);
    this.lambdaFunctions['draftStorageHandler'] = draftStorageHandler;

    // Template Manager Handler
    const templateManagerHandler = new NodejsFunction(this, 'TemplateManagerHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/draft-generator/template-manager/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        TEMPLATES_TABLE: props.templatesTable.tableName,
      },
      timeout: cdk.Duration.minutes(1),
      memorySize: 256,
    });

    props.templatesTable.grantReadData(templateManagerHandler);
    this.lambdaFunctions['templateManagerHandler'] = templateManagerHandler;

    // Glossary Manager Handler
    const glossaryManagerHandler = new NodejsFunction(this, 'GlossaryManagerHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/translation/glossary-manager/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        GLOSSARY_TABLE: props.glossaryTable.tableName,
      },
      timeout: cdk.Duration.minutes(1),
      memorySize: 256,
    });

    props.glossaryTable.grantReadData(glossaryManagerHandler);
    this.lambdaFunctions['glossaryManagerHandler'] = glossaryManagerHandler;

    // OpenSearch Indexer Handler
    const opensearchIndexerHandler = new NodejsFunction(this, 'OpenSearchIndexerHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      entry: path.join(__dirname, '../../lambda-functions/document-processor/opensearch-indexer/index.ts'),
      handler: 'handler',
      depsLockFilePath,
      bundling: { forceDockerBundling: false },
      environment: {
        DOCUMENTS_TABLE: props.documentsTable.tableName,
      },
      timeout: cdk.Duration.minutes(5),
      memorySize: 512,
    });

    props.documentsTable.grantReadWriteData(opensearchIndexerHandler);
    this.lambdaFunctions['opensearchIndexerHandler'] = opensearchIndexerHandler;
  }
}