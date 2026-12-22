"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiStack = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const iam = __importStar(require("aws-cdk-lib/aws-iam"));
const oss = __importStar(require("aws-cdk-lib/aws-opensearchserverless"));
const s3 = __importStar(require("aws-cdk-lib/aws-s3"));
class AiStack extends cdk.Stack {
    constructor(scope, id, props) {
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
            assumedBy: new iam.CompositePrincipal(new iam.ServicePrincipal('bedrock.amazonaws.com'), new iam.AccountPrincipal(cdk.Aws.ACCOUNT_ID)),
            description: 'Service role for Amazon Bedrock Knowledge Base ingestion and retrieval',
        });
        legalBucket.grantRead(kbRole);
        const embeddingModelArn = cdk.Fn.sub('arn:${AWS::Partition}:bedrock:${AWS::Region}::foundation-model/amazon.titan-embed-text-v1');
        kbRole.addToPolicy(new iam.PolicyStatement({
            actions: ['bedrock:InvokeModel'],
            resources: [embeddingModelArn],
        }));
        kbRole.addToPolicy(new iam.PolicyStatement({
            actions: ['aoss:APIAccessAll'],
            resources: ['*'],
        }));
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
exports.AiStack = AiStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWktc3RhY2suanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJhaS1zdGFjay50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxpREFBbUM7QUFDbkMseURBQTJDO0FBQzNDLDBFQUE0RDtBQUM1RCx1REFBeUM7QUFHekMsTUFBYSxPQUFRLFNBQVEsR0FBRyxDQUFDLEtBQUs7SUFDcEMsWUFBWSxLQUFnQixFQUFFLEVBQVUsRUFBRSxLQUFzQjtRQUM5RCxLQUFLLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxLQUFLLENBQUMsQ0FBQztRQUV4QixNQUFNLGVBQWUsR0FBRyxnQkFBZ0IsQ0FBQztRQUN6QyxNQUFNLFdBQVcsR0FBRyxFQUFFLENBQUMsTUFBTSxDQUFDLGNBQWMsQ0FBQyxJQUFJLEVBQUUsZUFBZSxFQUFFLGVBQWUsQ0FBQyxDQUFDO1FBRXJGLHNFQUFzRTtRQUN0RSxNQUFNLGNBQWMsR0FBRyxxQkFBcUIsQ0FBQztRQUU3QyxNQUFNLGdCQUFnQixHQUFHLElBQUksR0FBRyxDQUFDLGlCQUFpQixDQUFDLElBQUksRUFBRSxzQkFBc0IsRUFBRTtZQUMvRSxJQUFJLEVBQUUsd0JBQXdCO1lBQzlCLElBQUksRUFBRSxZQUFZO1lBQ2xCLE1BQU0sRUFBRSxJQUFJLENBQUMsU0FBUyxDQUFDO2dCQUNyQixLQUFLLEVBQUUsQ0FBQyxFQUFFLFlBQVksRUFBRSxZQUFZLEVBQUUsUUFBUSxFQUFFLENBQUMsY0FBYyxjQUFjLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ25GLFdBQVcsRUFBRSxJQUFJO2FBQ2xCLENBQUM7U0FDSCxDQUFDLENBQUM7UUFFSCxNQUFNLGFBQWEsR0FBRyxJQUFJLEdBQUcsQ0FBQyxpQkFBaUIsQ0FBQyxJQUFJLEVBQUUsbUJBQW1CLEVBQUU7WUFDekUsSUFBSSxFQUFFLHFCQUFxQjtZQUMzQixJQUFJLEVBQUUsU0FBUztZQUNmLE1BQU0sRUFBRSxJQUFJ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QUUsVUFBVSxDQUFDLHNCQUFzQixFQUFFLENBQUMsQ0FBQztRQUNoRyxJQUFJLEdBQUcsQ0FBQyxTQUFTLENBQUMsSUFBSSxFQUFFLDZCQUE2QixFQUFFLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDO0lBQ3BGLENBQUM7Q0FDRjtBQTlNRCwwQkE4TUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0ICogYXMgaWFtIGZyb20gJ2F3cy1jZGstbGliL2F3cy1pYW0nO1xuaW1wb3J0ICogYXMgb3NzIGZyb20gJ2F3cy1jZGstbGliL2F3cy1vcGVuc2VhcmNoc2VydmVybGVzcyc7XG5pbXBvcnQgKiBhcyBzMyBmcm9tICdhd3MtY2RrLWxpYi9hd3MtczMnO1xuaW1wb3J0IHsgQ29uc3RydWN0IH0gZnJvbSAnY29uc3RydWN0cyc7XG5cbmV4cG9ydCBjbGFzcyBBaVN0YWNrIGV4dGVuZHMgY2RrLlN0YWNrIHtcbiAgY29uc3RydWN0b3Ioc2NvcGU6IENvbnN0cnVjdCwgaWQ6IHN0cmluZywgcHJvcHM/OiBjZGsuU3RhY2tQcm9wcykge1xuICAgIHN1cGVyKHNjb3BlLCBpZCwgcHJvcHMpO1xuXG4gICAgY29uc3QgbGVnYWxCdWNrZXROYW1lID0gJ255YXlhLWxlZ2FsLWtiJztcbiAgICBjb25zdCBsZWdhbEJ1Y2tldCA9IHMzLkJ1Y2tldC5mcm9tQnVja2V0TmFtZSh0aGlzLCAnTGVnYWxLYkJ1Y2tldCcsIGxlZ2FsQnVja2V0TmFtZSk7XG5cbiAgICAvLyBPcGVuU2VhcmNoIFNlcnZlcmxlc3MgdmVjdG9yIGNvbGxlY3Rpb24gZm9yIEJlZHJvY2sgS25vd2xlZGdlIEJhc2VzXG4gICAgY29uc3QgY29sbGVjdGlvbk5hbWUgPSAnbnlheWEtbGVnYWwtdmVjdG9ycyc7XG5cbiAgICBjb25zdCBlbmNyeXB0aW9uUG9saWN5ID0gbmV3IG9zcy5DZm5TZWN1cml0eVBvbGljeSh0aGlzLCAnQW9zc0VuY3J5cHRpb25Qb2xpY3knLCB7XG4gICAgICBuYW1lOiAnbnlheWEtbGVnYWwtZW5jcnlwdGlvbicsXG4gICAgICB0eXBlOiAnZW5jcnlwdGlvbicsXG4gICAgICBwb2xpY3k6IEpTT04uc3RyaW5naWZ5KHtcbiAgICAgICAgUnVsZXM6IFt7IFJlc291cmNlVHlwZTogJ2NvbGxlY3Rpb24nLCBSZXNvdXJjZTogW2Bjb2xsZWN0aW9uLyR7Y29sbGVjdGlvbk5hbWV9YF0gfV0sXG4gICAgICAgIEFXU093bmVkS2V5OiB0cnVlLFxuICAgICAgfSksXG4gICAgfSk7XG5cbiAgICBjb25zdCBuZXR3b3JrUG9saWN5ID0gbmV3IG9zcy5DZm5TZWN1cml0eVBvbGljeSh0aGlzLCAnQW9zc05ldHdvcmtQb2xpY3knLCB7XG4gICAgICBuYW1lOiAnbnlheWEtbGVnYWwtbmV0d29yaycsXG4gICAgICB0eXBlOiAnbmV0d29yaycsXG4gICAgICBwb2xpY3k6IEpTT04uc3RyaW5naWZ5KFtcbiAgICAgICAge1xuICAgICAgICAgIFJ1bGVzOiBbXG4gICAgICAgICAgICB7IFJlc291cmNlVHlwZTogJ2NvbGxlY3Rpb24nLCBSZXNvdXJjZTogW2Bjb2xsZWN0aW9uLyR7Y29sbGVjdGlvbk5hbWV9YF0gfSxcbiAgICAgICAgICAgIHsgUmVzb3VyY2VUeXBlOiAnZGFzaGJvYXJkJywgUmVzb3VyY2U6IFtgY29sbGVjdGlvbi8ke2NvbGxlY3Rpb25OYW1lfWBdIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgICBBbGxvd0Zyb21QdWJsaWM6IHRydWUsXG4gICAgICAgIH0sXG4gICAgICBdKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbGxlY3Rpb24gPSBuZXcgb3NzLkNmbkNvbGxlY3Rpb24odGhpcywgJ055YXlhTGVnYWxWZWN0b3JDb2xsZWN0aW9uJywge1xuICAgICAgbmFtZTogY29sbGVjdGlvbk5hbWUsXG4gICAgICB0eXBlOiAnVkVDVE9SU0VBUkNIJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnVmVjdG9yIGNvbGxlY3Rpb24gZm9yIE55YXlhLVNhaGF5YWsgbGVnYWwga25vd2xlZGdlIGJhc2VzJyxcbiAgICB9KTtcbiAgICBjb2xsZWN0aW9uLmFkZERlcGVuZGVuY3koZW5jcnlwdGlvblBvbGljeSk7XG4gICAgY29sbGVjdGlvbi5hZGREZXBlbmRlbmN5KG5ldHdvcmtQb2xpY3kpO1xuXG4gICAgLy8gSUFNIHJvbGUgZm9yIEJlZHJvY2sgS25vd2xlZGdlIEJhc2UgdG8gcmVhZCBTMyArIHdyaXRlL3JlYWQgdmVjdG9yc1xuICAgIGNvbnN0IGtiUm9sZSA9IG5ldyBpYW0uUm9sZSh0aGlzLCAnQmVkcm9ja0tub3dsZWRnZUJhc2VSb2xlJywge1xuICAgICAgcm9sZU5hbWU6ICdOeWF5YUJlZHJvY2tLbm93bGVkZ2VCYXNlUm9sZScsXG4gICAgICBhc3N1bWVkQnk6IG5ldyBpYW0uQ29tcG9zaXRlUHJpbmNpcGFsKFxuICAgICAgICBuZXcgaWFtLlNlcnZpY2VQcmluY2lwYWwoJ2JlZHJvY2suYW1hem9uYXdzLmNvbScpLFxuICAgICAgICBuZXcgaWFtLkFjY291bnRQcmluY2lwYWwoY2RrLkF3cy5BQ0NPVU5UX0lEKVxuICAgICAgKSxcbiAgICAgIGRlc2NyaXB0aW9uOiAnU2VydmljZSByb2xlIGZvciBBbWF6b24gQmVkcm9jayBLbm93bGVkZ2UgQmFzZSBpbmdlc3Rpb24gYW5kIHJldHJpZXZhbCcsXG4gICAgfSk7XG5cbiAgICBsZWdhbEJ1Y2tldC5ncmFudFJlYWQoa2JSb2xlKTtcblxuICAgIGNvbnN0IGVtYmVkZGluZ01vZGVsQXJuID0gY2RrLkZuLnN1YihcbiAgICAgICdhcm46JHtBV1M6OlBhcnRpdGlvbn06YmVkcm9jazoke0FXUzo6UmVnaW9ufTo6Zm91bmRhdGlvbi1tb2RlbC9hbWF6b24udGl0YW4tZW1iZWQtdGV4dC12MSdcbiAgICApO1xuICAgIGtiUm9sZS5hZGRUb1BvbGljeShcbiAgICAgIG5ldyBpYW0uUG9saWN5U3RhdGVtZW50KHtcbiAgICAgICAgYWN0aW9uczogWydiZWRyb2NrOkludm9rZU1vZGVsJ10sXG4gICAgICAgIHJlc291cmNlczogW2VtYmVkZGluZ01vZGVsQXJuXSxcbiAgICAgIH0pXG4gICAgKTtcblxuICAgIGtiUm9sZS5hZGRUb1BvbGljeShcbiAgICAgIG5ldyBpYW0uUG9saWN5U3RhdGVtZW50KHtcbiAgICAgICAgYWN0aW9uczogWydhb3NzOkFQSUFjY2Vzc0FsbCddLFxuICAgICAgICByZXNvdXJjZXM6IFsnKiddLFxuICAgICAgfSlcbiAgICApO1xuXG4gICAgY29uc3QgZGF0YUFjY2Vzc1BvbGljeSA9IG5ldyBvc3MuQ2ZuQWNjZXNzUG9saWN5KHRoaXMsICdBb3NzRGF0YUFjY2Vzc1BvbGljeScsIHtcbiAgICAgIG5hbWU6ICdueWF5YS1sZWdhbC1kYXRhLWFjY2VzcycsXG4gICAgICB0eXBlOiAnZGF0YScsXG4gICAgICBwb2xpY3k6IEpTT04uc3RyaW5naWZ5KFtcbiAgICAgICAge1xuICAgICAgICAgIERlc2NyaXB0aW9uOiAnQWNjZXNzIHBvbGljeSBmb3IgQmVkcm9jayBLbm93bGVkZ2UgQmFzZSB0byBtYW5hZ2UgdmVjdG9yIGluZGV4JyxcbiAgICAgICAgICBSdWxlczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBSZXNvdXJjZVR5cGU6ICdjb2xsZWN0aW9uJyxcbiAgICAgICAgICAgICAgUmVzb3VyY2U6IFtgY29sbGVjdGlvbi8ke2NvbGxlY3Rpb25OYW1lfWBdLFxuICAgICAgICAgICAgICBQZXJtaXNzaW9uOiBbXG4gICAgICAgICAgICAgICAgJ2Fvc3M6Q3JlYXRlQ29sbGVjdGlvbkl0ZW1zJyxcbiAgICAgICAgICAgICAgICAnYW9zczpEZWxldGVDb2xsZWN0aW9uSXRlbXMnLFxuICAgICAgICAgICAgICAgICdhb3NzOlVwZGF0ZUNvbGxlY3Rpb25JdGVtcycsXG4gICAgICAgICAgICAgICAgJ2Fvc3M6RGVzY3JpYmVDb2xsZWN0aW9uSXRlbXMnLFxuICAgICAgICAgICAgICBdLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgUmVzb3VyY2VUeXBlOiAnaW5kZXgnLFxuICAgICAgICAgICAgICBSZXNvdXJjZTogW2BpbmRleC8ke2NvbGxlY3Rpb25OYW1lfS8qYF0sXG4gICAgICAgICAgICAgIFBlcm1pc3Npb246IFtcbiAgICAgICAgICAgICAgICAnYW9zczpDcmVhdGVJbmRleCcsXG4gICAgICAgICAgICAgICAgJ2Fvc3M6RGVsZXRlSW5kZXgnLFxuICAgICAgICAgICAgICAgICdhb3NzOlVwZGF0ZUluZGV4JyxcbiAgICAgICAgICAgICAgICAnYW9zczpEZXNjcmliZUluZGV4JyxcbiAgICAgICAgICAgICAgICAnYW9zczpSZWFkRG9jdW1lbnQnLFxuICAgICAgICAgICAgICAgICdhb3NzOldyaXRlRG9jdW1lbnQnLFxuICAgICAgICAgICAgICBdLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICAgIFByaW5jaXBhbDogW2tiUm9sZS5yb2xlQXJuLCBjZGsuRm4uc3ViKCdhcm46JHtBV1M6OlBhcnRpdGlvbn06aWFtOjoke0FXUzo6QWNjb3VudElkfTpyb290JyldLFxuICAgICAgICB9LFxuICAgICAgXSksXG4gICAgfSk7XG4gICAgZGF0YUFjY2Vzc1BvbGljeS5hZGREZXBlbmRlbmN5KGNvbGxlY3Rpb24pO1xuXG4gICAgLy8gSU1QT1JUQU5UOlxuICAgIC8vIEJlZHJvY2sgS25vd2xlZGdlIEJhc2UgY3JlYXRpb24gZmFpbHMgaWYgdGhlIE9wZW5TZWFyY2ggaW5kZXggZG9lc24ndCBleGlzdCB5ZXQuXG4gICAgLy8gV2UgZGVwbG95IE9wZW5TZWFyY2ggU2VydmVybGVzcyArIHJvbGUvcG9saWNpZXMgZmlyc3QuIEFmdGVyIGNyZWF0aW5nIHRoZSBpbmRleCxcbiAgICAvLyByZS1kZXBsb3kgd2l0aCBgLWMgZW5hYmxlQmVkcm9ja0tiPXRydWVgIHRvIGNyZWF0ZSB0aGUgS25vd2xlZGdlIEJhc2UgKyBkYXRhIHNvdXJjZXMuXG4gICAgY29uc3QgZW5hYmxlQmVkcm9ja0tiID0gdGhpcy5ub2RlLnRyeUdldENvbnRleHQoJ2VuYWJsZUJlZHJvY2tLYicpID09PSAndHJ1ZSc7XG5cbiAgICBjb25zdCB2ZWN0b3JJbmRleE5hbWUgPSAnbnlheWEtbGVnYWwtaW5kZXgnO1xuICAgIG5ldyBjZGsuQ2ZuT3V0cHV0KHRoaXMsICdWZWN0b3JJbmRleE5hbWUnLCB7IHZhbHVlOiB2ZWN0b3JJbmRleE5hbWUgfSk7XG5cbiAgICBpZiAoZW5hYmxlQmVkcm9ja0tiKSB7XG4gICAgICBjb25zdCBrbm93bGVkZ2VCYXNlID0gbmV3IGNkay5DZm5SZXNvdXJjZSh0aGlzLCAnTnlheWFMZWdhbEtub3dsZWRnZUJhc2UnLCB7XG4gICAgICAgIHR5cGU6ICdBV1M6OkJlZHJvY2s6Oktub3dsZWRnZUJhc2UnLFxuICAgICAgICBwcm9wZXJ0aWVzOiB7XG4gICAgICAgICAgTmFtZTogJ255YXlhLWxlZ2FsLWtiJyxcbiAgICAgICAgICBEZXNjcmlwdGlvbjogJ055YXlhLVNhaGF5YWsgbGVnYWwgY29ycHVzIChDb25zdGl0dXRpb24sIEJOUywgQk5TUyknLFxuICAgICAgICAgIFJvbGVBcm46IGtiUm9sZS5yb2xlQXJuLFxuICAgICAgICAgIEtub3dsZWRnZUJhc2VDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICBUeXBlOiAnVkVDVE9SJyxcbiAgICAgICAgICAgIFZlY3Rvcktub3dsZWRnZUJhc2VDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICAgIEVtYmVkZGluZ01vZGVsQXJuOiBlbWJlZGRpbmdNb2RlbEFybixcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICBTdG9yYWdlQ29uZmlndXJhdGlvbjoge1xuICAgICAgICAgICAgVHlwZTogJ09QRU5TRUFSQ0hfU0VSVkVSTEVTUycsXG4gICAgICAgICAgICBPcGVuc2VhcmNoU2VydmVybGVzc0NvbmZpZ3VyYXRpb246IHtcbiAgICAgICAgICAgICAgQ29sbGVjdGlvbkFybjogY29sbGVjdGlvbi5hdHRyQXJuLFxuICAgICAgICAgICAgICBWZWN0b3JJbmRleE5hbWU6IHZlY3RvckluZGV4TmFtZSxcbiAgICAgICAgICAgICAgRmllbGRNYXBwaW5nOiB7XG4gICAgICAgICAgICAgICAgVmVjdG9yRmllbGQ6ICd2ZWN0b3InLFxuICAgICAgICAgICAgICAgIFRleHRGaWVsZDogJ3RleHQnLFxuICAgICAgICAgICAgICAgIE1ldGFkYXRhRmllbGQ6ICdtZXRhZGF0YScsXG4gICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICAgIGtub3dsZWRnZUJhc2UuYWRkRGVwZW5kZW5jeShkYXRhQWNjZXNzUG9saWN5KTtcblxuICAgICAgY29uc3QgY29uc3RpdHV0aW9uRGF0YVNvdXJjZSA9IG5ldyBjZGsuQ2ZuUmVzb3VyY2UodGhpcywgJ055YXlhQ29uc3RpdHV0aW9uRGF0YVNvdXJjZScsIHtcbiAgICAgICAgdHlwZTogJ0FXUzo6QmVkcm9jazo6RGF0YVNvdXJjZScsXG4gICAgICAgIHByb3BlcnRpZXM6IHtcbiAgICAgICAgICBLbm93bGVkZ2VCYXNlSWQ6IGtub3dsZWRnZUJhc2UucmVmLFxuICAgICAgICAgIE5hbWU6ICdueWF5YS1jb25zdGl0dXRpb24tczMnLFxuICAgICAgICAgIERlc2NyaXB0aW9uOiAnUzMgc291cmNlIGZvciBDb25zdGl0dXRpb24gUERGJyxcbiAgICAgICAgICBEYXRhU291cmNlQ29uZmlndXJhdGlvbjoge1xuICAgICAgICAgICAgVHlwZTogJ1MzJyxcbiAgICAgICAgICAgIFMzQ29uZmlndXJhdGlvbjoge1xuICAgICAgICAgICAgICBCdWNrZXRBcm46IGxlZ2FsQnVja2V0LmJ1Y2tldEFybixcbiAgICAgICAgICAgICAgSW5jbHVzaW9uUHJlZml4ZXM6IFsnY29uc3RpdHV0aW9uL2NvbnN0aXR1dGlvbi5wZGYnXSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgICAgY29uc3RpdHV0aW9uRGF0YVNvdXJjZS5hZGREZXBlbmRlbmN5KGtub3dsZWRnZUJhc2UpO1xuXG4gICAgICBjb25zdCBibnNEYXRhU291cmNlID0gbmV3IGNkay5DZm5SZXNvdXJjZSh0aGlzLCAnTnlheWFCbnNEYXRhU291cmNlJywge1xuICAgICAgICB0eXBlOiAnQVdTOjpCZWRyb2NrOjpEYXRhU291cmNlJyxcbiAgICAgICAgcHJvcGVydGllczoge1xuICAgICAgICAgIEtub3dsZWRnZUJhc2VJZDoga25vd2xlZGdlQmFzZS5yZWYsXG4gICAgICAgICAgTmFtZTogJ255YXlhLWJucy1zMycsXG4gICAgICAgICAgRGVzY3JpcHRpb246ICdTMyBzb3VyY2UgZm9yIEJOUyBQREYnLFxuICAgICAgICAgIERhdGFTb3VyY2VDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICBUeXBlOiAnUzMnLFxuICAgICAgICAgICAgUzNDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICAgIEJ1Y2tldEFybjogbGVnYWxCdWNrZXQuYnVja2V0QXJuLFxuICAgICAgICAgICAgICBJbmNsdXNpb25QcmVmaXhlczogWydibnMvYm5zLnBkZiddLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgICBibnNEYXRhU291cmNlLmFkZERlcGVuZGVuY3koa25vd2xlZGdlQmFzZSk7XG5cbiAgICAgIGNvbnN0IGJuc3NEYXRhU291cmNlID0gbmV3IGNkay5DZm5SZXNvdXJjZSh0aGlzLCAnTnlheWFCbnNzRGF0YVNvdXJjZScsIHtcbiAgICAgICAgdHlwZTogJ0FXUzo6QmVkcm9jazo6RGF0YVNvdXJjZScsXG4gICAgICAgIHByb3BlcnRpZXM6IHtcbiAgICAgICAgICBLbm93bGVkZ2VCYXNlSWQ6IGtub3dsZWRnZUJhc2UucmVmLFxuICAgICAgICAgIE5hbWU6ICdueWF5YS1ibnNzLXMzJyxcbiAgICAgICAgICBEZXNjcmlwdGlvbjogJ1MzIHNvdXJjZSBmb3IgQk5TUyBQREYnLFxuICAgICAgICAgIERhdGFTb3VyY2VDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICBUeXBlOiAnUzMnLFxuICAgICAgICAgICAgUzNDb25maWd1cmF0aW9uOiB7XG4gICAgICAgICAgICAgIEJ1Y2tldEFybjogbGVnYWxCdWNrZXQuYnVja2V0QXJuLFxuICAgICAgICAgICAgICBJbmNsdXNpb25QcmVmaXhlczogWydibnNzL0JOU1MucGRmJ10sXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICAgIGJuc3NEYXRhU291cmNlLmFkZERlcGVuZGVuY3koa25vd2xlZGdlQmFzZSk7XG5cbiAgICAgIG5ldyBjZGsuQ2ZuT3V0cHV0KHRoaXMsICdCZWRyb2NrS25vd2xlZGdlQmFzZUlkJywgeyB2YWx1ZToga25vd2xlZGdlQmFzZS5yZWYgfSk7XG4gICAgICBuZXcgY2RrLkNmbk91dHB1dCh0aGlzLCAnQmVkcm9ja0NvbnN0aXR1dGlvbkRhdGFTb3VyY2VJZCcsIHsgdmFsdWU6IGNvbnN0aXR1dGlvbkRhdGFTb3VyY2UucmVmIH0pO1xuICAgICAgbmV3IGNkay5DZm5PdXRwdXQodGhpcywgJ0JlZHJvY2tCbnNEYXRhU291cmNlSWQnLCB7IHZhbHVlOiBibnNEYXRhU291cmNlLnJlZiB9KTtcbiAgICAgIG5ldyBjZGsuQ2ZuT3V0cHV0KHRoaXMsICdCZWRyb2NrQm5zc0RhdGFTb3VyY2VJZCcsIHsgdmFsdWU6IGJuc3NEYXRhU291cmNlLnJlZiB9KTtcbiAgICB9XG5cbiAgICBuZXcgY2RrLkNmbk91dHB1dCh0aGlzLCAnTGVnYWxLYkJ1Y2tldE5hbWUnLCB7IHZhbHVlOiBsZWdhbEJ1Y2tldE5hbWUgfSk7XG4gICAgbmV3IGNkay5DZm5PdXRwdXQodGhpcywgJ0Fvc3NDb2xsZWN0aW9uQXJuJywgeyB2YWx1ZTogY29sbGVjdGlvbi5hdHRyQXJuIH0pO1xuICAgIG5ldyBjZGsuQ2ZuT3V0cHV0KHRoaXMsICdBb3NzQ29sbGVjdGlvbkVuZHBvaW50JywgeyB2YWx1ZTogY29sbGVjdGlvbi5hdHRyQ29sbGVjdGlvbkVuZHBvaW50IH0pO1xuICAgIG5ldyBjZGsuQ2ZuT3V0cHV0KHRoaXMsICdCZWRyb2NrS25vd2xlZGdlQmFzZVJvbGVBcm4nLCB7IHZhbHVlOiBrYlJvbGUucm9sZUFybiB9KTtcbiAgfVxufVxuIl19