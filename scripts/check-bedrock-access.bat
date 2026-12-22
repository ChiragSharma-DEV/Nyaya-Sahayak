@echo off
REM Enable Bedrock model access via AWS CLI

echo Checking current Bedrock model access...
aws bedrock list-foundation-models --region us-east-1 --query "modelSummaries[?contains(modelId, 'claude-3-5-sonnet')]"

echo.
echo NOTE: Model access must be enabled via AWS Console:
echo 1. Go to AWS Console -^> Bedrock -^> Model access
echo 2. Click "Manage model access"
echo 3. Enable "Claude 3.5 Sonnet"
echo 4. Submit request
echo.
echo Checking if model is accessible...
aws bedrock get-foundation-model --model-identifier anthropic.claude-3-5-sonnet-20241022-v2:0 --region us-east-1
