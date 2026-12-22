import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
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
export declare class ComputeStack extends cdk.Stack {
    readonly lambdaFunctions: {
        [key: string]: lambda.IFunction;
    };
    constructor(scope: Construct, id: string, props: ComputeStackProps);
}
export {};
