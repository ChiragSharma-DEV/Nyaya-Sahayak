@echo off
REM Simplified Knowledge Base Setup - Uses existing OpenSearch collection

echo Task 2D.2: Create Bedrock Knowledge Bases
echo.

REM Configuration
set BUCKET_NAME=nyaya-legal-databases
set OPENSEARCH_ARN=REPLACE_WITH_YOUR_OPENSEARCH_COLLECTION_ARN

echo Step 1: Verify S3 bucket
aws s3 ls s3://%BUCKET_NAME%/ --recursive --human-readable
echo.

echo Step 2: Get OpenSearch Collection ARN from CDK output
echo Run: aws opensearchserverless list-collections --region ap-south-1
echo.
echo Copy the collection ARN and update this script
echo.

echo Step 3: Create Knowledge Bases via AWS Console
echo.
echo Go to: https://console.aws.amazon.com/bedrock/
echo Navigate to: Knowledge bases ^> Create knowledge base
echo.
echo Create 3 Knowledge Bases:
echo   1. Name: IPC-Statutes
echo      Data source: s3://%BUCKET_NAME%/ipc/
echo      Embedding: Amazon Titan Embed Text v1
echo.
echo   2. Name: BNS-Statutes  
echo      Data source: s3://%BUCKET_NAME%/bns/
echo      Embedding: Amazon Titan Embed Text v1
echo.
echo   3. Name: Case-Law
echo      Data source: s3://%BUCKET_NAME%/case-law/
echo      Embedding: Amazon Titan Embed Text v1
echo.
echo After creation, start ingestion jobs for each KB
echo.
pause
