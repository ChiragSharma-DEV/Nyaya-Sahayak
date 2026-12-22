#!/bin/bash

# Deployment script for Nyaya-Sahayak Infrastructure

set -e

echo "🚀 Starting Nyaya-Sahayak Infrastructure Deployment"

# Check if AWS CLI is configured
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS CLI not configured. Please run 'aws configure' first."
    exit 1
fi

# Check if required environment variables are set (Unix/Linux/macOS)
if [ -z "$KNOWLEDGE_BASE_ID" ]; then
    echo "⚠️  WARNING: KNOWLEDGE_BASE_ID not set. Legal research will use mock data."
fi

if [ -z "$OPENSEARCH_COLLECTION_ARN" ]; then
    echo "⚠️  WARNING: OPENSEARCH_COLLECTION_ARN not set. OpenSearch search will be skipped."
fi

# For Windows users, check environment variables differently
if [ -z "$KNOWLEDGE_BASE_ID" ] && [ -z "$env:KNOWLEDGE_BASE_ID" ]; then
    echo "⚠️  WARNING: KNOWLEDGE_BASE_ID not set. Legal research will use mock data."
fi

if [ -z "$OPENSEARCH_COLLECTION_ARN" ] && [ -z "$env:OPENSEARCH_COLLECTION_ARN" ]; then
    echo "⚠️  WARNING: OPENSEARCH_COLLECTION_ARN not set. OpenSearch search will be skipped."
fi

# Install dependencies
echo "📦 Installing dependencies..."
cd server/packages/infrastructure
npm install

# Build the project
echo "🔨 Building project..."
npm run build

# Deploy the infrastructure
echo "🚀 Deploying infrastructure..."
cdk deploy --require-approval never

echo "✅ Deployment completed successfully!"

# Output the API URL and other important information
echo ""
echo "📋 Deployment Summary:"
echo "======================"
echo "API URL: $(aws cloudformation describe-stacks --stack-name NyayaInfrastructureStack --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' --output text)"
echo "User Pool ID: $(aws cloudformation describe-stacks --stack-name NyayaInfrastructureStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' --output text)"
echo "User Pool Client ID: $(aws cloudformation describe-stacks --stack-name NyayaInfrastructureStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' --output text)"
echo ""
echo "🔧 Next Steps:"
echo "1. Configure your frontend environment variables with the above values"
echo "2. Upload legal documents to the S3 bucket for the Knowledge Base"
echo "3. Index documents in OpenSearch for better search results"
echo "4. Test the legal research functionality"