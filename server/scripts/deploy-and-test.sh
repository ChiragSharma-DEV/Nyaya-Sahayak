# Check current DynamoDB data
aws dynamodb scan --table-name nyaya-documents-table --region us-east-1 --max-items 10

# Check S3 bucket
aws s3 ls s3://nyaya-documents-bucket/ --recursive

# Build Lambda functions
cd server/packages/lambda-functions/document-processor
npm run build

# Deploy updated stack
cd ../../infrastructure
npx cdk deploy NyayaComputeStack --require-approval never

# Verify Lambda functions deployed
aws lambda list-functions --region us-east-1 --query "Functions[?contains(FunctionName,'nyaya')].FunctionName"

# Test list documents
aws lambda invoke --function-name list-documents --region us-east-1 output.json
cat output.json

# Add test documents to DynamoDB
aws dynamodb put-item --table-name nyaya-documents-table --region us-east-1 --item '{"documentId":{"S":"test-doc-1"},"fileName":{"S":"test1.pdf"},"fileType":{"S":"pdf"},"fileSize":{"N":"1024"},"uploadedBy":{"S":"test-user"},"uploadedAt":{"S":"2024-01-01T00:00:00Z"},"s3Key":{"S":"uploads/test1.pdf"},"status":{"S":"completed"}}'

aws dynamodb put-item --table-name nyaya-documents-table --region us-east-1 --item '{"documentId":{"S":"test-doc-2"},"fileName":{"S":"test2.pdf"},"fileType":{"S":"pdf"},"fileSize":{"N":"2048"},"uploadedBy":{"S":"test-user"},"uploadedAt":{"S":"2024-01-01T00:00:00Z"},"s3Key":{"S":"uploads/test2.pdf"},"status":{"S":"completed"}}'

# Verify documents added
aws dynamodb scan --table-name nyaya-documents-table --region us-east-1

# Test contradiction analysis (replace with your API URL)
curl -X POST https://YOUR_API_URL/analyze/contradictions -H "Content-Type: application/json" -d '{"documentIds":["test-doc-1","test-doc-2"]}'
