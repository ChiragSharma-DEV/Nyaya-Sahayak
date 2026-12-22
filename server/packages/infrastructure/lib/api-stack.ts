import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';

interface ApiStackProps extends cdk.StackProps {
  lambdaFunctions: { [key: string]: lambda.IFunction };
  existingUserPoolId: string;
  existingUserPoolArn: string;
}

export class ApiStack extends cdk.Stack {
  public readonly api: apigateway.RestApi;
  public readonly userPool: cognito.UserPool;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    // Use existing Cognito User Pool
    this.userPool = cognito.UserPool.fromUserPoolArn(this, 'ExistingUserPool', props.existingUserPoolArn) as cognito.UserPool;

    this.api = new apigateway.RestApi(this, 'NyayaAPI', {
      restApiName: 'Nyaya-Sahayak API',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [...apigateway.Cors.DEFAULT_HEADERS, 'Authorization'],
      },
    });

    const gatewayResponseHeaders = {
      'Access-Control-Allow-Origin': "'*'",
      'Access-Control-Allow-Headers': "'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token'",
      'Access-Control-Allow-Methods': "'GET,POST,PUT,DELETE,OPTIONS'",
    };

    this.api.addGatewayResponse('Default4xxWithCors', {
      type: apigateway.ResponseType.DEFAULT_4XX,
      responseHeaders: gatewayResponseHeaders,
    });

    this.api.addGatewayResponse('Default5xxWithCors', {
      type: apigateway.ResponseType.DEFAULT_5XX,
      responseHeaders: gatewayResponseHeaders,
    });

    this.api.addGatewayResponse('UnauthorizedWithCors', {
      type: apigateway.ResponseType.UNAUTHORIZED,
      responseHeaders: gatewayResponseHeaders,
    });

    this.api.addGatewayResponse('AccessDeniedWithCors', {
      type: apigateway.ResponseType.ACCESS_DENIED,
      responseHeaders: gatewayResponseHeaders,
    });

    // Documents endpoints
    const documents = this.api.root.addResource('documents');
    documents.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['uploadHandler']));
    documents.addMethod('GET', new apigateway.LambdaIntegration(props.lambdaFunctions['listDocuments']));
    
    const documentById = documents.addResource('{documentId}');
    documentById.addMethod(
      'DELETE',
      new apigateway.LambdaIntegration(props.lambdaFunctions['deleteDocumentHandler']),
    );

    const uploadUrl = documents.addResource('upload-url');
    uploadUrl.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['getUploadUrl']));

    // Analysis endpoints
    const analysis = this.api.root.addResource('analysis');
    const contradictions = analysis.addResource('contradictions');
    contradictions.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['contradictionAnalyzer']));

    // Get contradiction analysis by ID
    const contradictionById = contradictions.addResource('{id}');
    contradictionById.addMethod('GET', new apigateway.LambdaIntegration(props.lambdaFunctions['contradictionAnalyzer']));

    // Research endpoints
    const research = this.api.root.addResource('research');
    const search = research.addResource('search');
    search.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['legalResearchHandler']));

    // Drafts endpoints
    const drafts = this.api.root.addResource('drafts');
    drafts.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['draftGenerator']));

    // Translation endpoints
    const translate = this.api.root.addResource('translate');
    translate.addMethod('POST', new apigateway.LambdaIntegration(props.lambdaFunctions['translationHandler']));

    new cdk.CfnOutput(this, 'ApiUrl', { value: this.api.url });
  }
}