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
exports.ComputeStack = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const lambda = __importStar(require("aws-cdk-lib/aws-lambda"));
const aws_lambda_nodejs_1 = require("aws-cdk-lib/aws-lambda-nodejs");
const path = __importStar(require("path"));
class ComputeStack extends cdk.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        this.lambdaFunctions = {};
        const depsLockFilePath = path.join(__dirname, '../../../package-lock.json');
        // Upload Handler
        const uploadHandler = new aws_lambda_nodejs_1.NodejsFunction(this, 'UploadHandler', {
            runtime: lambda.Runtime.NODEJS_20_X,
            entry: path.join(__dirname, '../../lambda-functions/document-processor/upload-handler/index.ts'),
            handler: 'handler',
            depsLockFilePath,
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
        // Contradiction Analyzer
        const contradictionAnalyzer = new aws_lambda_nodejs_1.NodejsFunction(this, 'ContradictionAnalyzer', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/contradiction-analyzer/analyze-handler/index.ts'),
            handler: 'handler',
            depsLockFilePath,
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
        const draftGenerator = new aws_lambda_nodejs_1.NodejsFunction(this, 'DraftGenerator', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/draft-generator/draft-handler/index.ts'),
            handler: 'handler',
            depsLockFilePath,
            timeout: cdk.Duration.minutes(3),
            memorySize: 2048,
        });
        this.lambdaFunctions['draftGenerator'] = draftGenerator;
        // Translation Handler
        const translationHandler = new aws_lambda_nodejs_1.NodejsFunction(this, 'TranslationHandler', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/translation/translate-handler/index.ts'),
            handler: 'handler',
            depsLockFilePath,
            timeout: cdk.Duration.minutes(2),
            memorySize: 1024,
        });
        this.lambdaFunctions['translationHandler'] = translationHandler;
        // Draft Storage Handler
        const draftStorageHandler = new aws_lambda_nodejs_1.NodejsFunction(this, 'DraftStorageHandler', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/draft-generator/draft-storage/index.ts'),
            handler: 'handler',
            depsLockFilePath,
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
        const templateManagerHandler = new aws_lambda_nodejs_1.NodejsFunction(this, 'TemplateManagerHandler', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/draft-generator/template-manager/index.ts'),
            handler: 'handler',
            depsLockFilePath,
            environment: {
                TEMPLATES_TABLE: props.templatesTable.tableName,
            },
            timeout: cdk.Duration.minutes(1),
            memorySize: 256,
        });
        props.templatesTable.grantReadData(templateManagerHandler);
        this.lambdaFunctions['templateManagerHandler'] = templateManagerHandler;
        // Glossary Manager Handler
        const glossaryManagerHandler = new aws_lambda_nodejs_1.NodejsFunction(this, 'GlossaryManagerHandler', {
            runtime: lambda.Runtime.NODEJS_18_X,
            entry: path.join(__dirname, '../../lambda-functions/translation/glossary-manager/index.ts'),
            handler: 'handler',
            depsLockFilePath,
            environment: {
                GLOSSARY_TABLE: props.glossaryTable.tableName,
            },
            timeout: cdk.Duration.minutes(1),
            memorySize: 256,
        });
        props.glossaryTable.grantReadData(glossaryManagerHandler);
        this.lambdaFunctions['glossaryManagerHandler'] = glossaryManagerHandler;
    }
}
exports.ComputeStack = ComputeStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29tcHV0ZS1zdGFjay5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbImNvbXB1dGUtc3RhY2sudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsaURBQW1DO0FBQ25DLCtEQUFpRDtBQUNqRCxxRUFBK0Q7QUFHL0QsMkNBQTZCO0FBYTdCLE1BQWEsWUFBYSxTQUFRLEdBQUcsQ0FBQyxLQUFLO0lBR3pDLFlBQVksS0FBZ0IsRUFBRSxFQUFVLEVBQUUsS0FBd0I7UUFDaEUsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7UUFFeEIsSUFBSSxDQUFDLGVBQWUsR0FBRyxFQUFFLENBQUM7UUFFMUIsTUFBTSxnQkFBZ0IsR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSw0QkFBNEIsQ0FBQyxDQUFDO1FBRTVFLGlCQUFpQjtRQUNqQixNQUFNLGFBQWEsR0FBRyxJQUFJLGtDQUFjLENBQUMsSUFBSSxFQUFFLGVBQWUsRUFBRTtZQUM5RCxPQUFPLEVBQUUsTUFBTSxDQUFDLE9BQU8sQ0FBQyxXQUFXO1lBQ25DLEtBQUssRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxtRUFBbUUsQ0FBQztZQUNoRyxPQUFPLEVBQUUsU0FBUztZQUNsQixnQkFBZ0I7WUFDaEIsV0FBVyxFQUFFO2dCQUNYLGVBQWUsRUFBRSxLQUFLLENBQUMsY0FBYyxDQUFDLFNBQVM7Z0JBQy9DLGVBQWUsRUFBRSxLQUFLLENBQUMsY0FBYyxDQUFDLFVBQVU7YUFDakQ7WUFDRCxPQUFPLEVBQUUsR0FBRyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsRUFBRSxDQUFDO1lBQ2pDLFVBQVUsRUFBRSxHQUFHO1NBQ2hCLENBQUMsQ0FBQztRQUVILEtBQUssQ0FBQyxjQUFjLENBQUMsY0FBYyxDQUFDLGFBQWEsQ0FBQyxDQUFDO1FBQ25ELEtBQUssQ0FBQyxjQUFjLENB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SSxDQUFDLGVBQWUsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLHNCQUFzQixDQUFDO1FBRXhFLDJCQUEyQjtRQUMzQixNQUFNLHNCQUFzQixHQUFHLElBQUksa0NBQWMsQ0FBQyxJQUFJLEVBQUUsd0JBQXdCLEVBQUU7WUFDaEYsT0FBTyxFQUFFLE1BQU0sQ0FBQyxPQUFPLENBQUMsV0FBVztZQUNuQyxLQUFLLEVBQUUsSUFBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsOERBQThELENBQUM7WUFDM0YsT0FBTyxFQUFFLFNBQVM7WUFDbEIsZ0JBQWdCO1lBQ2hCLFdBQVcsRUFBRTtnQkFDWCxjQUFjLEVBQUUsS0FBSyxDQUFDLGFBQWEsQ0FBQyxTQUFTO2FBQzlDO1lBQ0QsT0FBTyxFQUFFLEdBQUcsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztZQUNoQyxVQUFVLEVBQUUsR0FBRztTQUNoQixDQUFDLENBQUM7UUFFSCxLQUFLLENBQUMsYUFBYSxDQUFDLGFBQWEsQ0FBQyxzQkFBc0IsQ0FBQyxDQUFDO1FBQzFELElBQUksQ0FBQyxlQUFlLENBQUMsd0JBQXdCLENBQUMsR0FBRyxzQkFBc0IsQ0FBQztJQUMxRSxDQUFDO0NBQ0Y7QUEzTEQsb0NBMkxDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0ICogYXMgY2RrIGZyb20gJ2F3cy1jZGstbGliJztcbmltcG9ydCAqIGFzIGxhbWJkYSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtbGFtYmRhJztcbmltcG9ydCB7IE5vZGVqc0Z1bmN0aW9uIH0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWxhbWJkYS1ub2RlanMnO1xuaW1wb3J0ICogYXMgczMgZnJvbSAnYXdzLWNkay1saWIvYXdzLXMzJztcbmltcG9ydCAqIGFzIGR5bmFtb2RiIGZyb20gJ2F3cy1jZGstbGliL2F3cy1keW5hbW9kYic7XG5pbXBvcnQgKiBhcyBwYXRoIGZyb20gJ3BhdGgnO1xuaW1wb3J0IHsgQ29uc3RydWN0IH0gZnJvbSAnY29uc3RydWN0cyc7XG5cbmludGVyZmFjZSBDb21wdXRlU3RhY2tQcm9wcyBleHRlbmRzIGNkay5TdGFja1Byb3BzIHtcbiAgZG9jdW1lbnRCdWNrZXQ6IHMzLkJ1Y2tldDtcbiAgZG9jdW1lbnRzVGFibGU6IGR5bmFtb2RiLlRhYmxlO1xuICB1c2Vyc1RhYmxlOiBkeW5hbW9kYi5UYWJsZTtcbiAgZHJhZnRzVGFibGU6IGR5bmFtb2RiLlRhYmxlO1xuICB0ZW1wbGF0ZXNUYWJsZTogZHluYW1vZGIuVGFibGU7XG4gIGdsb3NzYXJ5VGFibGU6IGR5bmFtb2RiLlRhYmxlO1xuICBhbmFseXNlc1RhYmxlOiBkeW5hbW9kYi5UYWJsZTtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXB1dGVTdGFjayBleHRlbmRzIGNkay5TdGFjayB7XG4gIHB1YmxpYyByZWFkb25seSBsYW1iZGFGdW5jdGlvbnM6IHsgW2tleTogc3RyaW5nXTogbGFtYmRhLklGdW5jdGlvbiB9O1xuXG4gIGNvbnN0cnVjdG9yKHNjb3BlOiBDb25zdHJ1Y3QsIGlkOiBzdHJpbmcsIHByb3BzOiBDb21wdXRlU3RhY2tQcm9wcykge1xuICAgIHN1cGVyKHNjb3BlLCBpZCwgcHJvcHMpO1xuXG4gICAgdGhpcy5sYW1iZGFGdW5jdGlvbnMgPSB7fTtcblxuICAgIGNvbnN0IGRlcHNMb2NrRmlsZVBhdGggPSBwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vLi4vcGFja2FnZS1sb2NrLmpzb24nKTtcblxuICAgIC8vIFVwbG9hZCBIYW5kbGVyXG4gICAgY29uc3QgdXBsb2FkSGFuZGxlciA9IG5ldyBOb2RlanNGdW5jdGlvbih0aGlzLCAnVXBsb2FkSGFuZGxlcicsIHtcbiAgICAgIHJ1bnRpbWU6IGxhbWJkYS5SdW50aW1lLk5PREVKU18yMF9YLFxuICAgICAgZW50cnk6IHBhdGguam9pbihfX2Rpcm5hbWUsICcuLi8uLi9sYW1iZGEtZnVuY3Rpb25zL2RvY3VtZW50LXByb2Nlc3Nvci91cGxvYWQtaGFuZGxlci9pbmRleC50cycpLFxuICAgICAgaGFuZGxlcjogJ2hhbmRsZXInLFxuICAgICAgZGVwc0xvY2tGaWxlUGF0aCxcbiAgICAgIGVudmlyb25tZW50OiB7XG4gICAgICAgIERPQ1VNRU5UU19UQUJMRTogcHJvcHMuZG9jdW1lbnRzVGFibGUudGFibGVOYW1lLFxuICAgICAgICBET0NVTUVOVF9CVUNLRVQ6IHByb3BzLmRvY3VtZW50QnVja2V0LmJ1Y2tldE5hbWUsXG4gICAgICB9LFxuICAgICAgdGltZW91dDogY2RrLkR1cmF0aW9uLnNlY29uZHMoMzApLFxuICAgICAgbWVtb3J5U2l6ZTogNTEyLFxuICAgIH0pO1xuXG4gICAgcHJvcHMuZG9jdW1lbnRCdWNrZXQuZ3JhbnRSZWFkV3JpdGUodXBsb2FkSGFuZGxlcik7XG4gICAgcHJvcHMuZG9jdW1lbnRzVGFibGUuZ3JhbnRSZWFkV3JpdGVEYXRhKHVwbG9hZEhhbmRsZXIpO1xuXG4gICAgdGhpcy5sYW1iZGFGdW5jdGlvbnNbJ3VwbG9hZEhhbmRsZXInXSA9IHVwbG9hZEhhbmRsZXI7XG5cbiAgICAvLyBMaXN0IERvY3VtZW50cyBIYW5kbGVyIChQeXRob24pXG4gICAgY29uc3QgbGlzdERvY3VtZW50cyA9IG5ldyBsYW1iZGEuRnVuY3Rpb24odGhpcywgJ0xpc3REb2N1bWVudHMnLCB7XG4gICAgICBydW50aW1lOiBsYW1iZGEuUnVudGltZS5QWVRIT05fM18xMCxcbiAgICAgIGNvZGU6IGxhbWJkYS5Db2RlLmZyb21Bc3NldChwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vbGFtYmRhLWZ1bmN0aW9ucy9kb2N1bWVudC1wcm9jZXNzb3IvbGlzdC1kb2N1bWVudHMtcHknKSksXG4gICAgICBoYW5kbGVyOiAnbGFtYmRhX2Z1bmN0aW9uLmhhbmRsZXInLFxuICAgICAgZW52aXJvbm1lbnQ6IHtcbiAgICAgICAgRE9DVU1FTlRTX1RBQkxFOiBwcm9wcy5kb2N1bWVudHNUYWJsZS50YWJsZU5hbWUsXG4gICAgICB9LFxuICAgICAgdGltZW91dDogY2RrLkR1cmF0aW9uLnNlY29uZHMoMzApLFxuICAgICAgbWVtb3J5U2l6ZTogNTEyLFxuICAgIH0pO1xuXG4gICAgcHJvcHMuZG9jdW1lbnRzVGFibGUuZ3JhbnRSZWFkRGF0YShsaXN0RG9jdW1lbnRzKTtcbiAgICB0aGlzLmxhbWJkYUZ1bmN0aW9uc1snbGlzdERvY3VtZW50cyddID0gbGlzdERvY3VtZW50cztcblxuICAgIC8vIEdldCBVcGxvYWQgVVJMIEhhbmRsZXIgKFB5dGhvbilcbiAgICBjb25zdCBnZXRVcGxvYWRVcmwgPSBuZXcgbGFtYmRhLkZ1bmN0aW9uKHRoaXMsICdHZXRVcGxvYWRVcmwnLCB7XG4gICAgICBydW50aW1lOiBsYW1iZGEuUnVudGltZS5QWVRIT05fM18xMCxcbiAgICAgIGNvZGU6IGxhbWJkYS5Db2RlLmZyb21Bc3NldChwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vbGFtYmRhLWZ1bmN0aW9ucy9kb2N1bWVudC1wcm9jZXNzb3IvZ2V0LXVwbG9hZC11cmwtcHknKSksXG4gICAgICBoYW5kbGVyOiAnbGFtYmRhX2Z1bmN0aW9uLmhhbmRsZXInLFxuICAgICAgZW52aXJvbm1lbnQ6IHtcbiAgICAgICAgRE9DVU1FTlRTX1RBQkxFOiBwcm9wcy5kb2N1bWVudHNUYWJsZS50YWJsZU5hbWUsXG4gICAgICAgIERPQ1VNRU5UX0JVQ0tFVDogcHJvcHMuZG9jdW1lbnRCdWNrZXQuYnVja2V0TmFtZSxcbiAgICAgIH0sXG4gICAgICB0aW1lb3V0OiBjZGsuRHVyYXRpb24uc2Vjb25kcygzMCksXG4gICAgICBtZW1vcnlTaXplOiA1MTIsXG4gICAgfSk7XG5cbiAgICBwcm9wcy5kb2N1bWVudEJ1Y2tldC5ncmFudFB1dChnZXRVcGxvYWRVcmwpO1xuICAgIHByb3BzLmRvY3VtZW50c1RhYmxlLmdyYW50V3JpdGVEYXRhKGdldFVwbG9hZFVybCk7XG4gICAgdGhpcy5sYW1iZGFGdW5jdGlvbnNbJ2dldFVwbG9hZFVybCddID0gZ2V0VXBsb2FkVXJsO1xuXG4gICAgLy8gQ29udHJhZGljdGlvbiBBbmFseXplclxuICAgIGNvbnN0IGNvbnRyYWRpY3Rpb25BbmFseXplciA9IG5ldyBOb2RlanNGdW5jdGlvbih0aGlzLCAnQ29udHJhZGljdGlvbkFuYWx5emVyJywge1xuICAgICAgcnVudGltZTogbGFtYmRhLlJ1bnRpbWUuTk9ERUpTXzE4X1gsXG4gICAgICBlbnRyeTogcGF0aC5qb2luKF9fZGlybmFtZSwgJy4uLy4uL2xhbWJkYS1mdW5jdGlvbnMvY29udHJhZGljdGlvbi1hbmFseXplci9hbmFseXplLWhhbmRsZXIvaW5kZXgudHMnKSxcbiAgICAgIGhhbmRsZXI6ICdoYW5kbGVyJyxcbiAgICAgIGRlcHNMb2NrRmlsZVBhdGgsXG4gICAgICB0aW1lb3V0OiBjZGsuRHVyYXRpb24ubWludXRlcyg1KSxcbiAgICAgIG1lbW9yeVNpemU6IDIwNDgsXG4gICAgICBlbnZpcm9ubWVudDoge1xuICAgICAgICBCRURST0NLX1JFR0lPTjogcHJvY2Vzcy5lbnYuQkVEUk9DS19SRUdJT04gfHwgJ3VzLWVhc3QtMScsXG4gICAgICAgIEJFRFJPQ0tfTU9ERUxfSUQ6ICdhbnRocm9waWMuY2xhdWRlLTMtaGFpa3UtMjAyNDAzMDctdjE6MCcsXG4gICAgICAgIERPQ1VNRU5UU19UQUJMRV9OQU1FOiBwcm9wcy5kb2N1bWVudHNUYWJsZS50YWJsZU5hbWUsXG4gICAgICAgIEFOQUxZU0VTX1RBQkxFX05BTUU6IHByb3BzLmFuYWx5c2VzVGFibGUudGFibGVOYW1lLFxuICAgICAgICBPUEVOU0VBUkNIX0VORFBPSU5UOiBwcm9jZXNzLmVudi5PUEVOU0VBUkNIX0VORFBPSU5UIHx8ICcnLFxuICAgICAgICBPUEVOU0VBUkNIX1VTRVI6IHByb2Nlc3MuZW52Lk9QRU5TRUFSQ0hfVVNFUiB8fCAnYWRtaW4nLFxuICAgICAgICBPUEVOU0VBUkNIX1BBU1NXT1JEOiBwcm9jZXNzLmVudi5PUEVOU0VBUkNIX1BBU1NXT1JEIHx8ICdhZG1pbicsXG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gR3JhbnQgQmVkcm9jayBwZXJtaXNzaW9uc1xuICAgIGNvbnRyYWRpY3Rpb25BbmFseXplci5hZGRUb1JvbGVQb2xpY3kobmV3IGNkay5hd3NfaWFtLlBvbGljeVN0YXRlbWVudCh7XG4gICAgICBhY3Rpb25zOiBbXG4gICAgICAgICdiZWRyb2NrOkludm9rZU1vZGVsJyxcbiAgICAgICAgJ2F3cy1tYXJrZXRwbGFjZTpWaWV3U3Vic2NyaXB0aW9ucycsXG4gICAgICAgICdhd3MtbWFya2V0cGxhY2U6U3Vic2NyaWJlJ1xuICAgICAgXSxcbiAgICAgIHJlc291cmNlczogWycqJ10sXG4gICAgfSkpO1xuXG4gICAgLy8gR3JhbnQgRHluYW1vREIgcGVybWlzc2lvbnNcbiAgICBwcm9wcy5kb2N1bWVudHNUYWJsZS5ncmFudFJlYWREYXRhKGNvbnRyYWRpY3Rpb25BbmFseXplcik7XG4gICAgcHJvcHMuYW5hbHlzZXNUYWJsZS5ncmFudFJlYWRXcml0ZURhdGEoY29udHJhZGljdGlvbkFuYWx5emVyKTtcblxuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWydjb250cmFkaWN0aW9uQW5hbHl6ZXInXSA9IGNvbnRyYWRpY3Rpb25BbmFseXplcjtcblxuICAgIC8vIExlZ2FsIFJlc2VhcmNoIEhhbmRsZXIgKFB5dGhvbilcbiAgICBjb25zdCBsZWdhbFJlc2VhcmNoSGFuZGxlciA9IG5ldyBsYW1iZGEuRnVuY3Rpb24odGhpcywgJ0xlZ2FsUmVzZWFyY2hIYW5kbGVyJywge1xuICAgICAgcnVudGltZTogbGFtYmRhLlJ1bnRpbWUuUFlUSE9OXzNfMTAsXG4gICAgICBjb2RlOiBsYW1iZGEuQ29kZS5mcm9tQXNzZXQocGF0aC5qb2luKF9fZGlybmFtZSwgJy4uLy4uL2xhbWJkYS1mdW5jdGlvbnMvbGVnYWwtcmVzZWFyY2gvc2VhcmNoLWhhbmRsZXInKSksXG4gICAgICBoYW5kbGVyOiAnbGFtYmRhX2Z1bmN0aW9uLmxhbWJkYV9oYW5kbGVyJyxcbiAgICAgIHRpbWVvdXQ6IGNkay5EdXJhdGlvbi5taW51dGVzKDIpLFxuICAgICAgbWVtb3J5U2l6ZTogMjA0OCxcbiAgICAgIGVudmlyb25tZW50OiB7XG4gICAgICAgIEtOT1dMRURHRV9CQVNFX0lEOiBwcm9jZXNzLmVudi5LTk9XTEVER0VfQkFTRV9JRCB8fCAnJyxcbiAgICAgICAgT1BFTlNFQVJDSF9DT0xMRUNUSU9OX0FSTjogcHJvY2Vzcy5lbnYuT1BFTlNFQVJDSF9DT0xMRUNUSU9OX0FSTiB8fCAnJyxcbiAgICAgICAgT1BFTlNFQVJDSF9WRUNUT1JfSU5ERVg6IHByb2Nlc3MuZW52Lk9QRU5TRUFSQ0hfVkVDVE9SX0lOREVYIHx8ICdueWF5YS1sZWdhbC1pbmRleCcsXG4gICAgICAgIExFR0FMX0JVQ0tFVF9OQU1FOiBwcm9jZXNzLmVudi5MRUdBTF9CVUNLRVRfTkFNRSB8fCAnbnlheWEtbGVnYWwta2InLFxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWydsZWdhbFJlc2VhcmNoSGFuZGxlciddID0gbGVnYWxSZXNlYXJjaEhhbmRsZXI7XG5cbiAgICAvLyBEcmFmdCBHZW5lcmF0b3JcbiAgICBjb25zdCBkcmFmdEdlbmVyYXRvciA9IG5ldyBOb2RlanNGdW5jdGlvbih0aGlzLCAnRHJhZnRHZW5lcmF0b3InLCB7XG4gICAgICBydW50aW1lOiBsYW1iZGEuUnVudGltZS5OT0RFSlNfMThfWCxcbiAgICAgIGVudHJ5OiBwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vbGFtYmRhLWZ1bmN0aW9ucy9kcmFmdC1nZW5lcmF0b3IvZHJhZnQtaGFuZGxlci9pbmRleC50cycpLFxuICAgICAgaGFuZGxlcjogJ2hhbmRsZXInLFxuICAgICAgZGVwc0xvY2tGaWxlUGF0aCxcbiAgICAgIHRpbWVvdXQ6IGNkay5EdXJhdGlvbi5taW51dGVzKDMpLFxuICAgICAgbWVtb3J5U2l6ZTogMjA0OCxcbiAgICB9KTtcblxuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWydkcmFmdEdlbmVyYXRvciddID0gZHJhZnRHZW5lcmF0b3I7XG5cbiAgICAvLyBUcmFuc2xhdGlvbiBIYW5kbGVyXG4gICAgY29uc3QgdHJhbnNsYXRpb25IYW5kbGVyID0gbmV3IE5vZGVqc0Z1bmN0aW9uKHRoaXMsICdUcmFuc2xhdGlvbkhhbmRsZXInLCB7XG4gICAgICBydW50aW1lOiBsYW1iZGEuUnVudGltZS5OT0RFSlNfMThfWCxcbiAgICAgIGVudHJ5OiBwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vbGFtYmRhLWZ1bmN0aW9ucy90cmFuc2xhdGlvbi90cmFuc2xhdGUtaGFuZGxlci9pbmRleC50cycpLFxuICAgICAgaGFuZGxlcjogJ2hhbmRsZXInLFxuICAgICAgZGVwc0xvY2tGaWxlUGF0aCxcbiAgICAgIHRpbWVvdXQ6IGNkay5EdXJhdGlvbi5taW51dGVzKDIpLFxuICAgICAgbWVtb3J5U2l6ZTogMTAyNCxcbiAgICB9KTtcblxuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWyd0cmFuc2xhdGlvbkhhbmRsZXInXSA9IHRyYW5zbGF0aW9uSGFuZGxlcjtcblxuICAgIC8vIERyYWZ0IFN0b3JhZ2UgSGFuZGxlclxuICAgIGNvbnN0IGRyYWZ0U3RvcmFnZUhhbmRsZXIgPSBuZXcgTm9kZWpzRnVuY3Rpb24odGhpcywgJ0RyYWZ0U3RvcmFnZUhhbmRsZXInLCB7XG4gICAgICBydW50aW1lOiBsYW1iZGEuUnVudGltZS5OT0RFSlNfMThfWCxcbiAgICAgIGVudHJ5OiBwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vbGFtYmRhLWZ1bmN0aW9ucy9kcmFmdC1nZW5lcmF0b3IvZHJhZnQtc3RvcmFnZS9pbmRleC50cycpLFxuICAgICAgaGFuZGxlcjogJ2hhbmRsZXInLFxuICAgICAgZGVwc0xvY2tGaWxlUGF0aCxcbiAgICAgIGVudmlyb25tZW50OiB7XG4gICAgICAgIERSQUZUU19UQUJMRTogcHJvcHMuZHJhZnRzVGFibGUudGFibGVOYW1lLFxuICAgICAgICBEUkFGVFNfQlVDS0VUOiBwcm9wcy5kb2N1bWVudEJ1Y2tldC5idWNrZXROYW1lLFxuICAgICAgfSxcbiAgICAgIHRpbWVvdXQ6IGNkay5EdXJhdGlvbi5taW51dGVzKDIpLFxuICAgICAgbWVtb3J5U2l6ZTogNTEyLFxuICAgIH0pO1xuXG4gICAgcHJvcHMuZG9jdW1lbnRCdWNrZXQuZ3JhbnRSZWFkV3JpdGUoZHJhZnRTdG9yYWdlSGFuZGxlcik7XG4gICAgcHJvcHMuZHJhZnRzVGFibGUuZ3JhbnRSZWFkV3JpdGVEYXRhKGRyYWZ0U3RvcmFnZUhhbmRsZXIpO1xuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWydkcmFmdFN0b3JhZ2VIYW5kbGVyJ10gPSBkcmFmdFN0b3JhZ2VIYW5kbGVyO1xuXG4gICAgLy8gVGVtcGxhdGUgTWFuYWdlciBIYW5kbGVyXG4gICAgY29uc3QgdGVtcGxhdGVNYW5hZ2VySGFuZGxlciA9IG5ldyBOb2RlanNGdW5jdGlvbih0aGlzLCAnVGVtcGxhdGVNYW5hZ2VySGFuZGxlcicsIHtcbiAgICAgIHJ1bnRpbWU6IGxhbWJkYS5SdW50aW1lLk5PREVKU18xOF9YLFxuICAgICAgZW50cnk6IHBhdGguam9pbihfX2Rpcm5hbWUsICcuLi8uLi9sYW1iZGEtZnVuY3Rpb25zL2RyYWZ0LWdlbmVyYXRvci90ZW1wbGF0ZS1tYW5hZ2VyL2luZGV4LnRzJyksXG4gICAgICBoYW5kbGVyOiAnaGFuZGxlcicsXG4gICAgICBkZXBzTG9ja0ZpbGVQYXRoLFxuICAgICAgZW52aXJvbm1lbnQ6IHtcbiAgICAgICAgVEVNUExBVEVTX1RBQkxFOiBwcm9wcy50ZW1wbGF0ZXNUYWJsZS50YWJsZU5hbWUsXG4gICAgICB9LFxuICAgICAgdGltZW91dDogY2RrLkR1cmF0aW9uLm1pbnV0ZXMoMSksXG4gICAgICBtZW1vcnlTaXplOiAyNTYsXG4gICAgfSk7XG5cbiAgICBwcm9wcy50ZW1wbGF0ZXNUYWJsZS5ncmFudFJlYWREYXRhKHRlbXBsYXRlTWFuYWdlckhhbmRsZXIpO1xuICAgIHRoaXMubGFtYmRhRnVuY3Rpb25zWyd0ZW1wbGF0ZU1hbmFnZXJIYW5kbGVyJ10gPSB0ZW1wbGF0ZU1hbmFnZXJIYW5kbGVyO1xuXG4gICAgLy8gR2xvc3NhcnkgTWFuYWdlciBIYW5kbGVyXG4gICAgY29uc3QgZ2xvc3NhcnlNYW5hZ2VySGFuZGxlciA9IG5ldyBOb2RlanNGdW5jdGlvbih0aGlzLCAnR2xvc3NhcnlNYW5hZ2VySGFuZGxlcicsIHtcbiAgICAgIHJ1bnRpbWU6IGxhbWJkYS5SdW50aW1lLk5PREVKU18xOF9YLFxuICAgICAgZW50cnk6IHBhdGguam9pbihfX2Rpcm5hbWUsICcuLi8uLi9sYW1iZGEtZnVuY3Rpb25zL3RyYW5zbGF0aW9uL2dsb3NzYXJ5LW1hbmFnZXIvaW5kZXgudHMnKSxcbiAgICAgIGhhbmRsZXI6ICdoYW5kbGVyJyxcbiAgICAgIGRlcHNMb2NrRmlsZVBhdGgsXG4gICAgICBlbnZpcm9ubWVudDoge1xuICAgICAgICBHTE9TU0FSWV9UQUJMRTogcHJvcHMuZ2xvc3NhcnlUYWJsZS50YWJsZU5hbWUsXG4gICAgICB9LFxuICAgICAgdGltZW91dDogY2RrLkR1cmF0aW9uLm1pbnV0ZXMoMSksXG4gICAgICBtZW1vcnlTaXplOiAyNTYsXG4gICAgfSk7XG5cbiAgICBwcm9wcy5nbG9zc2FyeVRhYmxlLmdyYW50UmVhZERhdGEoZ2xvc3NhcnlNYW5hZ2VySGFuZGxlcik7XG4gICAgdGhpcy5sYW1iZGFGdW5jdGlvbnNbJ2dsb3NzYXJ5TWFuYWdlckhhbmRsZXInXSA9IGdsb3NzYXJ5TWFuYWdlckhhbmRsZXI7XG4gIH1cbn1cbiJdfQ==