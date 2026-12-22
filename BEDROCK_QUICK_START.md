# Quick Start: Test Bedrock Now

## TL;DR - Bedrock is Ready to Use!

AWS Bedrock models are **automatically available** - no access request needed.

## Test Bedrock Right Now:

### 1. Test via CLI (Fastest):
```bash
cd scripts
test-bedrock.bat
```

### 2. If that works, deploy your stack:
```bash
cd server\packages\infrastructure
npm run build
cdk deploy NyayaComputeStack
```

### 3. View logs:
```bash
cd scripts
check-logs.bat
```

## What Changed?

- ❌ OLD: "Model access" page with manual approval
- ✅ NEW: Models available by default in supported regions

## Supported Regions for Claude 3.5 Sonnet:
- `us-east-1` (N. Virginia) ✅ **Recommended**
- `us-west-2` (Oregon)
- `eu-west-1` (Ireland)
- `ap-southeast-1` (Singapore)

## If You Get Errors:

### Error: "AccessDeniedException"
**Fix**: Add IAM permission to your user/role:
```json
{
  "Effect": "Allow",
  "Action": "bedrock:InvokeModel",
  "Resource": "*"
}
```

### Error: "Model not found"
**Fix**: Verify model ID is exactly:
```
anthropic.claude-3-5-sonnet-20241022-v2:0
```

### Error: "Region not supported"
**Fix**: Use `us-east-1` region

## Ready to Go!

Just run `test-bedrock.bat` to verify everything works.
