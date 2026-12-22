# PowerShell deployment script for Nyaya-Sahayak Infrastructure
# For Windows users

$ErrorActionPreference = 'Stop'

Write-Host "🚀 Starting Nyaya-Sahayak Infrastructure Deployment" -ForegroundColor Green

# Check if AWS CLI is configured
try {
    $awsIdentity = aws sts get-caller-identity 2>$null
    if (-not $awsIdentity) {
        Write-Host "❌ AWS CLI not configured. Please run 'aws configure' first." -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "❌ AWS CLI not configured. Please run 'aws configure' first." -ForegroundColor Red
    exit 1
}

# Check if required environment variables are set
if (-not $env:KNOWLEDGE_BASE_ID) {
    Write-Host "⚠️  WARNING: KNOWLEDGE_BASE_ID not set. Legal research will use mock data." -ForegroundColor Yellow
}

if (-not $env:OPENSEARCH_COLLECTION_ARN) {
    Write-Host "⚠️  WARNING: OPENSEARCH_COLLECTION_ARN not set. OpenSearch search will be skipped." -ForegroundColor Yellow
}

# Change to infrastructure directory
Set-Location server/packages/infrastructure

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
npm install

# Build the project
Write-Host "🔨 Building project..." -ForegroundColor Blue
npm run build

# Deploy the infrastructure
Write-Host "🚀 Deploying infrastructure..." -ForegroundColor Blue
cdk deploy --require-approval never

Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green

# Output the API URL and other important information
Write-Host ""
Write-Host "📋 Deployment Summary:" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan

$stackName = "NyayaInfrastructureStack"
$apiUrl = aws cloudformation describe-stacks --stack-name $stackName --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' --output text
$userPoolId = aws cloudformation describe-stacks --stack-name $stackName --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' --output text
$userPoolClientId = aws cloudformation describe-stacks --stack-name $stackName --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' --output text

Write-Host "API URL: $apiUrl" -ForegroundColor White
Write-Host "User Pool ID: $userPoolId" -ForegroundColor White
Write-Host "User Pool Client ID: $userPoolClientId" -ForegroundColor White

Write-Host ""
Write-Host "🔧 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Configure your frontend environment variables with the above values" -ForegroundColor White
Write-Host "2. Upload legal documents to the S3 bucket for the Knowledge Base" -ForegroundColor White
Write-Host "3. Index documents in OpenSearch for better search results" -ForegroundColor White
Write-Host "4. Test the legal research functionality" -ForegroundColor White

Write-Host ""
Write-Host "💡 For Windows users, set environment variables with:" -ForegroundColor Yellow
Write-Host "   $env:KNOWLEDGE_BASE_ID='your-knowledge-base-id'" -ForegroundColor Yellow
Write-Host "   $env:OPENSEARCH_COLLECTION_ARN='your-opensearch-collection-arn'" -ForegroundColor Yellow