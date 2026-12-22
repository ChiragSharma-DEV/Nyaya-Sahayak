import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
interface ApiStackProps extends cdk.StackProps {
    lambdaFunctions: {
        [key: string]: lambda.IFunction;
    };
    existingUserPoolId: string;
    existingUserPoolArn: string;
}
export declare class ApiStack extends cdk.Stack {
    readonly api: apigateway.RestApi;
    readonly userPool: cognito.UserPool;
    constructor(scope: Construct, id: string, props: ApiStackProps);
}
export {};
