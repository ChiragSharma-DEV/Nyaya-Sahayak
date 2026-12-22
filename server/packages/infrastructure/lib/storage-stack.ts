import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { CorsRule } from 'aws-cdk-lib/aws-s3';

export class StorageStack extends cdk.Stack {
  public readonly documentBucket: s3.Bucket;
  public readonly documentsTable: dynamodb.Table;
  public readonly usersTable: dynamodb.Table;
  public readonly queryHistoryTable: dynamodb.Table;
  public readonly draftsTable: dynamodb.Table;
  public readonly templatesTable: dynamodb.Table;
  public readonly glossaryTable: dynamodb.Table;
  public readonly analysesTable: dynamodb.Table;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const encryptionKey = new kms.Key(this, 'NyayaEncryptionKey', {
      enableKeyRotation: true,
      description: 'Encryption key for Nyaya-Sahayak',
    });

    this.documentBucket = new s3.Bucket(this, 'DocumentBucket', {
      encryption: s3.BucketEncryption.KMS,
      encryptionKey,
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
      cors: [
        {
          allowedHeaders: ['*'],
          allowedMethods: [s3.HttpMethods.PUT, s3.HttpMethods.GET, s3.HttpMethods.HEAD],
          allowedOrigins: [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://127.0.0.1:50761',
            'https://your-production-domain.com',
          ],
          exposedHeaders: ['ETag'],
          maxAge: 3000,
        } as CorsRule,
      ],
    });

    this.documentsTable = new dynamodb.Table(this, 'DocumentsTable', {
      partitionKey: { name: 'documentId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
      pointInTimeRecovery: true,
    });

    this.documentsTable.addGlobalSecondaryIndex({
      indexName: 'OwnerIndex',
      partitionKey: { name: 'ownerId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'uploadedAt', type: dynamodb.AttributeType.STRING },
    });

    this.usersTable = new dynamodb.Table(this, 'UsersTable', {
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
    });

    this.queryHistoryTable = new dynamodb.Table(this, 'QueryHistoryTable', {
      partitionKey: { name: 'queryId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'expiresAt',
    });

    // Drafts Table
    this.draftsTable = new dynamodb.Table(this, 'DraftsTable', {
      partitionKey: { name: 'draftId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
      pointInTimeRecovery: true,
    });

    this.draftsTable.addGlobalSecondaryIndex({
      indexName: 'DocumentTypeIndex',
      partitionKey: { name: 'documentType', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'generatedAt', type: dynamodb.AttributeType.STRING },
    });

    // Templates Table
    this.templatesTable = new dynamodb.Table(this, 'TemplatesTable', {
      partitionKey: { name: 'documentType', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
    });

    // Glossary Table
    this.glossaryTable = new dynamodb.Table(this, 'GlossaryTable', {
      partitionKey: { name: 'sourceLanguage', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'targetLanguage', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
    });

    this.glossaryTable.addGlobalSecondaryIndex({
      indexName: 'LanguageIndex',
      partitionKey: { name: 'sourceLanguage', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'targetLanguage', type: dynamodb.AttributeType.STRING },
    });

    // Analyses Table
    this.analysesTable = new dynamodb.Table(this, 'AnalysesTable', {
      partitionKey: { name: 'analysisId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    this.analysesTable.addGlobalSecondaryIndex({
      indexName: 'byUser',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
    });
  }
}
