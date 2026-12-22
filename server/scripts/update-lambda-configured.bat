@echo off
REM Update Lambda Environment Variables - Configured

set KB_ID=B4XWZOYBWQ
set OPENSEARCH_ARN=arn:aws:aoss:us-east-1:185472107623:collection/5nk8178pqq1jih7l2mu1
set OPENSEARCH_ENDPOINT=https://5nk8178pqq1jih7l2mu1.us-east-1.aoss.amazonaws.com

echo Updating Lambda environment variables...
echo.

echo Updating search-handler...
aws lambda update-function-configuration --function-name search-handler --environment "Variables={KNOWLEDGE_BASE_ID=%KB_ID%,OPENSEARCH_COLLECTION_ARN=%OPENSEARCH_ARN%,OPENSEARCH_VECTOR_INDEX=nyaya-legal-index,LEGAL_BUCKET_NAME=nyaya-legal-databases}" --region ap-south-1

echo Updating embedding-generator...
aws lambda update-function-configuration --function-name embedding-generator --environment "Variables={BEDROCK_REGION=us-east-1}" --region ap-south-1

echo Updating opensearch-indexer...
aws lambda update-function-configuration --function-name opensearch-indexer --environment "Variables={OPENSEARCH_ENDPOINT=%OPENSEARCH_ENDPOINT%,AWS_REGION=ap-south-1}" --region ap-south-1

echo Updating analyze-handler...
aws lambda update-function-configuration --function-name analyze-handler --environment "Variables={OPENSEARCH_ENDPOINT=%OPENSEARCH_ENDPOINT%,BEDROCK_REGION=us-east-1}" --region ap-south-1

echo Updating draft-handler...
aws lambda update-function-configuration --function-name draft-handler --environment "Variables={BEDROCK_REGION=us-east-1}" --region ap-south-1

echo Updating translate-handler...
aws lambda update-function-configuration --function-name translate-handler --environment "Variables={AWS_REGION=ap-south-1}" --region ap-south-1

echo.
echo Done! All Lambda functions updated.
pause
