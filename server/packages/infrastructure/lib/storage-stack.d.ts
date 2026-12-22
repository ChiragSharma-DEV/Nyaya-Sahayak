import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
export declare class StorageStack extends cdk.Stack {
    readonly documentBucket: s3.Bucket;
    readonly documentsTable: dynamodb.Table;
    readonly usersTable: dynamodb.Table;
    readonly queryHistoryTable: dynamodb.Table;
    readonly draftsTable: dynamodb.Table;
    readonly templatesTable: dynamodb.Table;
    readonly glossaryTable: dynamodb.Table;
    readonly analysesTable: dynamodb.Table;
    constructor(scope: Construct, id: string, props?: cdk.StackProps);
}
