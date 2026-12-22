#!/bin/sh
# ============================================================
# LocalStack Initialization Script
# Runs once after LocalStack is healthy to provision all
# AWS resources needed for local integration testing.
# ============================================================

set -e

ENDPOINT="http://localstack:4566"
REGION="ap-south-1"

echo "============================================"
echo " Nyaya-Sahayak LocalStack Initialization"
echo "============================================"

# ---- S3 Buckets ----
echo ""
echo "[1/4] Creating S3 Buckets..."

aws --endpoint-url=$ENDPOINT s3api create-bucket \
  --bucket nyaya-documents-local \
  --region $REGION \
  --create-bucket-configuration LocationConstraint=$REGION 2>/dev/null || echo "  Bucket nyaya-documents-local already exists"

aws --endpoint-url=$ENDPOINT s3api create-bucket \
  --bucket nyaya-drafts-local \
  --region $REGION \
  --create-bucket-configuration LocationConstraint=$REGION 2>/dev/null || echo "  Bucket nyaya-drafts-local already exists"

aws --endpoint-url=$ENDPOINT s3api create-bucket \
  --bucket nyaya-exports-local \
  --region $REGION \
  --create-bucket-configuration LocationConstraint=$REGION 2>/dev/null || echo "  Bucket nyaya-exports-local already exists"

echo "  ✅ S3 Buckets created"

# ---- DynamoDB Tables ----
echo ""
echo "[2/4] Creating DynamoDB Tables..."

# Documents Table
aws --endpoint-url=$ENDPOINT dynamodb create-table \
  --table-name nyaya-documents-local \
  --attribute-definitions \
    AttributeName=documentId,AttributeType=S \
    AttributeName=ownerId,AttributeType=S \
    AttributeName=uploadedAt,AttributeType=S \
  --key-schema AttributeName=documentId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[
    {
      "IndexName": "OwnerIndex",
      "KeySchema": [
        {"AttributeName": "ownerId", "KeyType": "HASH"},
        {"AttributeName": "uploadedAt", "KeyType": "RANGE"}
      ],
      "Projection": {"ProjectionType": "ALL"}
    }
  ]' 2>/dev/null || echo "  Table nyaya-documents-local already exists"

# Users Table
aws --endpoint-url=$ENDPOINT dynamodb create-table \
  --table-name nyaya-users-local \
  --attribute-definitions \
    AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  2>/dev/null || echo "  Table nyaya-users-local already exists"

# Query History Table
aws --endpoint-url=$ENDPOINT dynamodb create-table \
  --table-name nyaya-query-history-local \
  --attribute-definitions \
    AttributeName=queryId,AttributeType=S \
  --key-schema AttributeName=queryId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  2>/dev/null || echo "  Table nyaya-query-history-local already exists"

# Enable TTL on query history
aws --endpoint-url=$ENDPOINT dynamodb update-time-to-live \
  --table-name nyaya-query-history-local \
  --time-to-live-specification Enabled=true,AttributeName=expiresAt \
  2>/dev/null || true

echo "  ✅ DynamoDB Tables created"

# ---- SQS Queues (for async processing) ----
echo ""
echo "[3/4] Creating SQS Queues..."

aws --endpoint-url=$ENDPOINT sqs create-queue \
  --queue-name nyaya-document-processing-local \
  2>/dev/null || echo "  Queue nyaya-document-processing-local already exists"

aws --endpoint-url=$ENDPOINT sqs create-queue \
  --queue-name nyaya-document-processing-dlq-local \
  2>/dev/null || echo "  Queue DLQ already exists"

echo "  ✅ SQS Queues created"

# ---- Seed Test Data ----
echo ""
echo "[4/4] Seeding test data..."

# Insert a test user
aws --endpoint-url=$ENDPOINT dynamodb put-item \
  --table-name nyaya-users-local \
  --item '{
    "userId":     {"S": "test-user-001"},
    "email":      {"S": "testuser@nyaya.local"},
    "name":       {"S": "Test Advocate"},
    "role":       {"S": "advocate"},
    "createdAt":  {"S": "2026-03-01T00:00:00.000Z"}
  }' 2>/dev/null || true

echo "  ✅ Test data seeded"

echo ""
echo "============================================"
echo " ✅ LocalStack initialization COMPLETE!"
echo "============================================"
echo ""
echo "  S3 Endpoint:         $ENDPOINT"
echo "  DynamoDB Endpoint:   $ENDPOINT"
echo "  SQS Endpoint:        $ENDPOINT"
echo ""
echo "  Buckets:"
echo "    - nyaya-documents-local"
echo "    - nyaya-drafts-local"
echo "    - nyaya-exports-local"
echo ""
echo "  DynamoDB Tables:"
echo "    - nyaya-documents-local"
echo "    - nyaya-users-local"
echo "    - nyaya-query-history-local"
echo ""
