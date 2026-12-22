@echo off
REM Task 2D.2: Create Bedrock Knowledge Bases

set BUCKET_NAME=nyaya-legal-databases
set REGION=ap-south-1
set KB_ROLE_NAME=NyayaBedrockKBRole

echo Creating IAM role for Bedrock Knowledge Base...

REM Create trust policy
echo {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"bedrock.amazonaws.com"},"Action":"sts:AssumeRole"}]} > trust-policy.json

REM Create IAM role
aws iam create-role --role-name %KB_ROLE_NAME% --assume-role-policy-document file://trust-policy.json 2>nul || echo Role exists

REM Attach S3 read policy
echo {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["s3:GetObject","s3:ListBucket"],"Resource":["arn:aws:s3:::%BUCKET_NAME%","arn:aws:s3:::%BUCKET_NAME%/*"]}]} > s3-policy.json

aws iam put-role-policy --role-name %KB_ROLE_NAME% --policy-name S3ReadPolicy --policy-document file://s3-policy.json

REM Get account ID
for /f "tokens=*" %%a in ('aws sts get-caller-identity --query Account --output text') do set ACCOUNT_ID=%%a

set ROLE_ARN=arn:aws:iam::%ACCOUNT_ID%:role/%KB_ROLE_NAME%

echo.
echo Creating Knowledge Base for IPC...
aws bedrock-agent create-knowledge-base --name "IPC-Statutes" --role-arn %ROLE_ARN% --knowledge-base-configuration "{\"type\":\"VECTOR\",\"vectorKnowledgeBaseConfiguration\":{\"embeddingModelArn\":\"arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v1\"}}" --storage-configuration "{\"type\":\"OPENSEARCH_SERVERLESS\",\"opensearchServerlessConfiguration\":{\"collectionArn\":\"REPLACE_WITH_OPENSEARCH_ARN\",\"vectorIndexName\":\"ipc-index\",\"fieldMapping\":{\"vectorField\":\"embedding\",\"textField\":\"text\",\"metadataField\":\"metadata\"}}}" --region us-east-1 > kb-ipc.json

for /f "tokens=*" %%a in ('type kb-ipc.json ^| findstr knowledgeBaseId') do set KB_IPC_ID=%%a

echo.
echo Creating Data Source for IPC...
aws bedrock-agent create-data-source --knowledge-base-id %KB_IPC_ID% --name "IPC-S3-Source" --data-source-configuration "{\"type\":\"S3\",\"s3Configuration\":{\"bucketArn\":\"arn:aws:s3:::%BUCKET_NAME%\",\"inclusionPrefixes\":[\"ipc/\"]}}" --region us-east-1 > ds-ipc.json

echo.
echo Creating Knowledge Base for BNS...
aws bedrock-agent create-knowledge-base --name "BNS-Statutes" --role-arn %ROLE_ARN% --knowledge-base-configuration "{\"type\":\"VECTOR\",\"vectorKnowledgeBaseConfiguration\":{\"embeddingModelArn\":\"arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v1\"}}" --storage-configuration "{\"type\":\"OPENSEARCH_SERVERLESS\",\"opensearchServerlessConfiguration\":{\"collectionArn\":\"REPLACE_WITH_OPENSEARCH_ARN\",\"vectorIndexName\":\"bns-index\",\"fieldMapping\":{\"vectorField\":\"embedding\",\"textField\":\"text\",\"metadataField\":\"metadata\"}}}" --region us-east-1 > kb-bns.json

echo.
echo Creating Knowledge Base for Case Law...
aws bedrock-agent create-knowledge-base --name "Case-Law" --role-arn %ROLE_ARN% --knowledge-base-configuration "{\"type\":\"VECTOR\",\"vectorKnowledgeBaseConfiguration\":{\"embeddingModelArn\":\"arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v1\"}}" --storage-configuration "{\"type\":\"OPENSEARCH_SERVERLESS\",\"opensearchServerlessConfiguration\":{\"collectionArn\":\"REPLACE_WITH_OPENSEARCH_ARN\",\"vectorIndexName\":\"case-law-index\",\"fieldMapping\":{\"vectorField\":\"embedding\",\"textField\":\"text\",\"metadataField\":\"metadata\"}}}" --region us-east-1 > kb-case-law.json

echo.
echo Knowledge Bases created! Check kb-*.json files for IDs
echo.
echo Next: Start ingestion jobs with start-ingestion.bat

del trust-policy.json s3-policy.json
pause
