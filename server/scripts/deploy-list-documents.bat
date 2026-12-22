@echo off
set TABLE_NAME=NyayaStorageStack-DocumentsTable7E808EE5-1HAZPQMJJI057
set API_ID=ojf00bfk76
set RESOURCE_ID=ju6gz3

echo Creating list-documents Lambda function...

cd document-processor\list-documents

echo Creating deployment package...
powershell Compress-Archive -Path index.ts -DestinationPath function.zip -Force

echo Creating Lambda function...
aws lambda create-function ^
  --function-name list-documents ^
  --runtime nodejs18.x ^
  --role arn:aws:iam::185472107623:role/NyayaComputeStack-LambdaExecutionRole ^
  --handler index.handler ^
  --zip-file fileb://function.zip ^
  --environment "Variables={DOCUMENTS_TABLE=%TABLE_NAME%}" ^
  --region us-east-1

echo Adding API Gateway permission...
aws lambda add-permission ^
  --function-name list-documents ^
  --statement-id apigateway-invoke ^
  --action lambda:InvokeFunction ^
  --principal apigateway.amazonaws.com ^
  --source-arn "arn:aws:execute-api:us-east-1:185472107623:%API_ID%/*" ^
  --region us-east-1

echo Connecting to API Gateway GET /documents...
aws apigateway put-integration ^
  --rest-api-id %API_ID% ^
  --resource-id %RESOURCE_ID% ^
  --http-method GET ^
  --type AWS_PROXY ^
  --integration-http-method POST ^
  --uri "arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:185472107623:function:list-documents/invocations" ^
  --region us-east-1

echo Deploying API...
aws apigateway create-deployment --rest-api-id %API_ID% --stage-name prod --region us-east-1

echo Done! Test with:
echo curl https://%API_ID%.execute-api.us-east-1.amazonaws.com/prod/documents

pause
