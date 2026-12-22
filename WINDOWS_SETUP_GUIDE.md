# Windows Setup Guide for Nyaya-Sahayak Legal Research

This guide helps Windows users set up and deploy the legal research functionality.

## Prerequisites

### 1. Install Required Tools

#### Node.js and npm
Download and install from [nodejs.org](https://nodejs.org/)
```bash
# Verify installation
node --version
npm --version
```

#### AWS CLI
Download and install from [AWS CLI](https://aws.amazon.com/cli/)
```bash
# Verify installation
aws --version
```

#### AWS CDK
```bash
npm install -g aws-cdk
```

#### Configure AWS CLI
```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, Region, and Output format
```

## Environment Setup

### Set Environment Variables (Windows PowerShell)

Open PowerShell as Administrator and run:

```powershell
# Set environment variables for the current session
$env:KNOWLEDGE_BASE_ID="your-knowledge-base-id"
$env:OPENSEARCH_COLLECTION_ARN="your-opensearch-collection-arn"
$env:OPENSEARCH_VECTOR_INDEX="nyaya-legal-index"
$env:LEGAL_BUCKET_NAME="nyaya-legal-kb"

# To set permanently (optional)
[Environment]::SetEnvironmentVariable("KNOWLEDGE_BASE_ID", "your-knowledge-base-id", "User")
[Environment]::SetEnvironmentVariable("OPENSEARCH_COLLECTION_ARN", "your-opensearch-collection-arn", "User")
```

## Deployment

### Using PowerShell (Recommended for Windows)

1. **Navigate to the project directory:**
```powershell
cd "D:\Antigravity projects\Nyaya sahayak frontend\Nyaya-Sahayak"
```

2. **Run the PowerShell deployment script:**
```powershell
.\server\packages\infrastructure\deploy.ps1
```

### Using Command Prompt (Alternative)

1. **Navigate to the project directory:**
```cmd
cd "D:\Antigravity projects\Nyaya sahayak frontend\Nyaya-Sahayak"
```

2. **Set environment variables:**
```cmd
set KNOWLEDGE_BASE_ID=your-knowledge-base-id
set OPENSEARCH_COLLECTION_ARN=your-opensearch-collection-arn
```

3. **Run the bash deployment script:**
```cmd
bash server\packages\infrastructure\deploy.sh
```

## Required AWS Services

Before deployment, ensure you have:

### 1. Bedrock Knowledge Base
- Create a Knowledge Base in AWS Bedrock
- Upload legal documents (Constitution, BNS, BNSS, case law)
- Note the Knowledge Base ID

### 2. OpenSearch Serverless
- Create a vector collection
- Create an index for legal documents
- Note the Collection ARN

### 3. S3 Bucket
- Create a bucket for legal documents
- Configure appropriate permissions

## Common Issues and Solutions

### Issue: "export is not recognized as the name of a cmdlet"
**Solution:** Use PowerShell instead of Command Prompt, or use the PowerShell deployment script.

### Issue: AWS CLI not found
**Solution:** Install AWS CLI and ensure it's in your PATH.

### Issue: CDK not found
**Solution:** Install CDK globally:
```powershell
npm install -g aws-cdk
```

### Issue: Permission denied
**Solution:** Run PowerShell as Administrator.

### Issue: Missing environment variables
**Solution:** Set the required environment variables before deployment.

## Testing the Deployment

After successful deployment:

1. **Get the API URL** from the deployment output
2. **Configure your frontend** with the API URL
3. **Test the legal research** functionality

### Test API Endpoint
```powershell
$apiUrl = "your-api-url"
$testBody = @{
    query = "bail provisions under Section 437 CrPC"
    filters = @{}
    limit = 5
} | ConvertTo-Json

Invoke-RestMethod -Uri "$apiUrl/research/search" -Method Post -Body $testBody -ContentType "application/json"
```

## Troubleshooting

### Check CloudWatch Logs
```powershell
# Get Lambda function name from deployment output
$functionName = "your-function-name"

# View logs
aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/$functionName"
```

### Verify Environment Variables in Lambda
```powershell
aws lambda get-function-configuration --function-name your-function-name
```

### Check Knowledge Base Configuration
```powershell
aws bedrock get-knowledge-base --knowledge-base-id your-knowledge-base-id
```

## Next Steps

1. **Upload Legal Documents** to your Knowledge Base
2. **Index Documents** in OpenSearch
3. **Configure Frontend** with API endpoints
4. **Test Search Functionality**

## Support

If you encounter issues:

1. Check the CloudWatch logs for detailed error messages
2. Verify all environment variables are set correctly
3. Ensure AWS CLI has proper permissions
4. Check that all required AWS services are configured

For additional help, refer to the main README.md or AWS documentation.