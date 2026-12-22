import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as oss from 'aws-cdk-lib/aws-opensearchserverless';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export class AiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const legalBucketName = 'nyaya-legal-kb';
    const legalBucket = s3.Bucket.fromBucketName(this, 'LegalKbBucket', legalBucketName);

    // OpenSearch Serverless vector collection for Bedrock Knowledge Bases
    const collectionName = 'nyaya-legal-vectors';

    const encryptionPolicy = new oss.CfnSecurityPolicy(this, 'AossEncryptionPolicy', {
      name: 'nyaya-legal-encryption',
      type: 'encryption',
      policy: JSON.stringify({
        Rules: [{ ResourceType: 'collection', Resource: [`collection/${collectionName}`] }],
        AWSOwnedKey: true,
      }),
    });

    const networkPolicy = new oss.CfnSecurityPolicy(this, 'AossNetworkPolicy', {
      name: 'nyaya-legal-network',
      type: 'network',
      policy: JSON.stringify([
        {
          Rules: [
            { ResourceType: 'collection', Resource: [`collection/${collectionName}`] },
            { ResourceType: 'dashboard', Resource: [`collection/${collectionName}`] },
          ],
          AllowFromPublic: true,
        },
      ]),
    });

    const collection = new oss.CfnCollection(this, 'NyayaLegalVectorCollection', {
      name: collectionName,
      type: 'VECTORSEARCH',
      description: 'Vector collection for Nyaya-Sahayak legal knowledge bases',
    });
    collection.addDependency(encryptionPolicy);
    collection.addDependency(networkPolicy);

    // IAM role for Bedrock Knowledge Base to read S3 + write/read vectors
    const kbRole = new iam.Role(this, 'BedrockKnowledgeBaseRole', {
      roleName: 'NyayaBedrockKnowledgeBaseRole',
      assumedBy: new iam.CompositePrincipal(
        new iam.ServicePrincipal('bedrock.amazonaws.com'),
        new iam.AccountPrincipal(cdk.Aws.ACCOUNT_ID)
      ),
      description: 'Service role for Amazon Bedrock Knowledge Base ingestion and retrieval',
    });

    legalBucket.grantRead(kbRole);

    const embeddingModelArn = cdk.Fn.sub(
      'arn:${AWS::Partition}:bedrock:${AWS::Region}::foundation-model/amazon.titan-embed-text-v1'
    );
    kbRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['bedrock:InvokeModel'],
        resources: [embeddingModelArn],
      })
    );

    kbRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['aoss:APIAccessAll'],
        resources: ['*'],
      })
    );

    const dataAccessPolicy = new oss.CfnAccessPolicy(this, 'AossDataAccessPolicy', {
      name: 'nyaya-legal-data-access',
      type: 'data',
      policy: JSON.stringify([
        {
          Description: 'Access policy for Bedrock Knowledge Base to manage vector index',
          Rules: [
            {
              ResourceType: 'collection',
              Resource: [`collection/${collectionName}`],
              Permission: [
                'aoss:CreateCollectionItems',
                'aoss:DeleteCollectionItems',
                'aoss:UpdateCollectionItems',
                'aoss:DescribeCollectionItems',
              ],
            },
            {
              ResourceType: 'index',
              Resource: [`index/${collectionName}/*`],
              Permission: [
                'aoss:CreateIndex',
                'aoss:DeleteIndex',
                'aoss:UpdateIndex',
                'aoss:DescribeIndex',
                'aoss:ReadDocument',
                'aoss:WriteDocument',
              ],
            },
          ],
          Principal: [kbRole.roleArn, cdk.Fn.sub('arn:${AWS::Partition}:iam::${AWS::AccountId}:root')],
        },
      ]),
    });
    dataAccessPolicy.addDependency(collection);

    // IMPORTANT:
    // Bedrock Knowledge Base creation fails if the OpenSearch index doesn't exist yet.
    // We deploy OpenSearch Serverless + role/policies first. After creating the index,
    // re-deploy with `-c enableBedrockKb=true` to create the Knowledge Base + data sources.
    const enableBedrockKb = this.node.tryGetContext('enableBedrockKb') === 'true';

    const vectorIndexName = 'nyaya-legal-index';
    new cdk.CfnOutput(this, 'VectorIndexName', { value: vectorIndexName });

    if (enableBedrockKb) {
      const knowledgeBase = new cdk.CfnResource(this, 'NyayaLegalKnowledgeBase', {
        type: 'AWS::Bedrock::KnowledgeBase',
        properties: {
          Name: 'nyaya-legal-kb',
          Description: 'Nyaya-Sahayak legal corpus (Constitution, BNS, BNSS)',
          RoleArn: kbRole.roleArn,
          KnowledgeBaseConfiguration: {
            Type: 'VECTOR',
            VectorKnowledgeBaseConfiguration: {
              EmbeddingModelArn: embeddingModelArn,
            },
          },
          StorageConfiguration: {
            Type: 'OPENSEARCH_SERVERLESS',
            OpensearchServerlessConfiguration: {
              CollectionArn: collection.attrArn,
              VectorIndexName: vectorIndexName,
              FieldMapping: {
                VectorField: 'vector',
                TextField: 'text',
                MetadataField: 'metadata',
              },
            },
          },
        },
      });
      knowledgeBase.addDependency(dataAccessPolicy);

      const constitutionDataSource = new cdk.CfnResource(this, 'NyayaConstitutionDataSource', {
        type: 'AWS::Bedrock::DataSource',
        properties: {
          KnowledgeBaseId: knowledgeBase.ref,
          Name: 'nyaya-constitution-s3',
          Description: 'S3 source for Constitution PDF',
          DataSourceConfiguration: {
            Type: 'S3',
            S3Configuration: {
              BucketArn: legalBucket.bucketArn,
              InclusionPrefixes: ['constitution/constitution.pdf'],
            },
          },
        },
      });
      constitutionDataSource.addDependency(knowledgeBase);

      const bnsDataSource = new cdk.CfnResource(this, 'NyayaBnsDataSource', {
        type: 'AWS::Bedrock::DataSource',
        properties: {
          KnowledgeBaseId: knowledgeBase.ref,
          Name: 'nyaya-bns-s3',
          Description: 'S3 source for BNS PDF',
          DataSourceConfiguration: {
            Type: 'S3',
            S3Configuration: {
              BucketArn: legalBucket.bucketArn,
              InclusionPrefixes: ['bns/bns.pdf'],
            },
          },
        },
      });
      bnsDataSource.addDependency(knowledgeBase);

      const bnssDataSource = new cdk.CfnResource(this, 'NyayaBnssDataSource', {
        type: 'AWS::Bedrock::DataSource',
        properties: {
          KnowledgeBaseId: knowledgeBase.ref,
          Name: 'nyaya-bnss-s3',
          Description: 'S3 source for BNSS PDF',
          DataSourceConfiguration: {
            Type: 'S3',
            S3Configuration: {
              BucketArn: legalBucket.bucketArn,
              InclusionPrefixes: ['bnss/BNSS.pdf'],
            },
          },
        },
      });
      bnssDataSource.addDependency(knowledgeBase);

      new cdk.CfnOutput(this, 'BedrockKnowledgeBaseId', { value: knowledgeBase.ref });
      new cdk.CfnOutput(this, 'BedrockConstitutionDataSourceId', { value: constitutionDataSource.ref });
      new cdk.CfnOutput(this, 'BedrockBnsDataSourceId', { value: bnsDataSource.ref });
      new cdk.CfnOutput(this, 'BedrockBnssDataSourceId', { value: bnssDataSource.ref });
    }

    new cdk.CfnOutput(this, 'LegalKbBucketName', { value: legalBucketName });
    new cdk.CfnOutput(this, 'AossCollectionArn', { value: collection.attrArn });
    new cdk.CfnOutput(this, 'AossCollectionEndpoint', { value: collection.attrCollectionEndpoint });
    new cdk.CfnOutput(this, 'BedrockKnowledgeBaseRoleArn', { value: kbRole.roleArn });
  }
}
