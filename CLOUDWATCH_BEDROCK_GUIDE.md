# CloudWatch Logs & Bedrock Setup Guide

## 1. Viewing CloudWatch Logs

### Option A: AWS Console (Easiest)
1. Go to [AWS CloudWatch Console](https://console.aws.amazon.com/cloudwatch/)
2. Click **Logs** → **Log groups** (left sidebar)
3. Search for: `/aws/lambda/NyayaComputeStack-ContradictionAnalyzer`
4. Click on the log group
5. Click on the latest **Log stream**
6. View real-time logs

### Option B: AWS CLI
```bash
# View live logs (follow mode)
aws logs tail /aws/lambda/NyayaComputeStack-ContradictionAnalyzer --follow --region us-east-1

# View last 100 lines
aws logs tail /aws/lambda/NyayaComputeStack-ContradictionAnalyzer --since 1h --region us-east-1

# Search for errors
aws logs filter-log-events --log-group-name /aws/lambda/NyayaComputeStack-ContradictionAnalyzer --filter-pattern "ERROR" --region us-east-1
```

### Option C: Use Script
```bash
cd scripts
check-logs.bat
```

---

## 2. Bedrock Model Access Setup

### ⚠️ IMPORTANT: Bedrock Models Are Now Available by Default

As of 2024, AWS Bedrock models (including Claude) are **automatically available** in supported regions. No manual access request needed!

### Verify Model Availability:

1. **Go to AWS Console** → [Bedrock](https://console.aws.amazon.com/bedrock/)
2. **Select Region**: `us-east-1` (top-right dropdown)
3. Click **Base models** or **Providers** (left sidebar)
4. Verify **Claude 3.5 Sonnet** is listed
5. If you see the model, you're ready to use it!

### Verify Access via CLI:
```bash
# Check if model is available
aws bedrock list-foundation-models --region us-east-1 --query "modelSummaries[?contains(modelId, 'claude')]"

# Test specific model
aws bedrock get-foundation-model --model-identifier anthropic.claude-3-5-sonnet-20241022-v2:0 --region us-east-1
```

### Or use script:
```bash
cd scripts
check-bedrock-access.bat
```

---

## 3. AWS CLI Configuration

### Check if AWS CLI is configured:
```bash
aws sts get-caller-identity
```

### If not configured:
```bash
aws configure
```

Enter:
- **AWS Access Key ID**: Your access key
- **AWS Secret Access Key**: Your secret key
- **Default region**: `us-east-1`
- **Default output format**: `json`

---

## 4. Testing Bedrock Integration

### Test Bedrock Invocation:
```bash
aws bedrock-runtime invoke-model ^
  --model-id anthropic.claude-3-5-sonnet-20241022-v2:0 ^
  --body "{\"anthropic_version\":\"bedrock-2023-05-31\",\"max_tokens\":100,\"messages\":[{\"role\":\"user\",\"content\":\"Hello\"}]}" ^
  --region us-east-1 ^
  output.json

type output.json
```

---

## 5. Common Issues & Solutions

### Issue: "AccessDeniedException" when calling Bedrock
**Solution**: 
1. Verify your IAM user/role has `bedrock:InvokeModel` permission
2. Check the Lambda execution role has the correct policy
3. Verify you're using the correct region (`us-east-1`)

### Issue: "ResourceNotFoundException" for Lambda logs
**Solution**: Deploy the Lambda first:
```bash
cd server/packages/infrastructure
cdk deploy NyayaComputeStack
```

### Issue: "ValidationException: The provided model identifier is invalid"
**Solution**: Verify model ID is exactly: `anthropic.claude-3-5-sonnet-20241022-v2:0`

### Issue: No logs appearing
**Solution**: 
1. Invoke the Lambda function first
2. Wait 30 seconds for logs to appear
3. Refresh CloudWatch console

---

## 6. Monitoring Costs

### View Bedrock Usage:
```bash
# Check Bedrock invocations (last 24 hours)
aws cloudwatch get-metric-statistics ^
  --namespace AWS/Bedrock ^
  --metric-name Invocations ^
  --dimensions Name=ModelId,Value=anthropic.claude-3-5-sonnet-20241022-v2:0 ^
  --start-time 2024-01-01T00:00:00Z ^
  --end-time 2024-01-02T00:00:00Z ^
  --period 3600 ^
  --statistics Sum ^
  --region us-east-1
```

### View in Console:
1. AWS Console → **Billing Dashboard**
2. Click **Cost Explorer**
3. Filter by service: **Bedrock**

---

## 7. Quick Reference Commands

```bash
# View Lambda logs
aws logs tail /aws/lambda/NyayaComputeStack-ContradictionAnalyzer --follow --region us-east-1

# List all Lambda functions
aws lambda list-functions --region us-east-1 --query "Functions[?contains(FunctionName, 'Contradiction')]"

# Check Bedrock models
aws bedrock list-foundation-models --region us-east-1

# Test Bedrock access
aws bedrock get-foundation-model --model-identifier anthropic.claude-3-5-sonnet-20241022-v2:0 --region us-east-1

# View DynamoDB tables
aws dynamodb list-tables --region us-east-1

# Check IAM role for Lambda
aws lambda get-function --function-name NyayaComputeStack-ContradictionAnalyzer --region us-east-1 --query "Configuration.Role"
```

---

## 8. Next Steps After Setup

1. ✅ Enable Bedrock model access
2. ✅ Deploy CDK stacks
3. ✅ Test Lambda function
4. ✅ Monitor CloudWatch logs
5. ✅ Check for errors
6. ✅ Verify DynamoDB entries

---

## Need Help?

- **CloudWatch Logs**: Check if Lambda is being invoked
- **Bedrock Errors**: Verify model access is enabled
- **IAM Errors**: Check Lambda execution role has `bedrock:InvokeModel` permission
- **DynamoDB Errors**: Verify table names in environment variables
