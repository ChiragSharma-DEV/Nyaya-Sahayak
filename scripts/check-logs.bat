@echo off
REM View CloudWatch logs for Contradiction Analyzer Lambda

echo Fetching latest logs...
aws logs tail /aws/lambda/NyayaComputeStack-ContradictionAnalyzer --follow --region us-east-1
