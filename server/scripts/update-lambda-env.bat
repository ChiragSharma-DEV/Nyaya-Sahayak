@echo off
REM Update Lambda Environment Variables with Knowledge Base IDs

echo Updating Lambda environment variables...
echo.

REM Get Knowledge Base IDs
echo Fetching Knowledge Base IDs...
aws bedrock-agent list-knowledge-bases --region us-east-1 > kb-list.json

echo.
echo Enter your Knowledge Base IDs:
set /p KB_IPC_ID="IPC KB ID: "
set /p KB_BNS_ID="BNS KB ID: "
set /p KB_CASE_LAW_ID="Case Law KB ID: "

set OPENSEARCH_ARN=arn:aws:aoss:us-east-1:185472107623:collection/5nk8178pqq1jih7l2mu1

echo.
echo Updating search-handler Lambda...
aws lambda update-function-configuration ^
  --function-name search-handler ^
  --environment "Variables={KNOWLEDGE_BASE_ID=%KB_IPC_ID%,OPENSEARCH_COLLECTION_ARN=%OPENSEARCH_ARN%,OPENSEARCH_VECTOR_INDEX=nyaya-legal-index,LEGAL_BUCKET_NAME=nyaya-legal-databases}" ^
  --region ap-south-1

echo.
echo Updating embedding-generator Lambda...
aws lambda update-function-configuration ^
  --function-name embedding-generator ^
  --environment "Variables={BEDROCK_REGION=us-east-1}" ^
  --region ap-south-1

echo.
echo Updating opensearch-indexer Lambda...
aws lambda update-function-configuration ^
  --function-name opensearch-indexer ^
  --environment "Variables={OPENSEARCH_ENDPOINT=https://5nk8178pqq1jih7l2mu1.us-east-1.aoss.amazonaws.com,AWS_REGION=ap-south-1}" ^
  --region ap-south-1

echo.
echo Updating contradiction-analyzer Lambda...
aws lambda update-function-configuration ^
  --function-name analyze-handler ^
  --environment "Variables={OPENSEARCH_ENDPOINT=https://5nk8178pqq1jih7l2mu1.us-east-1.aoss.amazonaws.com,BEDROCK_REGION=us-east-1}" ^
  --region ap-south-1

echo.
echo Updating draft-handler Lambda...
aws lambda update-function-configuration ^
  --function-name draft-handler ^
  --environment "Variables={BEDROCK_REGION=us-east-1}" ^
  --region ap-south-1

echo.
echo Updating translate-handler Lambda...
aws lambda update-function-configuration ^
  --function-name translate-handler ^
  --environment "Variables={AWS_REGION=ap-south-1}" ^
  --region ap-south-1

echo.
echo Environment variables updated!
del kb-list.json
pause
