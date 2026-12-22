@echo off
REM Test Bedrock invocation directly

echo Testing Bedrock model access...
echo.

echo {"anthropic_version":"bedrock-2023-05-31","max_tokens":100,"messages":[{"role":"user","content":"Hello"}]} > body.json

aws bedrock-runtime invoke-model --model-id anthropic.claude-3-5-sonnet-20241022-v2:0 --body file://body.json --region us-east-1 bedrock-test-output.json

echo.
echo Response:
type bedrock-test-output.json
echo.
echo.
echo If you see a response above, Bedrock is working!

del body.json
