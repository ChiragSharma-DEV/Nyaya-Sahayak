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
exports.ApiStack = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const apigateway = __importStar(require("aws-cdk-lib/aws-apigateway"));
const cognito = __importStar(require("aws-cdk-lib/aws-cognito"));
class ApiStack extends cdk.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        // Use existing Cognito User Pool
        this.userPool = cognito.UserPool.fromUserPoolArn(this, 'ExistingUserPool', props.existingUserPoolArn);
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
exports.ApiStack = ApiStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXBpLXN0YWNrLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiYXBpLXN0YWNrLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLGlEQUFtQztBQUNuQyx1RUFBeUQ7QUFDekQsaUVBQW1EO0FBVW5ELE1BQWEsUUFBUyxTQUFRLEdBQUcsQ0FBQyxLQUFLO0lBSXJDLFlBQVksS0FBZ0IsRUFBRSxFQUFVLEVBQUUsS0FBb0I7UUFDNUQsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7UUFFeEIsaUNBQWlDO1FBQ2pDLElBQUksQ0FBQyxRQUFRLEdBQUcsT0FBTyxDQUFDLFFBQVEsQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLGtCQUFrQixFQUFFLEtBQUssQ0FBQyxtQkFBbUIsQ0FBcUIsQ0FBQztRQUUxSCxJQUFJLENBQUMsR0FBRyxHQUFHLElBQUksVUFBVSxDQUFDLE9BQU8sQ0FBQyxJQUFJLEVBQUUsVUFBVSxFQUFFO1lBQ2xELFdBQVcsRUFBRSxtQkFBbUI7WUFDaEMsMkJBQTJCLEVBQUU7Z0JBQzNCLFlBQVksRUFBRSxVQUFVLENBQUMsSUFBSSxDQUFDLFdBQVc7Z0JBQ3pDLFlBQVksRUFBRSxVQUFVLENBQUMsSUFBSSxDQUFDLFdBQVc7Z0JBQ3pDLFlBQVksRUFBRSxDQUFDLEdBQUcsVUFBVSxDQUFDLElBQUksQ0FBQyxlQUFlLEVBQUUsZUFBZSxDQUFDO2FBQ3BFO1NBQ0YsQ0FBQyxDQUFDO1FBRUgsTUFBTSxzQkFBc0IsR0FBRztZQUM3Qiw2QkFBNkIsRUFBRSxLQUFLO1lBQ3BDLDhCQUE4QixFQUFFLHdFQUF3RTtZQUN4Ryw4QkFBOEIsRUFBRSwrQkFBK0I7U0FDaEUsQ0FBQztRQUVGLElBQUksQ0FBQyxHQUFHLENBQUMsa0JBQWtCLENBQUMsb0JBQW9CLEVBQUU7WUFDaEQsSUFBSSxFQUFFLFVBQVUsQ0FBQyxZQUFZLENBQUMsV0FBVztZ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UUFDeEIsTUFBTSxTQUFTLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLFdBQVcsQ0FBQyxDQUFDO1FBQ3pELFNBQVMsQ0FBQyxTQUFTLENBQUMsTUFBTSxFQUFFLElBQUksVUFBVSxDQUFDLGlCQUFpQixDQUFDLEtBQUssQ0FBQyxlQUFlLENBQUMsb0JBQW9CLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFFM0csSUFBSSxHQUFHLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxRQUFRLEVBQUUsRUFBRSxLQUFLLEVBQUUsSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDO0lBQzdELENBQUM7Q0FDRjtBQTdFRCw0QkE2RUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0ICogYXMgYXBpZ2F0ZXdheSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtYXBpZ2F0ZXdheSc7XG5pbXBvcnQgKiBhcyBjb2duaXRvIGZyb20gJ2F3cy1jZGstbGliL2F3cy1jb2duaXRvJztcbmltcG9ydCAqIGFzIGxhbWJkYSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtbGFtYmRhJztcbmltcG9ydCB7IENvbnN0cnVjdCB9IGZyb20gJ2NvbnN0cnVjdHMnO1xuXG5pbnRlcmZhY2UgQXBpU3RhY2tQcm9wcyBleHRlbmRzIGNkay5TdGFja1Byb3BzIHtcbiAgbGFtYmRhRnVuY3Rpb25zOiB7IFtrZXk6IHN0cmluZ106IGxhbWJkYS5JRnVuY3Rpb24gfTtcbiAgZXhpc3RpbmdVc2VyUG9vbElkOiBzdHJpbmc7XG4gIGV4aXN0aW5nVXNlclBvb2xBcm46IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEFwaVN0YWNrIGV4dGVuZHMgY2RrLlN0YWNrIHtcbiAgcHVibGljIHJlYWRvbmx5IGFwaTogYXBpZ2F0ZXdheS5SZXN0QXBpO1xuICBwdWJsaWMgcmVhZG9ubHkgdXNlclBvb2w6IGNvZ25pdG8uVXNlclBvb2w7XG5cbiAgY29uc3RydWN0b3Ioc2NvcGU6IENvbnN0cnVjdCwgaWQ6IHN0cmluZywgcHJvcHM6IEFwaVN0YWNrUHJvcHMpIHtcbiAgICBzdXBlcihzY29wZSwgaWQsIHByb3BzKTtcblxuICAgIC8vIFVzZSBleGlzdGluZyBDb2duaXRvIFVzZXIgUG9vbFxuICAgIHRoaXMudXNlclBvb2wgPSBjb2duaXRvLlVzZXJQb29sLmZyb21Vc2VyUG9vbEFybih0aGlzLCAnRXhpc3RpbmdVc2VyUG9vbCcsIHByb3BzLmV4aXN0aW5nVXNlclBvb2xBcm4pIGFzIGNvZ25pdG8uVXNlclBvb2w7XG5cbiAgICB0aGlzLmFwaSA9IG5ldyBhcGlnYXRld2F5LlJlc3RBcGkodGhpcywgJ055YXlhQVBJJywge1xuICAgICAgcmVzdEFwaU5hbWU6ICdOeWF5YS1TYWhheWFrIEFQSScsXG4gICAgICBkZWZhdWx0Q29yc1ByZWZsaWdodE9wdGlvbnM6IHtcbiAgICAgICAgYWxsb3dPcmlnaW5zOiBhcGlnYXRld2F5LkNvcnMuQUxMX09SSUdJTlMsXG4gICAgICAgIGFsbG93TWV0aG9kczogYXBpZ2F0ZXdheS5Db3JzLkFMTF9NRVRIT0RTLFxuICAgICAgICBhbGxvd0hlYWRlcnM6IFsuLi5hcGlnYXRld2F5LkNvcnMuREVGQVVMVF9IRUFERVJTLCAnQXV0aG9yaXphdGlvbiddLFxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGdhdGV3YXlSZXNwb25zZUhlYWRlcnMgPSB7XG4gICAgICAnQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJzogXCInKidcIixcbiAgICAgICdBY2Nlc3MtQ29udHJvbC1BbGxvdy1IZWFkZXJzJzogXCInQ29udGVudC1UeXBlLEF1dGhvcml6YXRpb24sWC1BbXotRGF0ZSxYLUFwaS1LZXksWC1BbXotU2VjdXJpdHktVG9rZW4nXCIsXG4gICAgICAnQWNjZXNzLUNvbnRyb2wtQWxsb3ctTWV0aG9kcyc6IFwiJ0dFVCxQT1NULFBVVCxERUxFVEUsT1BUSU9OUydcIixcbiAgICB9O1xuXG4gICAgdGhpcy5hcGkuYWRkR2F0ZXdheVJlc3BvbnNlKCdEZWZhdWx0NHh4V2l0aENvcnMnLCB7XG4gICAgICB0eXBlOiBhcGlnYXRld2F5LlJlc3BvbnNlVHlwZS5ERUZBVUxUXzRYWCxcbiAgICAgIHJlc3BvbnNlSGVhZGVyczogZ2F0ZXdheVJlc3BvbnNlSGVhZGVycyxcbiAgICB9KTtcblxuICAgIHRoaXMuYXBpLmFkZEdhdGV3YXlSZXNwb25zZSgnRGVmYXVsdDV4eFdpdGhDb3JzJywge1xuICAgICAgdHlwZTogYXBpZ2F0ZXdheS5SZXNwb25zZVR5cGUuREVGQVVMVF81WFgsXG4gICAgICByZXNwb25zZUhlYWRlcnM6IGdhdGV3YXlSZXNwb25zZUhlYWRlcnMsXG4gICAgfSk7XG5cbiAgICB0aGlzLmFwaS5hZGRHYXRld2F5UmVzcG9uc2UoJ1VuYXV0aG9yaXplZFdpdGhDb3JzJywge1xuICAgICAgdHlwZTogYXBpZ2F0ZXdheS5SZXNwb25zZVR5cGUuVU5BVVRIT1JJWkVELFxuICAgICAgcmVzcG9uc2VIZWFkZXJzOiBnYXRld2F5UmVzcG9uc2VIZWFkZXJzLFxuICAgIH0pO1xuXG4gICAgdGhpcy5hcGkuYWRkR2F0ZXdheVJlc3BvbnNlKCdBY2Nlc3NEZW5pZWRXaXRoQ29ycycsIHtcbiAgICAgIHR5cGU6IGFwaWdhdGV3YXkuUmVzcG9uc2VUeXBlLkFDQ0VTU19ERU5JRUQsXG4gICAgICByZXNwb25zZUhlYWRlcnM6IGdhdGV3YXlSZXNwb25zZUhlYWRlcnMsXG4gICAgfSk7XG5cbiAgICAvLyBEb2N1bWVudHMgZW5kcG9pbnRzXG4gICAgY29uc3QgZG9jdW1lbnRzID0gdGhpcy5hcGkucm9vdC5hZGRSZXNvdXJjZSgnZG9jdW1lbnRzJyk7XG4gICAgZG9jdW1lbnRzLmFkZE1ldGhvZCgnUE9TVCcsIG5ldyBhcGlnYXRld2F5LkxhbWJkYUludGVncmF0aW9uKHByb3BzLmxhbWJkYUZ1bmN0aW9uc1sndXBsb2FkSGFuZGxlciddKSk7XG4gICAgZG9jdW1lbnRzLmFkZE1ldGhvZCgnR0VUJywgbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24ocHJvcHMubGFtYmRhRnVuY3Rpb25zWydsaXN0RG9jdW1lbnRzJ10pKTtcbiAgICBcbiAgICBjb25zdCB1cGxvYWRVcmwgPSBkb2N1bWVudHMuYWRkUmVzb3VyY2UoJ3VwbG9hZC11cmwnKTtcbiAgICB1cGxvYWRVcmwuYWRkTWV0aG9kKCdQT1NUJywgbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24ocHJvcHMubGFtYmRhRnVuY3Rpb25zWydnZXRVcGxvYWRVcmwnXSkpO1xuXG4gICAgLy8gQW5hbHlzaXMgZW5kcG9pbnRzXG4gICAgY29uc3QgYW5hbHlzaXMgPSB0aGlzLmFwaS5yb290LmFkZFJlc291cmNlKCdhbmFseXNpcycpO1xuICAgIGNvbnN0IGNvbnRyYWRpY3Rpb25zID0gYW5hbHlzaXMuYWRkUmVzb3VyY2UoJ2NvbnRyYWRpY3Rpb25zJyk7XG4gICAgY29udHJhZGljdGlvbnMuYWRkTWV0aG9kKCdQT1NUJywgbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24ocHJvcHMubGFtYmRhRnVuY3Rpb25zWydjb250cmFkaWN0aW9uQW5hbHl6ZXInXSkpO1xuXG4gICAgLy8gR2V0IGNvbnRyYWRpY3Rpb24gYW5hbHlzaXMgYnkgSURcbiAgICBjb25zdCBjb250cmFkaWN0aW9uQnlJZCA9IGNvbnRyYWRpY3Rpb25zLmFkZFJlc291cmNlKCd7aWR9Jyk7XG4gICAgY29udHJhZGljdGlvbkJ5SWQuYWRkTWV0aG9kKCdHRVQnLCBuZXcgYXBpZ2F0ZXdheS5MYW1iZGFJbnRlZ3JhdGlvbihwcm9wcy5sYW1iZGFGdW5jdGlvbnNbJ2NvbnRyYWRpY3Rpb25BbmFseXplciddKSk7XG5cbiAgICAvLyBSZXNlYXJjaCBlbmRwb2ludHNcbiAgICBjb25zdCByZXNlYXJjaCA9IHRoaXMuYXBpLnJvb3QuYWRkUmVzb3VyY2UoJ3Jlc2VhcmNoJyk7XG4gICAgY29uc3Qgc2VhcmNoID0gcmVzZWFyY2guYWRkUmVzb3VyY2UoJ3NlYXJjaCcpO1xuICAgIHNlYXJjaC5hZGRNZXRob2QoJ1BPU1QnLCBuZXcgYXBpZ2F0ZXdheS5MYW1iZGFJbnRlZ3JhdGlvbihwcm9wcy5sYW1iZGFGdW5jdGlvbnNbJ2xlZ2FsUmVzZWFyY2hIYW5kbGVyJ10pKTtcblxuICAgIC8vIERyYWZ0cyBlbmRwb2ludHNcbiAgICBjb25zdCBkcmFmdHMgPSB0aGlzLmFwaS5yb290LmFkZFJlc291cmNlKCdkcmFmdHMnKTtcbiAgICBkcmFmdHMuYWRkTWV0aG9kKCdQT1NUJywgbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24ocHJvcHMubGFtYmRhRnVuY3Rpb25zWydkcmFmdEdlbmVyYXRvciddKSk7XG5cbiAgICAvLyBUcmFuc2xhdGlvbiBlbmRwb2ludHNcbiAgICBjb25zdCB0cmFuc2xhdGUgPSB0aGlzLmFwaS5yb290LmFkZFJlc291cmNlKCd0cmFuc2xhdGUnKTtcbiAgICB0cmFuc2xhdGUuYWRkTWV0aG9kKCdQT1NUJywgbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24ocHJvcHMubGFtYmRhRnVuY3Rpb25zWyd0cmFuc2xhdGlvbkhhbmRsZXInXSkpO1xuXG4gICAgbmV3IGNkay5DZm5PdXRwdXQodGhpcywgJ0FwaVVybCcsIHsgdmFsdWU6IHRoaXMuYXBpLnVybCB9KTtcbiAgfVxufVxuIl19