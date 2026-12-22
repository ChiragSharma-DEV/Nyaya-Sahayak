#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { StorageStack } from '../lib/storage-stack';
import { ComputeStack } from '../lib/compute-stack';
import { ApiStack } from '../lib/api-stack';
import { AiStack } from '../lib/ai-stack';
import { SecurityStack } from '../lib/security-stack';

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || 'ap-south-1',
};

// Deploy stacks in order
const securityStack = new SecurityStack(app, 'NyayaSecurityStack', { env });
const storageStack = new StorageStack(app, 'NyayaStorageStack', { env });
const aiStack = new AiStack(app, 'NyayaAIStack', { env });
const computeStack = new ComputeStack(app, 'NyayaComputeStack', {
  env,
  documentBucket: storageStack.documentBucket,
  documentsTable: storageStack.documentsTable,
  usersTable: storageStack.usersTable,
  draftsTable: storageStack.draftsTable,
  templatesTable: storageStack.templatesTable,
  glossaryTable: storageStack.glossaryTable,
  analysesTable: storageStack.analysesTable,
});

const apiStack = new ApiStack(app, 'NyayaAPIStack', {
  env,
  lambdaFunctions: computeStack.lambdaFunctions,
  existingUserPoolId: 'us-east-1_qYugAPduv',
  existingUserPoolArn: 'arn:aws:cognito-idp:us-east-1:185472107623:userpool/us-east-1_qYugAPduv',
});

app.synth();
